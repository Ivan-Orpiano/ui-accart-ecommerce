function Hero() {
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
              <a href="#best-sellers" className="btn btn-accart btn-lg">
                Shop Now
              </a>
              <a href="#categories" className="btn btn-hero-outline btn-lg">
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