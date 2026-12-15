function Footer() {
  // JavaScript runs before the JSX, so we can compute values here
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="footer-logo">
              Ac<span>Cart</span>
            </div>
            <p className="footer-text">
              Modern shopping, simplified. AcCart is a learning prototype built
              with ReactJS, JavaScript, and Bootstrap 5.
            </p>
          </div>

          <div className="col-6 col-lg-3 ms-lg-auto">
            <h3 className="footer-heading">Shop</h3>
            <ul className="list-unstyled footer-links">
              <li><a href="#categories">Categories</a></li>
              <li><a href="#featured">Featured Products</a></li>
              <li><a href="#best-sellers">Best Sellers</a></li>
              <li><a href="#deals">Deals</a></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h3 className="footer-heading">Customer Care</h3>
            {/* Placeholder links: these pages are outside the project scope */}
            <ul className="list-unstyled footer-links">
              <li><a href="#home">Help Center</a></li>
              <li><a href="#home">Shipping Info</a></li>
              <li><a href="#home">Returns</a></li>
              <li><a href="#home">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          &copy; {currentYear} AcCart. A learning prototype. No real orders are processed.
        </div>
      </div>
    </footer>
  )
}

export default Footer