import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import QuantitySelector from '../shared/QuantitySelector.jsx'
import { canCheckout, formatPrice } from '../../utils/helpers.js'
import {
  quantityUpdated,
  itemRemoved,
} from '../../store/slices/cartSlice.js'

const FALLBACK_IMAGE = '/placeholder.svg'

// One row of the cart. "line" is built by the cart slice's selectCartLines:
// { product, quantity, unitPrice, lineTotal }
function CartItem({ line }) {
  const dispatch = useDispatch()

  const { product, quantity, unitPrice, lineTotal } = line
  const { id, name, category, price, discount, image, stock } = product

  // Same image fallback pattern as ProductCard
  const [imageSrc, setImageSrc] = useState(image)

  const hasDiscount = discount > 0
  const detailsLink = `/product/${id}`

  return (
    <li className="cart-item">
      <Link to={detailsLink} className="cart-item-image-link" aria-label={`View ${name}`}>
        <img
          src={imageSrc}
          alt={name}
          className="cart-item-image"
          onError={() => setImageSrc(FALLBACK_IMAGE)}
        />
      </Link>

      <div className="cart-item-info">
        <span className="product-category">{category}</span>
        <h3 className="cart-item-name">
          <Link to={detailsLink} className="product-name-link">
            {name}
          </Link>
        </h3>
        <div className="cart-item-unit">
          <span>{formatPrice(unitPrice, product.currency)} each</span>
          {hasDiscount && <span className="price-old">{formatPrice(price)}</span>}
        </div>
        {!canCheckout(product) && <p className="cart-item-note">Unavailable for checkout</p>}
        {quantity === stock && <p className="cart-item-note">Maximum available quantity</p>}
      </div>

      <div className="cart-item-controls">
        <QuantitySelector
          value={quantity}
          onChange={(newQuantity) => dispatch(quantityUpdated({ productId: id, quantity: newQuantity }))}
          min={1}
          disabled={!canCheckout(product)}
          max={stock}
        />
        <button
          type="button"
          className="cart-remove"
          onClick={() => dispatch(itemRemoved({ productId: id }))}
          aria-label={`Remove ${name} from cart`}
        >
          Remove
        </button>
      </div>

      <div className="cart-item-subtotal">
        <span className="cart-item-subtotal-label">Subtotal</span>
        <strong>{formatPrice(lineTotal, product.currency)}</strong>
      </div>
    </li>
  )
}

export default CartItem
