import ProductCard from './ProductCard.jsx'

// Reusable section. Used for "Featured", "Best Sellers", "Budget Picks" and
// "You May Also Like". It receives the products to show, so it does not care
// how they were chosen. Each card gets the add-to-cart action from the store
// hook itself — no onAddToCart prop needed anymore.
function ProductSection({
  id,
  title,
  subtitle,
  products,
  background = 'gray', // default value used when the prop is not provided
}) {
  const sectionClass = background === 'gray' ? 'section section-gray' : 'section'

  return (
    <section id={id} className={sectionClass}>
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">{title}</h2>
          <p className="section-subtitle">{subtitle}</p>
        </div>

        {products.length > 0 ? (
          <div className="row g-3 g-lg-4">
            {products.map((product) => (
              <div key={product.id} className="col-6 col-md-4 col-lg-3">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p className="mb-0 fw-semibold">No products to show right now.</p>
          </div>
        )}
      </div>
    </section>
  )
}

export default ProductSection