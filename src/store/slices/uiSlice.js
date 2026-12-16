import { createSlice } from '@reduxjs/toolkit'

// How long the notification (toast) stays on screen, in milliseconds
export const TOAST_DURATION_MS = 3500

const initialState = {
  // The notification shown after actions like adding to the cart ({ message } or null)
  toastMessage: null,

  // What the user is currently typing in the search box
  searchTerm: '',

  // What the user actually submitted (this drives the product filter)
  submittedSearch: '',

  // The active category filter. 'All' means no category filter.
  selectedCategory: 'All',
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Shows the notification. Each show creates a NEW string wrapper object
    // (the reducer returns a fresh state), so the auto-hide timer in the
    // Toast component restarts for every notification, even identical ones.
    toastShown(state, action) {
      state.toastMessage = { message: action.payload }
    },

    toastHidden(state) {
      state.toastMessage = null
    },

    // Runs on every keystroke in the search box. If the box was emptied (for
    // example with the "x" button), the active search is cleared too, so the
    // full catalog comes back without pressing Enter.
    searchTermChanged(state, action) {
      const value = action.payload
      state.searchTerm = value

      if (value.trim() === '') {
        state.submittedSearch = ''
      }
    },

    searchSubmitted(state) {
      state.submittedSearch = state.searchTerm.trim()
    },

    categorySelected(state, action) {
      state.selectedCategory = action.payload
    },

    // Clears every catalog filter at once (used by the "Reset" button)
    filtersReset(state) {
      state.searchTerm = ''
      state.submittedSearch = ''
      state.selectedCategory = 'All'
    },
  },
})

export const {
  toastShown,
  toastHidden,
  searchTermChanged,
  searchSubmitted,
  categorySelected,
  filtersReset,
} = uiSlice.actions

// Selectors
export const selectToastMessage = (state) => state.ui.toastMessage
export const selectSearchTerm = (state) => state.ui.searchTerm
export const selectSubmittedSearch = (state) => state.ui.submittedSearch
export const selectSelectedCategory = (state) => state.ui.selectedCategory

export default uiSlice.reducer
