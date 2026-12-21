// Small reusable functions. They are plain JavaScript (no React),
// so any component can import them.

// The preview collection uses USD. Checkout records carry their own currency.
export function formatPrice(amount, currency = 'USD') {
  return new Intl.NumberFormat(currency === 'PHP' ? 'en-PH' : 'en-US', {
    style: 'currency',
    currency,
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

// Only these two SKUs are in the service's current pricing catalog.
export function canCheckout(product) {
  return product.id === 'SKU-1' || product.id === 'SKU-2'
}

// NEW: turns "2026-11-29T10:30:00.000Z" into "November 29, 2026 at 10:30 AM"
// (shown in the visitor's own time zone).
export function formatDateTime(isoString) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(isoString))
}
