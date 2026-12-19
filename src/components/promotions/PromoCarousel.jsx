import { useState, useEffect, useRef } from 'react'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { categorySelected } from '../../store/slices/uiSlice.js'
import products from '../../data/products.json'
import { formatPrice, getFinalPrice } from '../../utils/helpers.js'

const FALLBACK_IMAGE = '/placeholder.svg'

// How long each slide stays on screen (in milliseconds).
// Tip: temporarily set this to 1500 while testing.
const AUTOPLAY_MS = 3000

// How far (in pixels) a finger must move sideways to count as a swipe
const SWIPE_DISTANCE = 50

// Slide content. Each slide points to a product by id; the product's own data
// (photo, price, discount, category) is looked up from products.json,
// so the carousel can never show a price that disagrees with the catalog.
const slides = [
  {
    id: 1,
    productId: 1, // Wireless Over-Ear Headphones (Electronics)
    tag: 'Tech Deal',
    title: 'Pure sound, zero wires',
    text: 'Deep bass, soft cushions and all-day battery, now at a special price.',
  },
  {
    id: 2,
    productId: 6, // Blue Denim Jacket (Fashion)
    tag: 'Fashion Pick',
    title: 'Layer up in classic denim',
    text: 'A timeless jacket that goes over everything. Limited-time offer.',
  },
  {
    id: 3,
    productId: 10, // Classic Black Sunglasses (Accessories)
    tag: 'Biggest Discount',
    title: 'Summer-ready style',
    text: 'Classic black frames with UV-protective lenses at our deepest discount.',
  },
  {
    id: 4,
    productId: 14, // Modern White Table Lamp (Home & Living)
    tag: 'Home Favorite',
    title: 'Make your corner glow',
    text: 'A soft-glow lamp for desks, bedside tables and cozy reading nooks.',
  },
  {
    id: 5,
    productId: 17, // Signature Eau de Parfum (Beauty & Personal Care)
    tag: 'Beauty Edit',
    title: 'Find your signature scent',
    text: 'A fresh, elegant fragrance for day or night, now on sale.',
  },
]

