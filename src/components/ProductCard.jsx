import { useState } from 'react'
import { formatPrice, getFinalPrice } from '../utils/helpers.js'

// Files inside the "public" folder are served from the site root,
// so this path is just "/placeholder.svg".
const FALLBACK_IMAGE = '/placeholder.svg'

function ProductCard({ product, onAddToCart }) {
  // Destructure only what we need from the product object
  const { name, category, price, discount, image, rating, stock } = product

  // State: the image address currently shown. It starts as the real photo
  // and switches to the placeholder if the photo fails to load.
  const [imageSrc, setImageSrc] = useState(image)

  // Values calculated from props (no state needed for these)
  const finalPrice = getFinalPrice(product)
  const hasDiscount = discount > 0
  const isOutOfStock = stock === 0

  // Pick the stock message and its CSS class
  let stockLabel = 'In stock'
  let stockClass = 'stock-ok'

  if (isOutOfStock) {
    stockLabel = 'Out of stock'
    stockClass = 'stock-out'
  } else if (stock <= 10) {
    stockLabel = `Only ${stock} left`
    stockClass = 'stock-low'
  }

  return (
    <article className="product-card">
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

      <div className="product-body">
        <span className="product-category">{category}</span>
        <h3 className="product-name">{name}</h3>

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
            onClick={() => onAddToCart(product)}
          >
            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard