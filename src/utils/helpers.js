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

// NEW: rounds any money amount to 2 decimals.
// Needed because JavaScript gives results like 41.3 * 2 = 82.60000000000001.
export function roundToCents(amount) {
  return Math.round(amount * 100) / 100
}