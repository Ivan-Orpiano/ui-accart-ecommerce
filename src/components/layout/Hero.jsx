import { useNavigate } from 'react-router-dom'

function Hero() {
  const navigate = useNavigate()

  const scrollToSection = (event, section) => {
    event.preventDefault()
    if (window.location.pathname !== '/') {
      navigate('/')
      setTimeout(() => {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' })
      })
    } else {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section className="hero">
      <div className="container">
        <div className="row">
          <div className="col-lg-7">
            <span className="hero-tag">New Season Collection</span>

            <h1 className="hero-title">
              Everything you love, <span>one cart</span> away.
            </h1>

            <p className="hero-text">
              Discover quality electronics, fashion, accessories, home
              essentials, and beauty products, all in one place.
            </p>

            <div className="d-flex flex-wrap gap-3">
              <a href="#best-sellers" className="btn btn-accart btn-lg" onClick={(event) => scrollToSection(event, 'best-sellers')}>
                Shop Now
              </a>
              <a href="#categories" className="btn btn-hero-outline btn-lg" onClick={(event) => scrollToSection(event, 'categories')}>
                Browse Categories
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero