import { useState, useEffect, useRef } from 'react'

// Vite lets us import a .json file directly. "products" becomes a normal JS array.
import products from './data/products.json'
import { getFinalPrice } from './utils/helpers.js'

import Navbar from './components/Navbar.jsx'
import PromoCarousel from './components/PromoCarousel.jsx'
import Categories from './components/Categories.jsx'
import ProductCatalog from './components/ProductCatalog.jsx'
import ProductSection from './components/ProductSection.jsx'
import Promotions from './components/Promotions.jsx'
import ProductDetails from './components/ProductDetails.jsx'
import Footer from './components/Footer.jsx'

// The price limit for the "Budget Picks" section
const BUDGET_LIMIT = 50

// Reads an address like "#/product/7" and returns the number 7.
// Returns null when the address is not a product address (= show the home page).
function getProductIdFromHash() {
  const match = window.location.hash.match(/^#\/product\/(\d+)$/)
  return match ? Number(match[1]) : null
}

function App() {
  // The number shown on the cart badge
  const [cartCount, setCartCount] = useState(0)

  // What the user is currently typing in the search box
  const [searchTerm, setSearchTerm] = useState('')

  // What the user actually submitted (this drives the product filter)
  const [submittedSearch, setSubmittedSearch] = useState('')

  // The active category filter. 'All' means no category filter.
  const [selectedCategory, setSelectedCategory] = useState('All')

  // Which product page is open. null means "show the home page".
  // Passing the FUNCTION (not calling it) lets React run it once, on the first
  // render, so opening or refreshing a product address works immediately.
  const [productId, setProductId] = useState(getProductIdFromHash)

  // Refs hold values between renders WITHOUT causing a re-render when they change.
  // productIdRef mirrors productId so the event listener below can read the latest value.
  const productIdRef = useRef(productId)

  // Where the home page was (scroll position and address) when a product was opened
  const homeState = useRef({ scrollY: 0, hash: '' })

  // Listen for address changes (links, Back/Forward buttons, typing a new address)
  useEffect(() => {
    const handleHashChange = (event) => {
      const newId = getProductIdFromHash()

      // Leaving the home page for a product: remember where we were
      if (productIdRef.current === null && newId !== null) {
        homeState.current = {
          scrollY: window.scrollY,
          hash: new URL(event.oldURL).hash,
        }
      }

      productIdRef.current = newId
      setProductId(newId)
    }

    window.addEventListener('hashchange', handleHashChange)

    // Cleanup: remove the listener so we never have duplicates
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Whenever the page changes, put the scroll position in the right place
  useEffect(() => {
    // Opening a product: start at the top
    if (productId !== null) {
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
  }, [productId])

  // Takes the user to the catalog. On a product page the catalog is hidden,
  // so we change the address instead, which brings the home page back.
  const scrollToCatalog = () => {
    if (productId !== null) {
      window.location.hash = 'catalog'
    } else {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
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

  // TEMPORARY (from Phase 2): lets you test the badge by clicking the cart icon.
  // Removed in Phase 6.
  const handleCartClick = () => {
    setCartCount(cartCount + 1)
  }

  // TEMPORARY: now adds the chosen QUANTITY to the badge.
  // Phase 6 replaces this with a real cart that stores the product itself.
  const handleAddToCart = (product, quantity = 1) => {
    setCartCount(cartCount + quantity)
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

  // The product to show on the details page (find() returns undefined if the id is wrong)
  const isDetailsView = productId !== null
  const selectedProduct = isDetailsView
    ? products.find((product) => product.id === productId)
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
        cartCount={cartCount}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSearchSubmit={handleSearchSubmit}
        onCartClick={handleCartClick}
      />

      {/* The home page is HIDDEN (not removed) while a product is open,
          so its state (sort order, carousel, filters) survives. */}
      <main id="home" hidden={isDetailsView}>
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

      {isDetailsView && (
        <main>
          {selectedProduct ? (
            <>
              {/* key={id}: a new product gets a brand-new component, so the quantity resets to 1 */}
              <ProductDetails
                key={selectedProduct.id}
                product={selectedProduct}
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

      <Footer />
    </>
  )
}

export default App