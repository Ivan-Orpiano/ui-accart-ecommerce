import { createSlice } from '@reduxjs/toolkit'

// The name under which the signed-in user is saved in the browser's LocalStorage
export const AUTH_STORAGE_KEY = 'accart-auth'

// Reads the saved auth data and CLEANS it. Like the cart, saved data is never
// trusted blindly: only a user object with a string email is accepted.
export function loadAuthFromStorage() {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY)
    if (saved === null) return { user: null, rememberedEmail: '' }

    const parsed = JSON.parse(saved)
    if (!parsed || typeof parsed !== 'object') {
      return { user: null, rememberedEmail: '' }
    }

    // Only accept a user that looks valid: { email, fullName }
    const rawUser = parsed.user
    const user =
      rawUser && typeof rawUser.email === 'string'
        ? {
            email: rawUser.email,
            fullName: typeof rawUser.fullName === 'string' ? rawUser.fullName : '',
          }
        : null

    const rememberedEmail =
      typeof parsed.rememberedEmail === 'string' ? parsed.rememberedEmail : ''

    return { user, rememberedEmail }
  } catch {
    // Invalid JSON, or storage is blocked: start signed out
    return { user: null, rememberedEmail: '' }
  }
}

const initialState = loadAuthFromStorage()

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // The login form is the only way to sign in for now (prototype: no API).
    // payload is { email, fullName }
    userSignedIn(state, action) {
      state.user = action.payload
    },

    userSignedOut(state) {
      state.user = null
    },

    // Stores the email from the "Remember me" checkbox so the login form can
    // prefill it next visit. Cleared ('') when the box is unchecked.
    rememberedEmailChanged(state, action) {
      state.rememberedEmail = action.payload
    },

    // Whole-state replacement. Used when ANOTHER browser tab changed the saved
    // auth data: the store's "storage" listener cleans the new data and
    // dispatches this.
    authStateReplaced(state, action) {
      state.user = action.payload.user
      state.rememberedEmail = action.payload.rememberedEmail
    },
  },
})

export const { userSignedIn, userSignedOut, rememberedEmailChanged, authStateReplaced } =
  authSlice.actions

// Selectors
export const selectUser = (state) => state.auth.user
export const selectRememberedEmail = (state) => state.auth.rememberedEmail

export default authSlice.reducer
