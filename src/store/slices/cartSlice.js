import { createSlice, createSelector } from '@reduxjs/toolkit'
import products from '../../data/products.json'
import { canCheckout, getFinalPrice, roundToCents } from '../../utils/helpers.js'

// The name under which the cart is saved in the browser's LocalStorage
export const STORAGE_KEY = 'accart-cart'

// Reads the saved cart and CLEANS it. Saved data might be missing, corrupted,
// or edited by hand, so we never trust it blindly.
export function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) // a string, or null if nothing saved
    if (saved === null) return []

    const parsed = JSON.parse(saved) // text -> JavaScript data (throws if the text is invalid)
    if (!Array.isArray(parsed)) return []

    const cleaned = []

    for (const item of parsed) {
      // Skip entries that point to a product that does not exist
      const product = products.find((p) => p.id === item?.productId)
      if (!product) continue

      // Never keep more than the stock allows (this also drops sold-out products)
      const quantity = Math.min(item.quantity, product.stock)
      const isDuplicate = cleaned.some((c) => c.productId === product.id)

      if (Number.isInteger(quantity) && quantity >= 1 && !isDuplicate) {
        cleaned.push({ productId: product.id, quantity })
      }
    }

    return cleaned
  } catch {
    // Invalid JSON, or storage is blocked: start with an empty cart
    return []
  }
}

// ===== Thunks (actions that need to read the CURRENT state before deciding) =====

// Adds a product. Returns how many were ACTUALLY added (stock can limit it),
// so the caller can show an accurate notification.
export const addProductToCart =
  ({ product, quantity = 1 }) =>
  (dispatch, getState) => {
    if (!canCheckout(product) || product.stock < 1) return 0

    const items = getState().cart.items
    const existing = items.find((i) => i.productId === product.id)
    const currentQuantity = existing ? existing.quantity : 0

    // Never go above the available stock
    const newQuantity = Math.min(currentQuantity + quantity, product.stock)
    const added = newQuantity - currentQuantity

    if (added <= 0) return 0

    dispatch(itemAdded({ productId: product.id, quantity: newQuantity }))
    return added
  }

// Builds the notification text for one add-to-cart attempt.
// Kept next to the thunk so the message and the math never drift apart.
export function buildAddToCartMessage(product, requestedQuantity, added) {
  if (added === 0) {
    return `You already have all ${product.stock} available ${product.name} in your cart.`
  }
  if (added < requestedQuantity) {
    return `Only ${added} more could be added. You now have all ${product.stock} available.`
  }
  return `Added ${added} × ${product.name} to your cart.`
}

// ===== Slice =====

const initialState = {
  // The cart is stored as a list of { productId, quantity }.
  // We keep only ids, because names, prices and photos live in products.json.
  items: loadCartFromStorage(),
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Records the ABSOLUTE quantity for one product (the thunk already clamped
    // it to the stock; the clamp here keeps the state safe even if this action
    // is ever dispatched from somewhere else, like the Redux DevTools).
    itemAdded(state, action) {
      const { productId, quantity } = action.payload
      const product = products.find((p) => p.id === productId)
      if (!product) return

      const safeQuantity = Math.min(quantity, product.stock)
      if (safeQuantity < 1) return

      const existing = state.items.find((i) => i.productId === productId)
      if (existing) {
        existing.quantity = safeQuantity
      } else {
        state.items.push({ productId, quantity: safeQuantity })
      }
    },

    // Sets an exact quantity (used by the - / + buttons in the cart)
    quantityUpdated(state, action) {
      const { productId, quantity } = action.payload
      const product = products.find((p) => p.id === productId)
      if (!product) return

      // Keep the number between 1 and the stock
      const safeQuantity = Math.min(Math.max(1, quantity), product.stock)

      const existing = state.items.find((i) => i.productId === productId)
      if (existing) existing.quantity = safeQuantity
    },

    itemRemoved(state, action) {
      state.items = state.items.filter((i) => i.productId !== action.payload.productId)
    },

    cartCleared(state) {
      state.items = []
    },

    // Keep older preview items and edits made in another tab during the POST.
    checkoutSaved(state, { payload }) {
      state.items = state.items.filter((line) => !payload.some(
        (item) => item.productId === line.productId && item.quantity === line.quantity
      ))
    },

    // Whole-cart replacement. Used when ANOTHER browser tab changed the cart:
    // the store's "storage" listener cleans the new data and dispatches this.
    cartReplaced(state, action) {
      state.items = action.payload
    },
  },
})

export const { itemAdded, quantityUpdated, itemRemoved, cartCleared, cartReplaced, checkoutSaved } =
  cartSlice.actions

// ===== Selectors (the read side of the store) =====

export const selectCartItems = (state) => state.cart.items

// Join each saved { productId, quantity } with its full product from the JSON.
// createSelector memoizes on the items reference, so this only recomputes when
// the cart actually changes - not on every unrelated store update.
export const selectCartLines = createSelector([selectCartItems], (items) =>
  items.map((item) => {
    const product = products.find((p) => p.id === item.productId)
    const unitPrice = getFinalPrice(product)

    return {
      product,
      quantity: item.quantity,
      unitPrice,
      lineTotal: roundToCents(unitPrice * item.quantity),
    }
  })
)

// reduce() folds a list into one value: here, the total number of items...
export const selectCartItemCount = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0)
)

export const selectCheckoutLines = createSelector([selectCartLines], (lines) =>
  lines.filter(({ product }) => canCheckout(product))
)

export const selectCartSubtotal = createSelector([selectCheckoutLines], (lines) =>
  roundToCents(lines.reduce((sum, line) => sum + line.lineTotal, 0))
)

// How many of this product are already in the cart?
export const selectQuantityInCart = (state, productId) => {
  const item = state.cart.items.find((i) => i.productId === productId)
  return item ? item.quantity : 0
}

export default cartSlice.reducer
