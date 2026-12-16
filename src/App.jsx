import { useState, useEffect, useRef } from 'react'
import { useDispatch } from 'react-redux'

// Vite lets us import a .json file directly. "products" becomes a normal JS array.
import products from './data/products.json'
import { getFinalPrice } from './utils/helpers.js'
import { go } from './utils/navigation.js'

import { searchSubmitted } from './store/slices/uiSlice.js'
import { placeOrder } from './store/slices/ordersSlice.js'

import Navbar from './components/layout/Navbar.jsx'
import PromoCarousel from './components/promotions/PromoCarousel.jsx'
import Categories from './components/categories/Categories.jsx'
import ProductCatalog from './components/products/ProductCatalog.jsx'
import ProductSection from './components/products/ProductSection.jsx'
import Promotions from './components/promotions/Promotions.jsx'
import ProductDetails from './components/products/ProductDetails.jsx'
import CartPage from './components/cart/CartPage.jsx'
import CheckoutPage from './components/checkout/CheckoutPage.jsx'
import OrderConfirmation from './components/checkout/OrderConfirmation.jsx'
import LoginPage from './components/auth/LoginPage.jsx'
import SignupPage from './components/auth/SignupPage.jsx'
import ForgotPasswordPage from './components/auth/ForgotPasswordPage.jsx'
import Toast from './components/shared/Toast.jsx'
import Footer from './components/layout/Footer.jsx'

// The price limit for the "Budget Picks" section
const BUDGET_LIMIT = 50

