import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { Routes, Route, Navigate, Link, useParams, useLocation } from 'react-router-dom'

import products from './data/products.json'
import { getFinalPrice } from './utils/helpers.js'

import { searchSubmitted, toastHidden } from './store/slices/uiSlice.js'

import Navbar from './components/layout/Navbar.jsx'
import PromoCarousel from './components/promotions/PromoCarousel.jsx'
import Categories from './components/categories/Categories.jsx'
import ProductCatalog from './components/products/ProductCatalog.jsx'
import ProductSection from './components/products/ProductSection.jsx'
import Promotions from './components/promotions/Promotions.jsx'
import ProductDetails from './components/products/ProductDetails.jsx'
import CartPage from './components/cart/CartPage.jsx'
import CheckoutPage from './components/checkout/CheckoutPage.jsx'
import CheckoutRecords from './components/checkout/CheckoutRecords.jsx'
import LoginPage from './components/auth/LoginPage.jsx'
import SignupPage from './components/auth/SignupPage.jsx'
import RequestLinkPage from './components/auth/RequestLinkPage.jsx'
import EmailLinkPage from './components/auth/EmailLinkPage.jsx'
import AccountPage from './components/auth/AccountPage.jsx'
import ChangePasswordPage from './components/auth/ChangePasswordPage.jsx'
import AdminStatsPage from './components/auth/AdminStatsPage.jsx'
import RequireRole from './components/auth/RequireRole.jsx'
import SessionNotice from './components/auth/SessionNotice.jsx'
import { releaseInitialToken } from './api/session.js'
import Toast from './components/shared/Toast.jsx'
import Footer from './components/layout/Footer.jsx'

const BUDGET_LIMIT = 50

function HomePage({ onSearchSubmit }) {
  const featuredProducts = products
    .filter((product) => product.discount > 0)
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 4)

  const bestSellers = [...products]
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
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
  const selectedProduct = products.find((product) => String(product.id) === productId)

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

  useEffect(releaseInitialToken, [])

  // Scroll to the top whenever the route changes. (The browser keeps its old
  // scroll position by default, which felt broken when opening a product.)
  useEffect(() => {
    dispatch(toastHidden())
    window.scrollTo(0, 0)
  }, [dispatch, location.pathname])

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

  return (
    <>
      <Navbar onSearchSubmit={handleSearchSubmit} />
      <SessionNotice />
      <Routes>
        <Route path="/" element={<HomePage onSearchSubmit={handleSearchSubmit} />} />
        <Route path="/product/:productId" element={<ProductDetailsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<RequireRole><CheckoutPage /></RequireRole>} />
        <Route path="/checkout/confirmation/:id" element={<RequireRole><CheckoutRecords confirmation /></RequireRole>} />
        <Route path="/account/checkouts" element={<RequireRole><CheckoutRecords /></RequireRole>} />
        <Route path="/account/checkouts/:id" element={<RequireRole><CheckoutRecords /></RequireRole>} />
        <Route path="/order-confirmation" element={<Navigate to="/account/checkouts" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<SignupPage />} />
        <Route path="/signup" element={<Navigate to="/register" replace />} />
        <Route path="/verify-email" element={<EmailLinkPage key={location.key} verification />} />
        <Route path="/resend-verification" element={<RequestLinkPage key="verify" verification />} />
        <Route path="/forgot-password" element={<RequestLinkPage key="reset" />} />
        <Route path="/reset-password" element={<EmailLinkPage key={location.key} />} />
        <Route path="/account" element={<RequireRole><AccountPage /></RequireRole>} />
        <Route path="/account/password" element={<RequireRole><ChangePasswordPage /></RequireRole>} />
        <Route path="/admin/stats" element={<RequireRole role="ADMIN"><AdminStatsPage /></RequireRole>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
      <Toast />
    </>
  )
}

export default App
