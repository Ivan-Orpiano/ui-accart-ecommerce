import { createSlice } from '@reduxjs/toolkit'

// Only the profile and displayable errors belong in Redux. Credentials stay
// in the form and the client keeps its bearer in memory.
const authSlice = createSlice({
  name: 'auth',
  initialState: { status: 'loading', user: null, error: null },
  reducers: {
    sessionReady: (_, { payload }) => ({ status: 'ready', user: payload, error: null }),
    sessionPending: (_, { payload }) => ({ status: payload, user: null, error: null }),
    sessionFailed: (_, { payload }) => ({ ...payload, user: null }),
  },
})

export const { sessionReady, sessionPending, sessionFailed } = authSlice.actions
export const selectSession = (state) => state.auth
export const selectUser = (state) => state.auth.user

export default authSlice.reducer
