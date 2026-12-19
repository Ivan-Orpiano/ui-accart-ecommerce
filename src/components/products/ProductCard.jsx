import { useState } from 'react'
import { formatPrice, getFinalPrice, getStockStatus } from '../../utils/helpers.js'
import { useAddToCart } from '../../store/hooks/useAddToCart.js'

// Files inside the "public" folder are served from the site root,
// so this path is just "/placeholder.svg".
const FALLBACK_IMAGE = '/placeholder.svg'

// The add-to-cart action comes from the shared hook (it dispatches to the
// store and shows the notification), so App.jsx no longer passes it down.
function ProductCard({ product }) {
  const handleAddToCart = useAddToCart()
  // Destructure only what we need from the product object
  const { id, name, category, price, discount, image, rating, stock } = product

  // State: the image address currently shown. It starts as the real photo
  // and switches to the placeholder if the photo fails to load.
  const [imageSrc, setImageSrc] = useState(image)

  // Values calculated from props (no state needed for these)
  const finalPrice = getFinalPrice(product)
  const hasDiscount = discount > 0
  const isOutOfStock = stock === 0
  const { label: stockLabel, className: stockClass } = getStockStatus(stock)

  // The address of this product's details page, e.g. "#/product/5"
  const detailsLink = `#/product/${id}`

  return (
    <article className="product-card">
      <a
        href={detailsLink}
        className="product-image-link"
        aria-label={`View details for ${name}`}
      >
        <div className="product-image-wrap">
          <img
            src={imageSrc}
            alt={name}
            className={`product-image ${isOutOfStock ? 'is-soldout' : ''}`}
            loading="lazy"
            onError={() => setImageSrc(FALLBACK_IMAGE)}
          />
          {hasDiscount && <span className="discount-badge">-{discount}%</span>}
          {isOutOfStock && <span className="soldout-badge">Sold out</span>}
        </div>
      </a>

      <div className="product-body">
        <span className="product-category">{category}</span>
        <h3 className="product-name">
          <a href={detailsLink} className="product-name-link">
            {name}
          </a>
        </h3>

        <div className="product-rating">
          <span className="star">★</span> {rating.toFixed(1)}
        </div>

        <div className="product-price-row">
          <span className="price-current">{formatPrice(finalPrice)}</span>
          {hasDiscount && <span className="price-old">{formatPrice(price)}</span>}
        </div>

        <div className="product-actions">
          <p className={`product-stock ${stockClass}`}>{stockLabel}</p>
          <button
            type="button"
            className="btn btn-accart w-100"
            disabled={isOutOfStock}
            onClick={() => handleAddToCart(product, 1)}
          >
            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard

