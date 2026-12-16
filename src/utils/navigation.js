// One place for every address-bar navigation call.
//
// The app uses hash addresses (window.location.hash) as its routes. Before
// this helper the code wrote raw strings in many places, inconsistently:
//   window.location.hash = 'home'                (no slash)
//   window.location.hash = '#/login'             (already has #)
//   window.location.hash = '/cart'               (no #)
// Assigning window.location.hash is forgiving, but a single helper makes every
// call site read the same and gives us one place to change later (for example
// if the app moves to a real router).
//
// go('cart')         -> window.location.hash = '#/cart'
// go('product', 7)   -> window.location.hash = '#/product/7'
// go('catalog')      -> window.location.hash = '#catalog'  (home-page section)
export function go(page, param) {
  if (page === 'product' && param !== undefined) {
    window.location.hash = `#/product/${param}`
    return
  }

  // Home-page sections (catalog, categories, best-sellers, ...) have no slash:
  // they are plain anchors like "#catalog", not routes like "#/cart".
  const HOME_SECTIONS = ['home', 'catalog', 'categories', 'best-sellers', 'deals']

  if (HOME_SECTIONS.includes(page)) {
    window.location.hash = `#${page}`
    return
  }

  window.location.hash = `#/${page}`
}
