import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { selectSession } from '../../store/slices/authSlice.js'
import {
  selectCartItemCount,
} from '../../store/slices/cartSlice.js'
import {
  selectSearchTerm,
  searchTermChanged,
} from '../../store/slices/uiSlice.js'

// Menu links, defined once as data and turned into <li> elements with map().
// Each link is "path + home-page section anchor" so that from another page we
// first navigate home ("/") and then scroll to the section.
const navLinks = [
  { label: 'Home', to: '/', section: 'home' },
  { label: 'Shop', to: '/', section: 'catalog' },
  { label: 'Categories', to: '/', section: 'categories' },
  { label: 'Best Sellers', to: '/', section: 'best-sellers' },
  { label: 'Deals', to: '/', section: 'deals' },
]

function AccountLinks({ onClick }) {
  const { user, status } = useSelector(selectSession)
  if (status === 'loading' || status === 'signingOut') return null
  if (user) {
    return <Link to="/account" className="btn btn-accart" onClick={onClick}>My account</Link>
  }
  return (
    <>
      <Link to="/login" className="btn btn-outline-accart" onClick={onClick}>Sign in</Link>
      <Link to="/register" className="btn btn-accart" onClick={onClick}>Get started</Link>
    </>
  )
}

// The navbar reads the cart count and the search box straight from the store,
// so App.jsx no longer needs to pass them down as props.
function Navbar({ onSearchSubmit }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const cartCount = useSelector(selectCartItemCount)
  const searchTerm = useSelector(selectSearchTerm)

  // Is the mobile menu open? (It only matters below the "lg" breakpoint.)
  // React now owns this, so we can close the menu from any handler.
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  // Runs when the search form is submitted (button click or Enter key)
  const handleSubmit = (event) => {
    event.preventDefault() // stop the browser from reloading the page
    onSearchSubmit()
    closeMenu()
  }

  const handleCartClick = () => {
    navigate('/cart')
    closeMenu()
  }

  // Home-page section links: on the home page they smooth-scroll to the
  // section; from any other page they navigate home first, then scroll.
  const handleSectionClick = (event, section) => {
    event.preventDefault()
    closeMenu()

    if (window.location.pathname !== '/') {
      navigate('/')
      // Wait for the home page to render, then scroll to the section
      setTimeout(() => {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' })
      })
    } else {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Pressing Escape closes the menu
  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      closeMenu()
    }
  }

  // Keeps the badge small: 120 items shows as "99+"
  const badgeText = cartCount > 99 ? '99+' : cartCount

  return (
    <nav
      className="navbar navbar-expand-lg accart-navbar sticky-top"
      onKeyDown={handleKeyDown}
    >
      <div className="container">
        {/* Logo */}
        <a className="navbar-brand accart-logo" href="/" onClick={(e) => handleSectionClick(e, 'home')}>
          Ac<span>Cart</span>
        </a>

        {/* Cart button + hamburger (the hamburger only shows on small screens) */}
        <div className="d-flex align-items-center gap-2 order-lg-3 ms-3">
          <button
            type="button"
            className="cart-btn"
            onClick={handleCartClick}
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
            <span className="cart-badge">{badgeText}</span>
          </button>

          {/* Auth buttons - desktop (hidden on mobile, shown on lg+) */}
          <div className="d-none d-lg-flex align-items-center gap-2 ms-3 account-links">
            <AccountLinks />
          </div>



          <button
            className="navbar-toggler"
            type="button"
            aria-controls="mainNav"
            aria-expanded={isMenuOpen}
            aria-label="Toggle navigation"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>
        </div>

        {/* Collapsible area: menu links + search bar.
            The "show" class is what makes it visible below the lg breakpoint. */}
        <div
          className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`}
          id="mainNav"
        >
          <ul className="navbar-nav me-lg-3 mb-2 mb-lg-0">
            {navLinks.map((link) => (
              <li key={link.section} className="nav-item">
                <a
                  className="nav-link"
                  href={`/#${link.section}`}
                  onClick={(e) => handleSectionClick(e, link.section)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Auth buttons - mobile (shown in collapsed menu) */}
          <div className="d-grid gap-2 d-lg-none mt-1 mb-4 pt-3 border-top">
            <AccountLinks onClick={closeMenu} />
          </div>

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
                onChange={(event) => dispatch(searchTermChanged(event.target.value))}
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
