import { useState } from 'react'

import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Categories from './components/Categories.jsx'
import ProductSection from './components/ProductSection.jsx'
import Promotions from './components/Promotions.jsx'
import Footer from './components/Footer.jsx'

function App() {
  // The number shown on the cart badge
  const [cartCount, setCartCount] = useState(0)

  // What the user is currently typing in the search box
  const [searchTerm, setSearchTerm] = useState('')

  // What the user actually submitted (after pressing Enter or the search button)
  const [submittedSearch, setSubmittedSearch] = useState('')

  const handleSearchSubmit = () => {
    setSubmittedSearch(searchTerm.trim())
  }

  // TEMPORARY: lets you test the badge by clicking the cart icon.
  // We remove this in Phase 6, when "Add to Cart" controls the count.
  const handleCartClick = () => {
    setCartCount(cartCount + 1)
  }

  return (
    <>
      <Navbar
        cartCount={cartCount}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSearchSubmit={handleSearchSubmit}
        onCartClick={handleCartClick}
      />

      <main id="home">
        {/* Shown only after a search is submitted. Real results arrive in Phase 3. */}
        {submittedSearch && (
          <div className="container mt-3">
            <div className="search-notice">
              You searched for <strong>"{submittedSearch}"</strong>. Real search
              results arrive in Phase 3.
            </div>
          </div>
        )}

        <Hero />
        <Categories />
        <ProductSection
          id="featured"
          title="Featured Products"
          subtitle="Hand-picked favorites from our collection."
        />
        <Promotions />
        <ProductSection
          id="best-sellers"
          title="Best Sellers"
          subtitle="What our customers love the most."
        />
      </main>

      <Footer />
    </>
  )
}

export default App