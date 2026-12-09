function Navbar({
  cartCount,
  searchTerm,
  onSearchChange,
  onSearchSubmit,
  onCartClick,
}) {
  // Runs when the search form is submitted (button click or Enter key)
  const handleSubmit = (event) => {
    event.preventDefault() // stop the browser from reloading the page
    onSearchSubmit()
  }

  return (
    <nav className="navbar navbar-expand-lg accart-navbar sticky-top">
      <div className="container">
        {/* Logo */}
        <a className="navbar-brand accart-logo" href="#home">
          Ac<span>Cart</span>
        </a>

        {/* Cart button + hamburger (the hamburger only shows on small screens) */}
        <div className="d-flex align-items-center gap-2 order-lg-3">
          <button
            type="button"
            className="cart-btn"
            onClick={onCartClick}
            aria-label={`Shopping cart, ${cartCount} items`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span className="cart-badge">{cartCount}</span>
          </button>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNav"
            aria-controls="mainNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
        </div>

        {/* Collapsible area: menu links + search bar */}
        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-lg-3 mb-2 mb-lg-0">
            <li className="nav-item">
              <a className="nav-link" href="#home">Home</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#categories">Categories</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#best-sellers">Best Sellers</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#deals">Deals</a>
            </li>
          </ul>

          <form
            className="search-form flex-grow-1 ms-lg-auto mb-3 mb-lg-0"
            role="search"
            onSubmit={handleSubmit}
          >
            <div className="input-group">
              <input
                type="search"
                className="form-control search-input"
                placeholder="Search products..."
                aria-label="Search products"
                value={searchTerm}
                onChange={(event) => onSearchChange(event.target.value)}
              />
              <button className="btn btn-search" type="submit" aria-label="Search">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    </nav>
  )
}

export default Navbar