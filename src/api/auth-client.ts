// Browser only. Create one instance per app, outside component renders.
export type User = {
  email: string;
  fullName: string;
  emailVerified: boolean;
  roles: string[];
  lastLoginAt: string | null;
};

type Registration = { email: string; fullName: string; password: string; phone?: string };
type Grant = { accessToken: string; tokenType: "Bearer"; expiresIn: number };
type Problem = {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  traceId: string;
  details: { field: string; message: string }[];
};

export class AuthError extends Error {
  readonly status: number;
  readonly problem: Problem | undefined;
  readonly retryAfter?: number;

  constructor(response: Response, problem?: Problem) {
    super(problem?.message ?? `Auth request failed (HTTP ${response.status})`);
    this.name = "AuthError";
    this.status = response.status;
    this.problem = problem;
    const seconds = response.headers.get("Retry-After");
    if (seconds && /^\d+$/.test(seconds)) this.retryAfter = Number(seconds);
  }
}

// Call once on the email landing page, before starting the router or analytics.
export function takeEmailToken(): string | null {
  const { pathname, search, hash } = window.location;
  if (!hash) return null;
  const token = new URLSearchParams(hash.slice(1)).get("token");
  window.history.replaceState(window.history.state, "", pathname + search);
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}

export function createAuthClient(apiUrl: string) {
  const base = apiUrl.replace(/\/+$/, "");
  let accessToken: string | undefined;

  async function request<T = void>(
    method: "GET" | "POST", path: string, body?: object, bearer?: string,
  ): Promise<T> {
    const headers = new Headers();
    if (body) headers.set("Content-Type", "application/json");
    if (bearer) headers.set("Authorization", `Bearer ${bearer}`);
    const response = await fetch(base + path, {
      method, headers, credentials: "include", redirect: "error",
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const problem = await response.json().catch(() => undefined);
      throw new AuthError(response, problem);
    }
    if (response.status === 202 || response.status === 204) return undefined as T;
    return response.json();
  }

  // Rotation invalidates the previous JWT immediately. Keep rotation and the
  // ensuing /me together and serialize cookie use across same-origin tabs.
  function exclusive<T>(operation: () => Promise<T>): Promise<T> {
    return navigator.locks.request("accart-auth-session", operation);
  }

  async function authenticated<T>(method: "GET" | "POST", path: string, body?: object) {
    if (!accessToken) throw new Error("Call login or restore before accessing a protected route.");
    try {
      return await request<T>(method, path, body, accessToken);
    } catch (error) {
      if (error instanceof AuthError && error.status === 401) accessToken = undefined;
      throw error;
    }
  }

  async function identify(grant: Grant) {
    accessToken = grant.accessToken;
    return authenticated<User>("GET", "/me");
  }

  // Call on startup and after a protected 401. Never resubmit a password
  // change automatically with a different tab's identity.
  async function restore(): Promise<User | null> {
    if (accessToken) {
      try {
        return await authenticated<User>("GET", "/me");
      } catch (error) {
        if (!(error instanceof AuthError && error.status === 401)) throw error;
      }
    }
    try {
      return await identify(await request<Grant>("POST", "/refresh"));
    } catch (error) {
      if (error instanceof AuthError && error.status === 401) return null;
      throw error;
    }
  }

  return {
    // Another tab can replace or end the cookie session while this tab is open.
    clearSession() {
      accessToken = undefined;
    },
    register({ email, fullName, password, phone }: Registration) {
      return request("POST", "/register", { email, fullName, password, phone: phone?.trim() || undefined });
    },
    verifyEmail: (token: string, password: string) =>
      request("POST", "/verify-email", { token, password }),
    resendVerification: (email: string) => request("POST", "/resend-verification", { email }),
    forgotPassword: (email: string) => request("POST", "/password/forgot", { email }),
    resetPassword: (token: string, newPassword: string) => exclusive(async () => {
      await request("POST", "/password/reset", { token, newPassword });
      accessToken = undefined;
    }),
    login: (email: string, password: string, onGranted?: () => void) => exclusive(async () => {
      const grant = await request<Grant>("POST", "/login", { email, password });
      onGranted?.();
      return identify(grant);
    }),
    restore: () => exclusive(restore),
    adminStats: () => exclusive(() => authenticated<{ users: number }>("GET", "/admin/stats")),
    changePassword: (currentPassword: string, newPassword: string) => exclusive(async () => {
      await authenticated<void>("POST", "/password/change", { currentPassword, newPassword });
      accessToken = undefined;
    }),
    logout: () => exclusive(async () => {
      accessToken = undefined;
      await request("POST", "/logout");
    }),
  };
}
