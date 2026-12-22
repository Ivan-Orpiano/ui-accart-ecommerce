import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import ProductCard from './ProductCard.jsx'
import products from '../../data/products.json'
import { canCheckout, getFinalPrice } from '../../utils/helpers.js'
import {
  selectSelectedCategory,
  selectSubmittedSearch,
  categorySelected,
  filtersReset,
} from '../../store/slices/uiSlice.js'

// The catalog's category filter and submitted search live in the ui slice, so
// the pills, the "Reset filters" buttons and the search notice all talk to the
// store directly. The product data comes straight from products.json, and only
// the sort order stays local (it is private to this page).
function ProductCatalog() {
  const dispatch = useDispatch()

  const selectedCategory = useSelector(selectSelectedCategory)
  const searchTerm = useSelector(selectSubmittedSearch)

  // State that only this component needs: how the list is sorted
  const [sortOrder, setSortOrder] = useState('default')

  // Build the pill labels from the data itself: "All" + each unique category.
  // new Set(...) removes duplicates, and [...] turns it back into an array.
  const categoryNames = ['All', 'Available now', ...new Set(products.map((product) => product.category))]

  // Step 1: filter by category and by search text.
  // toLowerCase() on both sides makes the search case-insensitive.
  const filteredProducts = products
    .filter(
      (product) => selectedCategory === 'All' || product.category === selectedCategory ||
        (selectedCategory === 'Available now' && canCheckout(product))
    )
    .filter((product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

  // Step 2: sort a COPY, because sort() changes the array it is called on.
  const sortedProducts = [...filteredProducts]

  if (sortOrder === 'price-asc') {
    sortedProducts.sort((a, b) => getFinalPrice(a) - getFinalPrice(b))
  } else if (sortOrder === 'price-desc') {
    sortedProducts.sort((a, b) => getFinalPrice(b) - getFinalPrice(a))
  }
  // Sort within the PHP catalog and the USD preview collection separately.
  sortedProducts.sort((a, b) => Number(canCheckout(b)) - Number(canCheckout(a)))

  const hasActiveFilters = selectedCategory !== 'All' || searchTerm !== ''

  return (
    <section id="catalog" className="section section-gray">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">All Products</h2>
          <p className="section-subtitle">Choose Available now to see items you can check out.</p>
        </div>

        {/* Toolbar: category pills + sort dropdown */}
        <div className="catalog-toolbar">
          <div className="filter-pills" role="group" aria-label="Filter by category">
            {categoryNames.map((name) => (
              <button
                key={name}
                type="button"
                className={`filter-pill ${selectedCategory === name ? 'active' : ''}`}
                aria-pressed={selectedCategory === name}
                onClick={() => dispatch(categorySelected(name))}
              >
                {name}
              </button>
            ))}
          </div>

          <select
            className="form-select sort-select"
            aria-label="Sort products"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          >
            <option value="default">Default order</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        {/* Shown only while a search is active */}
        {searchTerm && (
          <div className="search-notice mb-3">
            Showing results for <strong>"{searchTerm}"</strong>
          </div>
        )}

        <p className="results-count">
          Showing {sortedProducts.length} of {products.length} products
          {hasActiveFilters && (
            <button type="button" className="reset-link" onClick={() => dispatch(filtersReset())}>
              Reset filters
            </button>
          )}
        </p>

        {sortedProducts.length > 0 ? (
          <div className="row g-3 g-lg-4">
            {sortedProducts.map((product) => (
              <div key={product.id} className="col-6 col-md-4 col-lg-3">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p className="mb-1 fw-semibold">No products found</p>
            <p className="mb-3 small">Try a different search or category.</p>
            <button type="button" className="btn btn-accart" onClick={() => dispatch(filtersReset())}>
              Reset filters
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default ProductCatalog
