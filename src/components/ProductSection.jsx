// A reusable section. We use it twice: "Featured" and "Best Sellers".
// In Phase 3 it will receive real products and display ProductCards.
function ProductSection({ id, title, subtitle }) {
  return (
    <section id={id} className="section section-gray">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">{title}</h2>
          <p className="section-subtitle">{subtitle}</p>
        </div>

        <div className="empty-state">
          <p className="mb-1 fw-semibold">Products coming soon</p>
          <p className="mb-0 small">The product catalog is added in Phase 3.</p>
        </div>
      </div>
    </section>
  )
}

export default ProductSection