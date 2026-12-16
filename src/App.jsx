import { useState, useEffect, useRef } from 'react'

// Vite lets us import a .json file directly. "products" becomes a normal JS array.
import products from './data/products.json'
import { getFinalPrice, generateOrderNumber } from './utils/helpers.js'
import { useCart } from './hooks/useCart.js'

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
  // What the user is currently typing in the search box
  const [searchTerm, setSearchTerm] = useState('')

  // What the user actually submitted (this drives the product filter)
  const [submittedSearch, setSubmittedSearch] = useState('')

  // The active category filter. 'All' means no category filter.
  const [selectedCategory, setSelectedCategory] = useState('All')

  // Which page is open. Passing the FUNCTION (not calling it) lets React run it
  // once, on the first render, so opening or refreshing any address works.
  const [route, setRoute] = useState(getRouteFromHash)

  // The notification shown after adding to the cart ({ message } or null)
  const [toast, setToast] = useState(null)

  // The most recent order (a receipt). null until an order is placed.
  const [completedOrder, setCompletedOrder] = useState(null)

  // The whole cart (state + LocalStorage + actions) lives in our custom hook
  const {
    cartLines,
    itemCount,
    subtotal,
    getQuantityInCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart(products)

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

  // Hide the notification automatically after 3.5 seconds.
  // Each new toast is a new object, so the timer restarts for every add.
  useEffect(() => {
    if (!toast) return

    const timerId = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timerId)
  }, [toast])

  // Takes the user to the catalog. On other pages the catalog is hidden,
  // so we change the address instead, which brings the home page back.
  const scrollToCatalog = () => {
    if (route.page !== 'home') {
      window.location.hash = 'catalog'
    } else {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // NEW (Phase 8): runs on every keystroke in the search box.
  // If the box was emptied (for example with the "x" button), the active
  // search is cleared too, so the full catalog comes back without pressing Enter.
  const handleSearchChange = (value) => {
    setSearchTerm(value)

    if (value.trim() === '') {
      setSubmittedSearch('')
    }
  }

  const handleSearchSubmit = () => {
    setSubmittedSearch(searchTerm.trim())
    scrollToCatalog()
  }

  // Used by the category CARDS and the carousel "Shop" buttons (they scroll).
  // The catalog pills use setSelectedCategory directly.
  const handleCategoryCardClick = (categoryName) => {
    setSelectedCategory(categoryName)
    scrollToCatalog()
  }

  const handleResetFilters = () => {
    setSearchTerm('')
    setSubmittedSearch('')
    setSelectedCategory('All')
  }

  // The navbar cart icon opens the cart page
  const handleCartClick = () => {
    window.location.hash = '/cart'
  }

  // Adds to the real cart, then tells the user what happened.
  // addToCart returns how many were ACTUALLY added (stock can limit it).
  const handleAddToCart = (product, quantity = 1) => {
    const added = addToCart(product, quantity)

    let message
    if (added === 0) {
      message = `You already have all ${product.stock} available ${product.name} in your cart.`
    } else if (added < quantity) {
      message = `Only ${added} more could be added. You now have all ${product.stock} available.`
    } else {
      message = `Added ${added} × ${product.name} to your cart.`
    }

    setToast({ message })
  }

  // Called by the checkout form once every field is valid.
  // "customer" is the cleaned form data: { fullName, email, phone, address, ... }
  const handlePlaceOrder = (customer) => {
    // An order is a RECEIPT, so we COPY names and prices into it (a snapshot).
    // The cart is "live" (it looks up current prices), but a receipt must never change.
    const order = {
      orderNumber: generateOrderNumber(),
      placedAt: new Date().toISOString(),
      customer,
      items: cartLines.map((line) => ({
        productId: line.product.id,
        name: line.product.name,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        lineTotal: line.lineTotal,
      })),
      itemCount,
      total: subtotal,
    }

    setCompletedOrder(order)
    clearCart() // empties the cart state AND the saved LocalStorage copy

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
      <Navbar
        cartCount={itemCount}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
        onCartClick={handleCartClick}
      />

      {/* The home page is HIDDEN (not removed) while another page is open,
          so its state (sort order, carousel, filters) survives. */}
      <main id="home" hidden={route.page !== 'home'}>
        <PromoCarousel products={products} onShopCategory={handleCategoryCardClick} />

        <Categories onSelectCategory={handleCategoryCardClick} />

        <ProductCatalog
          products={products}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          searchTerm={submittedSearch}
          onResetFilters={handleResetFilters}
          onAddToCart={handleAddToCart}
        />

        <Promotions />

        <ProductSection
          id="featured"
          title="Featured Products"
          subtitle="Hand-picked deals from our collection."
          products={featuredProducts}
          onAddToCart={handleAddToCart}
        />

        <ProductSection
          id="best-sellers"
          title="Best Sellers"
          subtitle="What our customers love the most."
          products={bestSellers}
          onAddToCart={handleAddToCart}
          background="white"
        />

        <ProductSection
          id="budget-picks"
          title={`Budget Picks Under $${BUDGET_LIMIT}`}
          subtitle="Great finds that are easy on your wallet."
          products={budgetPicks}
          onAddToCart={handleAddToCart}
        />
      </main>

      {route.page === 'product' && (
        <main>
          {selectedProduct ? (
            <>
              {/* key={id}: a new product gets a brand-new component, so the quantity resets to 1 */}
              <ProductDetails
                key={selectedProduct.id}
                product={selectedProduct}
                quantityInCart={getQuantityInCart(selectedProduct.id)}
                onAddToCart={handleAddToCart}
              />

              {relatedProducts.length > 0 && (
                <ProductSection
                  id="related"
                  title="You May Also Like"
                  subtitle={`More from ${selectedProduct.category}`}
                  products={relatedProducts}
                  onAddToCart={handleAddToCart}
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
          <CartPage
            cartLines={cartLines}
            itemCount={itemCount}
            subtotal={subtotal}
            onUpdateQuantity={updateQuantity}
            onRemove={removeFromCart}
            onClear={clearCart}
          />
        </main>
      )}

      {route.page === 'checkout' && (
        <main>
          <CheckoutPage
            cartLines={cartLines}
            itemCount={itemCount}
            subtotal={subtotal}
            onPlaceOrder={handlePlaceOrder}
          />
        </main>
      )}

      {route.page === 'confirmation' && (
        <main>
          <OrderConfirmation order={completedOrder} />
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

      <Toast message={toast ? toast.message : null} onClose={() => setToast(null)} />
    </>
  )
}

export default App