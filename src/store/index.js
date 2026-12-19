import { configureStore } from '@reduxjs/toolkit'
import cartReducer, {
  STORAGE_KEY as CART_STORAGE_KEY,
  loadCartFromStorage,
  cartReplaced,
  selectCartItems,
} from './slices/cartSlice.js'
import authReducer from './slices/authSlice.js'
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

try {
  // Remove the previous prototype's saved profile and remembered email.
  localStorage.removeItem('accart-auth')
} catch {
  // Storage can be disabled.
}

// Only cart items persist. Don't echo a cart update received from another tab.
let lastCart = selectCartItems(store.getState())
store.subscribe(() => {
  const cart = selectCartItems(store.getState())
  if (cart === lastCart) return
  lastCart = cart
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  } catch {
    // Shopping still works when storage is full or blocked.
  }
})

window.addEventListener('storage', (event) => {
  if (event.key !== CART_STORAGE_KEY || event.storageArea !== localStorage) return
  lastCart = loadCartFromStorage()
  store.dispatch(cartReplaced(lastCart))
})

export default store