// Reads the address bar and says which page to show.
//   "#/product/7"          -> { page: 'product',      productId: 7 }
//   "#/cart"               -> { page: 'cart',         productId: null }
//   "#/checkout"           -> { page: 'checkout',     productId: null }
//   "#/order-confirmation" -> { page: 'confirmation', productId: null }
//   anything else          -> { page: 'home',         productId: null }
function getRouteFromHash() {
  const hash = window.location.hash
  const productMatch = hash.match(/^#\/product\/(\d+)$/)

  if (productMatch) {
    return { page: 'product', productId: Number(productMatch[1]) }
  }
  if (hash === '#/cart') {
    return { page: 'cart', productId: null }
  }
  if (hash === '#/checkout') {
    return { page: 'checkout', productId: null }
  }
  if (hash === '#/order-confirmation') {
    return { page: 'confirmation', productId: null }
  }
  if (hash === '#/login') {
    return { page: 'login', productId: null }
  }
  if (hash === '#/signup') {
    return { page: 'signup', productId: null }
  }
  if (hash === '#/forgot-password') {
    return { page: 'forgotPassword', productId: null }
  }
  return { page: 'home', productId: null }
}

function App() {
  const dispatch = useDispatch()

  // Which page is open. Passing the FUNCTION (not calling it) lets React run it
  // once, on the first render, so opening or refreshing any address works.
  const [route, setRoute] = useState(getRouteFromHash)

  // Cart, search and category state live in the Redux store now — every
  // component reads what it needs directly from the store, so App only
  // handles routing and the two actions that trigger navigation.

  // Refs hold values between renders WITHOUT causing a re-render when they change.
  // routeRef mirrors "route" so the event listener below can read the latest value.
  const routeRef = useRef(route)

  // Where the home page was (scroll position and address) when we left it
  const homeState = useRef({ scrollY: 0, hash: '' })

  // Listen for address changes (links, Back/Forward buttons, typing a new address)
  useEffect(() => {
    const handleHashChange = (event) => {
      const newRoute = getRouteFromHash()

      // Leaving the home page for another page: remember where we were
      if (routeRef.current.page === 'home' && newRoute.page !== 'home') {
        homeState.current = {
          scrollY: window.scrollY,
          hash: new URL(event.oldURL).hash,
        }
      }

      routeRef.current = newRoute
      setRoute(newRoute)
    }

    window.addEventListener('hashchange', handleHashChange)

    // Cleanup: remove the listener so we never have duplicates
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Whenever the page changes, put the scroll position in the right place
  useEffect(() => {
    // Any page other than home: start at the top
    if (route.page !== 'home') {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }

    // Back on the home page. If the address points to a different section
    // (the user clicked a navbar or footer link), scroll to that section.
    // Otherwise (Back button), return to the saved scroll position.
    const anchorId = window.location.hash.slice(1)
    const target = anchorId ? document.getElementById(anchorId) : null

    if (target && window.location.hash !== homeState.current.hash) {
      target.scrollIntoView()
    } else {
      window.scrollTo({ top: homeState.current.scrollY, behavior: 'instant' })
    }
  }, [route.page, route.productId])

  // Takes the user to the catalog. On other pages the catalog is hidden,
  // so we change the address instead, which brings the home page back.
  const scrollToCatalog = () => {
    if (route.page !== 'home') {
      go('catalog')
    } else {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleSearchSubmit = () => {
    dispatch(searchSubmitted())
    scrollToCatalog()
  }

  // Called by the checkout form once every field is valid.
  // "customer" is the cleaned form data: { fullName, email, phone, address, ... }
  const handlePlaceOrder = (customer) => {
    // The thunk copies the cart into a receipt snapshot, records it in the
    // orders slice and empties the cart. Returns the receipt (or null).
    const order = dispatch(placeOrder(customer))

    if (!order) return

    // Go to the confirmation page. We update the route ourselves as well as the
    // address, so the very next render is already the confirmation page. Without
    // this, the checkout page would flash "Your cart is empty" for a moment.
    const confirmationRoute = { page: 'confirmation', productId: null }
    routeRef.current = confirmationRoute
    setRoute(confirmationRoute)
    window.location.hash = '/order-confirmation'
  }

  // Featured: products on sale, biggest discount first, top 4.
  // filter() returns a new array, so sorting it does not touch the original.
  const featuredProducts = products
    .filter((product) => product.discount > 0)
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 4)

  // Best sellers: we have no sales data yet, so we use the highest ratings.
  // [...products] copies the array first because sort() mutates.
  const bestSellers = [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4)

  // Budget picks: in-stock products whose FINAL price is within the limit,
  // cheapest first, top 4.
  const budgetPicks = products
    .filter((product) => product.stock > 0 && getFinalPrice(product) <= BUDGET_LIMIT)
    .sort((a, b) => getFinalPrice(a) - getFinalPrice(b))
    .slice(0, 4)

  // The product to show on a details page (find() returns undefined if the id is wrong)
  const selectedProduct =
    route.page === 'product'
      ? products.find((product) => product.id === route.productId)
      : undefined

  // Other products from the same category, for "You May Also Like"
  const relatedProducts = selectedProduct
    ? products
        .filter(
          (product) =>
            product.category === selectedProduct.category &&
            product.id !== selectedProduct.id
        )
        .slice(0, 4)
    : []

  return (
    <>
      <Navbar onSearchSubmit={handleSearchSubmit} />

      {/* The home page is HIDDEN (not removed) while another page is open,
          so its state (sort order, carousel, filters) survives. */}
      <main id="home" hidden={route.page !== 'home'}>
        <PromoCarousel />

        <Categories />

        <ProductCatalog />

        <Promotions />

        <ProductSection
          id="featured"
          title="Featured Products"
          subtitle="Hand-picked deals from our collection."
          products={featuredProducts}
        />

        <ProductSection
          id="best-sellers"
          title="Best Sellers"
          subtitle="What our customers love the most."
          products={bestSellers}
          background="white"
        />

        <ProductSection
          id="budget-picks"
          title={`Budget Picks Under $${BUDGET_LIMIT}`}
          subtitle="Great finds that are easy on your wallet."
          products={budgetPicks}
        />
      </main>

      {route.page === 'product' && (
        <main>
          {selectedProduct ? (
            <>
              {/* key={id}: a new product gets a brand-new component, so the quantity resets to 1 */}
              <ProductDetails key={selectedProduct.id} product={selectedProduct} />

              {relatedProducts.length > 0 && (
                <ProductSection
                  id="related"
                  title="You May Also Like"
                  subtitle={`More from ${selectedProduct.category}`}
                  products={relatedProducts}
                />
              )}
            </>
          ) : (
            <section className="section">
              <div className="container">
                <div className="empty-state">
                  <p className="mb-1 fw-semibold">Product not found</p>
                  <p className="mb-3 small">
                    We could not find the product you are looking for.
                  </p>
                  <a href="#home" className="btn btn-accart">
                    Back to home
                  </a>
                </div>
              </div>
            </section>
          )}
        </main>
      )}

      {route.page === 'cart' && (
        <main>
          <CartPage />
        </main>
      )}

      {route.page === 'checkout' && (
        <main>
          <CheckoutPage onPlaceOrder={handlePlaceOrder} />
        </main>
      )}

      {route.page === 'confirmation' && (
        <main>
          <OrderConfirmation />
        </main>
      )}

      {route.page === 'login' && (
        <main>
          <LoginPage />
        </main>
      )}

      {route.page === 'signup' && (
        <main>
          <SignupPage />
        </main>
      )}

      {route.page === 'forgotPassword' && (
        <main>
          <ForgotPasswordPage />
        </main>
      )}

      <Footer />

      <Toast />
    </>
  )
}

export default App
