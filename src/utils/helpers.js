// Small reusable functions. They are plain JavaScript (no React),
// so any component can import them.

// Turns 110.49 into "$110.49".
// To change the currency later, edit 'USD' here (for example 'PHP') and nothing else.
export function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

// The price a customer actually pays after the discount.
// Multiplying first and rounding to cents avoids long decimals like 110.49150000000001.
export function getFinalPrice(product) {
  return Math.round(product.price * (100 - product.discount)) / 100
}

// One place for the stock rules, used by the product card AND the details page.
// Returns the text to show and the CSS class to style it with.
export function getStockStatus(stock) {
  if (stock === 0) {
    return { label: 'Out of stock', className: 'stock-out' }
  }
  if (stock <= 10) {
    return { label: `Only ${stock} left`, className: 'stock-low' }
  }
  return { label: 'In stock', className: 'stock-ok' }
}

// Rounds any money amount to 2 decimals.
// Needed because JavaScript gives results like 41.3 * 2 = 82.60000000000001.
export function roundToCents(amount) {
  return Math.round(amount * 100) / 100
}

// NEW: builds an order number like "AC-20261129-4821" (date + 4 random digits).
export function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '') // "20261129"
  const randomPart = Math.floor(1000 + Math.random() * 9000) // 1000 to 9999
  return `AC-${datePart}-${randomPart}`
}

// NEW: turns "2026-11-29T10:30:00.000Z" into "November 29, 2026 at 10:30 AM"
// (shown in the visitor's own time zone).
export function formatDateTime(isoString) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(isoString))
}