function PromoCarousel() {
  const dispatch = useDispatch()

  // Which slide is showing (0 = first)
  const [currentIndex, setCurrentIndex] = useState(0)

  // Three separate reasons to pause, so one cannot cancel the others:
  // a mouse hovering over the carousel, keyboard focus inside it,
  // or the visitor pressing the pause/play button.
  const [isHovering, setIsHovering] = useState(false)
  const [isFocusWithin, setIsFocusWithin] = useState(false)
  const [isManuallyPaused, setIsManuallyPaused] = useState(false)

  // Where a finger first touched the screen. A ref, because changing it
  // should not re-render anything.
  const touchStart = useRef(null)

  // Attach the matching product to each slide with find().
  // If a productId does not exist, find() returns undefined and we drop that slide.
  const promoSlides = slides
    .map((slide) => ({
      ...slide,
      product: products.find((product) => product.id === slide.productId),
    }))
    .filter((slide) => slide.product !== undefined)

  const total = promoSlides.length

  // Autoplay stops while hovering or keyboard-focused, or when the visitor
  // paused it with the pause/play button.
  const isPaused = isHovering || isFocusWithin || isManuallyPaused

  // Autoplay: after AUTOPLAY_MS, move to the next slide.
  // The effect re-runs whenever currentIndex changes, so every slide change
  // (automatic or manual) cancels the old timer and starts a fresh one.
  useEffect(() => {
    if (isPaused || total < 2) return

    const timerId = setTimeout(() => {
      setCurrentIndex((currentIndex + 1) % total)
    }, AUTOPLAY_MS)

    // Cleanup: cancel the timer if the slide changes or the component unmounts
    return () => clearTimeout(timerId)
  }, [currentIndex, isPaused, total])

  // Hooks must always run, so this early return comes AFTER them
  if (total === 0) return null

  const goToPrevious = () => setCurrentIndex((currentIndex - 1 + total) % total)
  const goToNext = () => setCurrentIndex((currentIndex + 1) % total)

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') goToPrevious()
    if (event.key === 'ArrowRight') goToNext()
  }

  // Pause for KEYBOARD focus only. A tap on a phone also focuses a button,
  // and that must not freeze the slideshow.
  const handleFocus = (event) => {
    if (event.target.matches(':focus-visible')) {
      setIsFocusWithin(true)
    }
  }

  // Focus left the carousel entirely? (relatedTarget is where focus is going.)
  // Moving between two controls INSIDE the carousel does not count.
  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsFocusWithin(false)
    }
  }

  const handleTouchStart = (event) => {
    const touch = event.touches[0]
    touchStart.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (event) => {
    if (!touchStart.current) return

    const touch = event.changedTouches[0]
    const deltaX = touch.clientX - touchStart.current.x
    const deltaY = touch.clientY - touchStart.current.y
    touchStart.current = null

    // Ignore short moves, and moves that are mostly vertical (the user is scrolling the page)
    if (Math.abs(deltaX) < SWIPE_DISTANCE || Math.abs(deltaX) < Math.abs(deltaY)) return

    if (deltaX < 0) {
      goToNext() // finger moved left: show the next slide
    } else {
      goToPrevious() // finger moved right: show the previous slide
    }
  }

  // If a slide photo fails to load, show the placeholder instead
  const handleImageError = (event) => {
    event.currentTarget.onerror = null // prevents a loop if the placeholder fails too
    event.currentTarget.src = FALLBACK_IMAGE
  }

  // Same behavior as a category card: select the slide's category in the
  // ui slice and scroll down to the catalog.
  const handleShopCategory = (categoryName) => {
    dispatch(categorySelected(categoryName))
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      className="hero promo-carousel"
      aria-roledescription="carousel"
      aria-label="Promotional offers"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setIsHovering(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setIsHovering(false)
      }}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      {/* The page needs one main heading; slides use h2 because they change */}
      <h1 className="visually-hidden">AcCart: modern shopping, simplified</h1>

      <div className="container">
        <div className="promo-stage">
          <button
            type="button"
            className="promo-arrow promo-arrow-prev"
            onClick={goToPrevious}
            aria-label="Previous slide"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div
            className="promo-viewport"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className="promo-track"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              aria-live={isPaused ? 'polite' : 'off'}
            >
              {promoSlides.map((slide, index) => {
                const { product } = slide
                const isActive = index === currentIndex
                const hasDiscount = product.discount > 0

                return (
                  <div
                    key={slide.id}
                    className="promo-slide"
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${index + 1} of ${total}`}
                    aria-hidden={!isActive}
                  >
                    <div className="row align-items-center g-4">
                      <div className="col-lg-6 order-2 order-lg-1">
                        <span className="hero-tag">{slide.tag}</span>
                        <h2 className="hero-title">{slide.title}</h2>
                        <p className="hero-text">{slide.text}</p>

                        <div className="promo-price-row">
                          <span className="promo-price">
                            {formatPrice(getFinalPrice(product))}
                          </span>
                          {hasDiscount && (
                            <span className="promo-price-old">
                              {formatPrice(product.price)}
                            </span>
                          )}
                        </div>

                        <div className="d-flex flex-wrap gap-3">
                          <button
                            type="button"
                            className="btn btn-accart btn-lg"
                            tabIndex={isActive ? 0 : -1}
                            onClick={() => handleShopCategory(product.category)}
                          >
                            Shop {product.category}
                          </button>
                          <Link
                            to="/#deals"
                            className="btn btn-hero-outline btn-lg"
                            tabIndex={isActive ? 0 : -1}
                          >
                            View deals
                          </Link>
                        </div>
                      </div>

                      <div className="col-lg-6 order-1 order-lg-2">
                        <div className="promo-image-frame">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="promo-image"
                            onError={handleImageError}
                          />
                          {hasDiscount && (
                            <span className="promo-discount">-{product.discount}%</span>
                          )}
                          <div className="promo-product-name">{product.name}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            className="promo-arrow promo-arrow-next"
            onClick={goToNext}
            aria-label="Next slide"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        {/* Controls: pause/play button + indicator dots */}
        <div className="promo-controls">
          <button
            type="button"
            className="promo-toggle"
            onClick={() => setIsManuallyPaused((paused) => !paused)}
            aria-pressed={isManuallyPaused}
            aria-label={isManuallyPaused ? 'Resume autoplay' : 'Pause autoplay'}
          >
            {isManuallyPaused ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
              </svg>
            )}
          </button>

          <div className="promo-dots" role="group" aria-label="Choose a slide">
            {promoSlides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={`promo-dot ${index === currentIndex ? 'active' : ''}`}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === currentIndex}
                onClick={() => setCurrentIndex(index)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default PromoCarousel