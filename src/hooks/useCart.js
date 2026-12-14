import { useState, useEffect } from 'react'
import { getFinalPrice, roundToCents } from '../utils/helpers.js'

// The name under which the cart is saved in the browser's LocalStorage
const STORAGE_KEY = 'accart-cart'

// Reads the saved cart and CLEANS it. Saved data might be missing, corrupted,
// or edited by hand, so we never trust it blindly.
function loadCart(products) {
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

// A custom hook: a function starting with "use" that calls other hooks.
// It owns the cart state, the saving to LocalStorage, and every cart action.
export function useCart(products) {
  // The cart is stored as a list of { productId, quantity }.
  // We keep only ids, because names, prices and photos live in products.json.
  const [cartItems, setCartItems] = useState(() => loadCart(products))

  // Save to LocalStorage every time the cart changes.
  // JSON.stringify turns the array into text, because LocalStorage only stores strings.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems))
    } catch {
      // Storage may be full or disabled (for example in private mode). The cart
      // still works for this visit; it just will not be remembered.
    }
  }, [cartItems])

  // The browser fires a "storage" event in the OTHER tabs whenever LocalStorage
  // changes. When the cart changes elsewhere, we reload it here. Without this,
  // each tab would keep its own stale copy and overwrite the others on its next save.
  useEffect(() => {
    const handleStorage = (event) => {
      // event.key is null when storage was cleared completely
      if (event.key === STORAGE_KEY || event.key === null) {
        setCartItems(loadCart(products))
      }
    }

    window.addEventListener('storage', handleStorage)

    // Cleanup: remove the listener so we never have duplicates
    return () => window.removeEventListener('storage', handleStorage)
  }, [products])

  // ===== Derived data (calculated on every render, never stored) =====

  // Join each saved { productId, quantity } with its full product from the JSON
  const cartLines = cartItems.map((item) => {
    const product = products.find((p) => p.id === item.productId)
    const unitPrice = getFinalPrice(product)

    return {
      product,
      quantity: item.quantity,
      unitPrice,
      lineTotal: roundToCents(unitPrice * item.quantity), // the item's subtotal
    }
  })

  // reduce() folds a list into one value: here, the total number of items...
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  // ...and the total price of the whole cart
  const subtotal = roundToCents(cartLines.reduce((sum, line) => sum + line.lineTotal, 0))

  // ===== Actions =====

  // How many of this product are already in the cart?
  const getQuantityInCart = (productId) => {
    const item = cartItems.find((i) => i.productId === productId)
    return item ? item.quantity : 0
  }

  // Adds a product. Returns how many were ACTUALLY added (stock can limit it).
  const addToCart = (product, quantity = 1) => {
    if (product.stock < 1) return 0

    const existing = cartItems.find((i) => i.productId === product.id)
    const currentQuantity = existing ? existing.quantity : 0

    // Never go above the available stock
    const newQuantity = Math.min(currentQuantity + quantity, product.stock)
    const added = newQuantity - currentQuantity

    if (added <= 0) return 0

    if (existing) {
      // Already in the cart: make a NEW array where only this item changes
      setCartItems(
        cartItems.map((i) =>
          i.productId === product.id ? { ...i, quantity: newQuantity } : i
        )
      )
    } else {
      // New product: make a NEW array with the item added at the end
      setCartItems([...cartItems, { productId: product.id, quantity: newQuantity }])
    }

    return added
  }

  // Sets an exact quantity (used by the - / + buttons in the cart)
  const updateQuantity = (productId, quantity) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return

    // Keep the number between 1 and the stock
    const safeQuantity = Math.min(Math.max(1, quantity), product.stock)

    setCartItems(
      cartItems.map((i) =>
        i.productId === productId ? { ...i, quantity: safeQuantity } : i
      )
    )
  }

  const removeFromCart = (productId) => {
    setCartItems(cartItems.filter((i) => i.productId !== productId))
  }

  const clearCart = () => {
    setCartItems([])
  }

  return {
    cartLines,
    itemCount,
    subtotal,
    getQuantityInCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  }
}