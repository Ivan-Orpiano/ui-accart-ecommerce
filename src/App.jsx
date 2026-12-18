import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { Routes, Route, Navigate, Link, useParams, useLocation, useNavigate } from 'react-router-dom'

import products from './data/products.json'
import { getFinalPrice } from './utils/helpers.js'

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

const BUDGET_LIMIT = 50

function HomePage({ onSearchSubmit }) {
  const featuredProducts = products
    .filter((product) => product.discount > 0)
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 4)

  const bestSellers = [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4)

  const budgetPicks = products
    .filter((product) => product.stock > 0 && getFinalPrice(product) <= BUDGET_LIMIT)
    .sort((a, b) => getFinalPrice(a) - getFinalPrice(b))
    .slice(0, 4)

  return (
    <main id="home">
      <PromoCarousel />
      <Categories />
      <ProductCatalog onSearchSubmit={onSearchSubmit} />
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
  )
}

function ProductDetailsPage() {
  const { productId } = useParams()
  const id = Number(productId)
  const selectedProduct = products.find((product) => product.id === id)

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
    <main>
      {selectedProduct ? (
        <>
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
              <Link to="/" className="btn btn-accart">
                Back to home
              </Link>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

function App() {
  const dispatch = useDispatch()
  const location = useLocation()
  const navigate = useNavigate()

  // Scroll to the top whenever the route changes. (The browser keeps its old
  // scroll position by default, which felt broken when opening a product.)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  // Support links that point at a home-page section from any page
  // (e.g. to="/#catalog" from the product page): once the home page has
  // rendered, scroll to the requested section.
  useEffect(() => {
    if (!location.hash) return

    const sectionId = location.hash.slice(1)
    const timerId = setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
    })
    return () => clearTimeout(timerId)
  }, [location])

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSearchSubmit = () => {
    dispatch(searchSubmitted())
    scrollToCatalog()
  }

  const handlePlaceOrder = (customer) => {
    const order = dispatch(placeOrder(customer))
    if (!order) return
    navigate('/order-confirmation')
  }

  return (
    <>
      <Navbar onSearchSubmit={handleSearchSubmit} />
      <Routes>
        <Route path="/" element={<HomePage onSearchSubmit={handleSearchSubmit} />} />
        <Route path="/product/:productId" element={<ProductDetailsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage onPlaceOrder={handlePlaceOrder} />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
      <Toast />
    </>
  )
}

export default App