import axios from "axios";

// Browser only. Create one instance per app, outside component renders.
export type User = {
  id?: string;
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

  constructor(status: number, problem?: Problem, seconds?: string) {
    super(problem?.message ?? `Auth request failed (HTTP ${status})`);
    this.name = "AuthError";
    this.status = status;
    this.problem = problem;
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

// /me verifies the bearer but omits the UUID. Read its subject only after
// /me succeeds. The local checkout header is not proof of identity.
function checkoutSubject(token: string | undefined): string | undefined {
  const parts = token?.split(".");
  if (parts?.length !== 3) return;
  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const { sub } = JSON.parse(atob(payload));
    if (typeof sub === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(sub)) {
      return sub.toLowerCase();
    }
  } catch {
    // An opaque token can still authenticate, but cannot identify a checkout owner.
    return;
  }
}

export function createAuthClient(apiUrl: string) {
  const http = axios.create({
    baseURL: apiUrl,
    timeout: 15000,
    withCredentials: true,
    withXSRFToken: false,
    adapter: "fetch",
    fetchOptions: { redirect: "error" },
    headers: { "User-Agent": false }, // Let the browser supply its own client identity.
  });
  let accessToken: string | undefined;

  async function request<T = void>(
    method: "GET" | "POST", path: string, body?: object, bearer?: string,
  ): Promise<T> {
    try {
      const { status, data } = await http.request<T>({
        method, url: path, data: body,
        headers: {
          "Content-Type": body ? "application/json" : false,
          Authorization: bearer ? `Bearer ${bearer}` : false,
        },
      });
      if (status === 202 || status === 204) return undefined as T;
      if (!data || typeof data !== "object") throw new SyntaxError("Unexpected account response");
      return data;
    } catch (error) {
      if (!axios.isAxiosError<Problem>(error)) throw error;
      // Do not pass Axios request config (credentials or bearer) to callers.
      if (!error.response) throw new TypeError("Could not reach the account service");
      const { status, data, headers } = error.response;
      const problem = data && typeof data === "object" ? data : undefined;
      const retryAfter = headers["retry-after"];
      throw new AuthError(status, problem, typeof retryAfter === "string" ? retryAfter : undefined);
    }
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

  async function me(): Promise<User> {
    const token = accessToken;
    const profile = await authenticated<User>("GET", "/me");
    return { ...profile, id: checkoutSubject(token) };
  }

  async function identify(grant: Grant) {
    accessToken = grant.accessToken;
    return me();
  }

  // Call on startup and after a protected 401. Never resubmit a password
  // change automatically with a different tab's identity.
  async function restore(): Promise<User | null> {
    if (accessToken) {
      try {
        return await me();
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
    me: () => exclusive(me),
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
