import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import QuantitySelector from '../shared/QuantitySelector.jsx'
import {
  canCheckout,
  formatPrice,
  getFinalPrice,
  getStockStatus,
  roundToCents,
} from '../../utils/helpers.js'
import { selectQuantityInCart } from '../../store/slices/cartSlice.js'
import { useAddToCart } from '../../store/hooks/useAddToCart.js'

const FALLBACK_IMAGE = '/placeholder.svg'

// The "in your cart" count and the add-to-cart action come from the store;
// only the chosen quantity stays local (App.jsx also keys this component by
// product id, so the quantity resets when a different product opens).
function ProductDetails({ product }) {
  const { id, name, description, price, category, image, stock, rating, discount } = product

  const quantityInCart = useSelector((state) => selectQuantityInCart(state, id))
  const handleAddToCart = useAddToCart()

  // How many the customer wants to buy
  const [quantity, setQuantity] = useState(1)

  // The image currently shown (switches to the placeholder if the photo fails)
  const [imageSrc, setImageSrc] = useState(image)

  // Side effect: put the product name in the browser tab.
  // The cleanup restores the normal title when we leave the page.
  useEffect(() => {
    document.title = `${name} | AcCart`
    return () => {
      document.title = 'AcCart'
    }
  }, [name])

  // Values calculated from the product (no state needed)
  const finalPrice = getFinalPrice(product)
  const hasDiscount = discount > 0
  const savings = roundToCents(price - finalPrice)
  const isOutOfStock = stock === 0
  const stockStatus = getStockStatus(stock)
  const preview = !canCheckout(product)
  const sku = preview ? `AC-${String(id).padStart(4, '0')}` : id
  const filledStars = Math.round(rating)

  return (
    <section className="details-page">
      <div className="container">
        {/* Breadcrumb navigation */}
        <nav aria-label="Breadcrumb" className="details-breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/#catalog">All Products</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              {name}
            </li>
          </ol>
        </nav>

        <div className="row g-4 g-lg-5">
          {/* Left column: photo */}
          <div className="col-lg-6">
            <div className="details-image-frame">
              <img
                src={imageSrc}
                alt={name}
                className={`details-image ${isOutOfStock ? 'is-soldout' : ''}`}
                onError={() => setImageSrc(FALLBACK_IMAGE)}
              />
              {hasDiscount && <span className="discount-badge">-{discount}%</span>}
              {isOutOfStock && <span className="soldout-badge">Sold out</span>}
            </div>
          </div>

          {/* Right column: information and purchase controls */}
          <div className="col-lg-6">
            <span className="product-category">{category}</span>
            <h1 className="details-title">{name}</h1>

            {rating != null && <div className="details-rating">
              <span
                className="details-stars"
                role="img"
                aria-label={`Rated ${rating.toFixed(1)} out of 5`}
              >
                {[1, 2, 3, 4, 5].map((starNumber) => (
                  <span
                    key={starNumber}
                    className={starNumber <= filledStars ? 'star-on' : 'star-off'}
                  >
                    ★
                  </span>
                ))}
              </span>
              <span>{rating.toFixed(1)} / 5</span>
            </div>}

            <div className="details-price-row">
              <span className="details-price">{formatPrice(finalPrice, product.currency)}</span>
              {hasDiscount && (
                <span className="details-price-old">{formatPrice(price)}</span>
              )}
            </div>
            {hasDiscount && (
              <p className="details-save">
                You save {formatPrice(savings)} ({discount}% off)
              </p>
            )}

            <p className="details-description">{description}</p>

            <ul className="list-unstyled details-meta">
              <li>
                <span className="meta-label">SKU</span>
                <span>{sku}</span>
              </li>
              <li>
                <span className="meta-label">Category</span>
                <span>{category}</span>
              </li>
              <li>
                <span className="meta-label">Availability</span>
                <span className={preview ? 'text-secondary' : stockStatus.className}>
                  {preview ? 'Preview only' : stockStatus.label}
                </span>
              </li>
            </ul>

            {preview ? (
              <p>This product is unavailable for checkout. <Link to="/#catalog">Browse the catalog</Link></p>
            ) : <div className="details-actions">
              <QuantitySelector
                value={quantity}
                onChange={setQuantity}
                min={1}
                max={stock}
                disabled={isOutOfStock}
              />
              <button
                type="button"
                className="btn btn-accart btn-lg flex-grow-1"
                disabled={isOutOfStock}
                onClick={() => handleAddToCart(product, quantity)}
              >
                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>}

            {!preview && !isOutOfStock && (
              <p className="details-total">
                Total: <strong>{formatPrice(roundToCents(finalPrice * quantity), product.currency)}</strong>
              </p>
            )}

            {!isOutOfStock && quantity === stock && (
              <p className="details-note">That is the maximum available quantity.</p>
            )}

            {quantityInCart > 0 && (
              <p className="details-note">
                You already have {quantityInCart} in your cart.{' '}
                <Link to="/cart">View cart</Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProductDetails
