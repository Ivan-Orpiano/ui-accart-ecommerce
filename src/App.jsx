import { useState } from 'react'

// Vite lets us import a .json file directly. "products" becomes a normal JS array.
import products from './data/products.json'

import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Categories from './components/Categories.jsx'
import ProductCatalog from './components/ProductCatalog.jsx'
import ProductSection from './components/ProductSection.jsx'
import Promotions from './components/Promotions.jsx'
import Footer from './components/Footer.jsx'

function App() {
  // The number shown on the cart badge
  const [cartCount, setCartCount] = useState(0)

  // What the user is currently typing in the search box
  const [searchTerm, setSearchTerm] = useState('')

  // What the user actually submitted (this drives the product filter)
  const [submittedSearch, setSubmittedSearch] = useState('')

  // The active category filter. 'All' means no category filter.
  // It lives here because Categories (cards) and ProductCatalog (pills) both use it.
  const [selectedCategory, setSelectedCategory] = useState('All')

  // Smoothly scrolls to the catalog section.
  // The "?." (optional chaining) avoids an error if the element is not found.
  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSearchSubmit = () => {
    setSubmittedSearch(searchTerm.trim())
    scrollToCatalog()
  }

  // Used by the category CARDS (they scroll). The catalog pills use setSelectedCategory directly.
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

  // TEMPORARY (Phase 3): proves the button -> callback chain works.
  // Phase 6 replaces it with a real cart that uses the product it receives.
  const handleAddToCart = () => {
    setCartCount(cartCount + 1)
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
        <Hero />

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
      </main>

      <Footer />
    </>
  )
}

export default App