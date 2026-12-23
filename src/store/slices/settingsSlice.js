import { createSelector, createSlice } from '@reduxjs/toolkit'
import { sessionReady, sessionPending, sessionFailed, selectUser } from './authSlice.js'

const empty = { owner: null, profile: {}, preferences: {} }

// Keep only shared display data in memory. Never store passwords, security codes or form drafts.
const slice = createSlice({
  name: 'settings',
  initialState: empty,
  reducers: {
    loadStarted(state, { payload: { resource, requestId } }) {
      state[resource] = { data: state[resource].data, pending: requestId }
    },
    loadFinished(state, { payload: { resource, requestId, result } }) {
      // Ignore responses superseded by a save, sign-out or change of account.
      if (state[resource].pending === requestId) state[resource] = result
    },
    profileSaved(state, { payload }) {
      state.profile = { data: payload }
    },
    appearanceSaved(state, { payload }) {
      state.preferences = { data: payload }
    },
  },
  extraReducers(builder) {
    builder
      .addCase(sessionPending, () => empty)
      .addCase(sessionFailed, () => empty)
      .addCase(sessionReady, (state, { payload }) => {
        const owner = payload?.id ?? payload?.email ?? null
        if (owner !== state.owner) return { ...empty, owner }
      })
  },
})

export const { loadStarted, loadFinished, profileSaved, appearanceSaved } = slice.actions
export const selectShopper = createSelector(
  [selectUser, (state) => state.settings.profile.data],
  (user, profile) => user && profile?.fullName ? { ...user, fullName: profile.fullName } : user
)
export default slice.reducer
