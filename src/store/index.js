import { configureStore } from '@reduxjs/toolkit'
import cartReducer, {
  STORAGE_KEY as CART_STORAGE_KEY,
  loadCartFromStorage,
  cartReplaced,
  selectCartItems,
} from './slices/cartSlice.js'
import authReducer, {
  AUTH_STORAGE_KEY,
  loadAuthFromStorage,
  authStateReplaced,
  selectUser,
  selectRememberedEmail,
} from './slices/authSlice.js'
import uiReducer from './slices/uiSlice.js'
import ordersReducer from './slices/ordersSlice.js'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    ui: uiReducer,
    orders: ordersReducer,
    auth: authReducer,
  },
})

// ---------------------------------------------------------------------------
// LocalStorage persistence (save)
//
// Every time the cart or the signed-in user changes, we save a copy so a page
// refresh keeps it. We skip the very first run: writing back exactly what was
// just loaded would be pointless work.
// ---------------------------------------------------------------------------

// Remembers the exact string this tab last wrote for each key. The cross-tab
// listener below uses these to recognize "echoes" of our own writes.
let lastWrittenCart = null
let lastWrittenAuth = null

let isFirstRun = true

store.subscribe(() => {
  if (isFirstRun) {
    isFirstRun = false
    return
  }

  const state = store.getState()

  try {
    // Cart: saved as [{ productId, quantity }] only — product data is joined
    // from products.json when reading, so the saved copy stays tiny.
    const cartJson = JSON.stringify(selectCartItems(state))
    localStorage.setItem(CART_STORAGE_KEY, cartJson)
    lastWrittenCart = cartJson

    // Auth: the signed-in user and the "remember me" email.
    const authJson = JSON.stringify({
      user: selectUser(state),
      rememberedEmail: selectRememberedEmail(state),
    })
    localStorage.setItem(AUTH_STORAGE_KEY, authJson)
    lastWrittenAuth = authJson
  } catch {
    // Storage can be full or blocked (private mode): the app still works,
    // persistence just doesn't happen.
  }
})

// ---------------------------------------------------------------------------
// Cross-tab sync (load)
//
// Another tab of the same app can change the saved cart or user at any moment.
// The "storage" event only fires in OTHER tabs (never the one that wrote), so
// we simply reload the saved data into the store.
//
// The echo-guard stops a ping-pong loop: tab A writes -> tab B copies it in ->
// tab B's subscriber writes the same value back -> tab A sees that as a change
// -> ... Each tab remembers the exact string it last wrote and ignores
// "storage" events carrying it.
// ---------------------------------------------------------------------------

function readSavedCart() {
  try {
    return localStorage.getItem(CART_STORAGE_KEY)
  } catch {
    return null
  }
}

function readSavedAuth() {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY)
  } catch {
    return null
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.storageArea !== localStorage) return

    if (event.key === CART_STORAGE_KEY) {
      if (event.newValue === lastWrittenCart) return // our own write echoed back
      store.dispatch(cartReplaced(loadCartFromStorage()))
      lastWrittenCart = event.newValue
    }

    if (event.key === AUTH_STORAGE_KEY) {
      if (event.newValue === lastWrittenAuth) return
      store.dispatch(authStateReplaced(loadAuthFromStorage()))
      lastWrittenAuth = event.newValue
    }
  })
}

export default store
