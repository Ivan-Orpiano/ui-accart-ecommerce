import { createAuthClient, AuthError, takeEmailToken } from './auth-client.ts'
import { store } from '../store/index.js'
import {
  sessionFailed,
  sessionPending,
  sessionReady,
  selectUser,
} from '../store/slices/authSlice.js'
import { describeAuthError } from '../utils/authValidation.js'

const linkPath = location.pathname.replace(/\/+$/, '')
let initialToken = ['/verify-email', '/reset-password'].includes(linkPath) ? takeEmailToken() : null

// A pure read lets StrictMode initialize the landing form twice. App releases
// this reference after the first commit. Only that form keeps its local copy.
export function initialEmailToken(path) {
  return path === linkPath ? initialToken : null
}

export function releaseInitialToken() {
  initialToken = null
}

export const auth = createAuthClient(import.meta.env.VITE_AUTH_API_URL || '/api/v1/auth')
const channel = new BroadcastChannel('accart-session')
let generation = 0
let restoring
let statsRequest

function clearSession() {
  generation++
  restoring = undefined
  statsRequest = undefined
  auth.clearSession()
  store.dispatch(sessionReady(null))
}

export function restoreSession() {
  if (restoring) return restoring
  const version = generation
  const previous = selectUser(store.getState())
  if (!previous) store.dispatch(sessionPending('loading'))
  restoring = auth
    .restore()
    .then((user) => {
      if (version !== generation) return null
      store.dispatch(sessionReady(user))
      if (previous && !sameAccess(previous, user)) {
        channel.postMessage(user ? 'accountChanged' : 'signedOut')
      }
      return user
    })
    .catch((error) => {
      if (version === generation) {
        store.dispatch(sessionFailed({ status: 'restoreFailed', error: describeAuthError(error) }))
      }
      return null
    })
    .finally(() => {
      if (version === generation) restoring = undefined
    })
  return restoring
}

channel.onmessage = ({ data }) => {
  if (data !== 'signedOut' && data !== 'accountChanged') return
  clearSession()
  if (data === 'accountChanged') restoreSession()
}

restoreSession()

export async function signIn(email, password) {
  const version = generation
  let granted = false
  try {
    const user = await auth.login(email, password, () => {
      // The cookie has already changed, even if the following /me fails.
      granted = true
      if (version === generation) store.dispatch(sessionPending('loading'))
    })
    if (version === generation) store.dispatch(sessionReady(user))
  } catch (error) {
    if (!granted) throw error
    if (version !== generation) return
    if (error instanceof AuthError && error.status === 401) {
      const user = await restoreSession()
      if (!user && store.getState().auth.status === 'ready') throw error
    } else {
      store.dispatch(sessionFailed({ status: 'restoreFailed', error: describeAuthError(error) }))
    }
  } finally {
    if (granted && version === generation) channel.postMessage('accountChanged')
  }
}

function endSession() {
  clearSession()
  channel.postMessage('signedOut')
}

export async function signOut() {
  endSession()
  const version = generation
  store.dispatch(sessionPending('signingOut'))
  try {
    await auth.logout()
    if (version === generation) store.dispatch(sessionReady(null))
  } catch (error) {
    if (version === generation) {
      store.dispatch(sessionFailed({ status: 'logoutFailed', error: describeAuthError(error) }))
    }
  }
}

export async function resetPassword(token, newPassword) {
  await auth.resetPassword(token, newPassword)
  endSession()
}

function sameAccess(before, after) {
  return (
    before &&
    after &&
    before.id === after.id &&
    before.email === after.email &&
    before.roles.length === after.roles.length &&
    before.roles.every((role) => after.roles.includes(role))
  )
}

// Rotation in another tab invalidates this tab's JWT. Only a read can be
// replayed, and only for the same account with unchanged permissions.
async function protectedRequest(request, retryRead) {
  const before = selectUser(store.getState())
  const version = generation
  try {
    return await request()
  } catch (error) {
    if (!(error instanceof AuthError && error.status === 401) || version !== generation) throw error
    const after = await restoreSession()
    if (!retryRead || !sameAccess(before, after) || version !== generation) throw error
    try {
      return await retryRead(after)
    } catch (retryError) {
      if (retryError instanceof AuthError && retryError.status === 401 && version === generation) {
        clearSession()
      }
      throw retryError
    }
  }
}

// Verify the signed-in owner before passing a UUID to the local checkout API.
// On expiry, restoreSession has already fetched /me with the new bearer.
export async function requireCheckoutUser(expectedId) {
  const version = generation
  const before = selectUser(store.getState())
  const changed = 'Your session changed. Reopen checkout with your current account.'
  if (!before?.id || !before.roles.includes('USER')) {
    throw new Error('Sign in again to verify your checkout account.')
  }
  if (before.id !== expectedId) throw new Error(changed)

  let profile
  try {
    profile = await protectedRequest(auth.me, (restored) => restored)
  } catch (error) {
    throw new Error(describeAuthError(error).message, { cause: error })
  }
  if (version !== generation || !sameAccess(before, selectUser(store.getState()))) {
    throw new Error(changed)
  }
  if (!sameAccess(before, profile)) {
    clearSession()
    throw new Error(changed)
  }
  return profile.id
}

export async function changePassword(currentPassword, newPassword) {
  await protectedRequest(() => auth.changePassword(currentPassword, newPassword))
  endSession()
}

// Share the initial read across development StrictMode mounts.
export function loadAdminStats() {
  if (!statsRequest) {
    const version = generation
    statsRequest = protectedRequest(auth.adminStats, auth.adminStats).finally(() => {
      if (version === generation) statsRequest = undefined
    })
  }
  return statsRequest
}

if (import.meta.hot) import.meta.hot.dispose(() => channel.close())
