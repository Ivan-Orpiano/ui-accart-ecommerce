import { useState } from 'react'
import QuantitySelector from '../shared/QuantitySelector.jsx'
import { formatPrice } from '../../utils/helpers.js'

const FALLBACK_IMAGE = '/placeholder.svg'

// One row of the cart. "line" is built by useCart:
// { product, quantity, unitPrice, lineTotal }
function CartItem({ line, onUpdateQuantity, onRemove }) {
  const { product, quantity, unitPrice, lineTotal } = line
  const { id, name, category, price, discount, image, stock } = product

  // Same image fallback pattern as ProductCard
  const [imageSrc, setImageSrc] = useState(image)

  const hasDiscount = discount > 0
  const detailsLink = `#/product/${id}`

  return (
    <li className="cart-item">
      <a href={detailsLink} className="cart-item-image-link" aria-label={`View ${name}`}>
        <img
          src={imageSrc}
          alt={name}
          className="cart-item-image"
          onError={() => setImageSrc(FALLBACK_IMAGE)}
        />
      </a>

      <div className="cart-item-info">
        <span className="product-category">{category}</span>
        <h3 className="cart-item-name">
          <a href={detailsLink} className="product-name-link">
            {name}
          </a>
        </h3>
        <div className="cart-item-unit">
          <span>{formatPrice(unitPrice)} each</span>
          {hasDiscount && <span className="price-old">{formatPrice(price)}</span>}
        </div>
        {quantity === stock && <p className="cart-item-note">Maximum available quantity</p>}
      </div>

      <div className="cart-item-controls">
        <QuantitySelector
          value={quantity}
          onChange={(newQuantity) => onUpdateQuantity(id, newQuantity)}
          min={1}
          max={stock}
        />
        <button
          type="button"
          className="cart-remove"
          onClick={() => onRemove(id)}
          aria-label={`Remove ${name} from cart`}
        >
          Remove
        </button>
      </div>

      <div className="cart-item-subtotal">
        <span className="cart-item-subtotal-label">Subtotal</span>
        <strong>{formatPrice(lineTotal)}</strong>
      </div>
    </li>
  )
}

export default CartItem