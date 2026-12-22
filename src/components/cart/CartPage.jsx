import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import CartItem from './CartItem.jsx'
import { formatPrice } from '../../utils/helpers.js'
import {
  selectCartLines,
  selectCheckoutLines,
  selectCartItemCount,
  selectCartSubtotal,
  cartCleared,
} from '../../store/slices/cartSlice.js'

// The cart page subscribes to the store directly: no cart props from App.jsx.
function CartPage() {
  const dispatch = useDispatch()

  const cartLines = useSelector(selectCartLines)
  const available = useSelector(selectCheckoutLines)
  const itemCount = useSelector(selectCartItemCount)
  const subtotal = useSelector(selectCartSubtotal)

  // Browser tab title (restored when we leave this page)
  useEffect(() => {
    document.title = 'Your Cart | AcCart'
    return () => {
      document.title = 'AcCart'
    }
  }, [])

  const isEmpty = cartLines.length === 0
  const itemWord = itemCount === 1 ? 'item' : 'items'

  // window.confirm shows the browser's built-in OK / Cancel box
  const handleClear = () => {
    if (window.confirm('Remove all items from your cart?')) {
      dispatch(cartCleared())
    }
  }

  return (
    <section className="cart-page">
      <div className="container">
        <h1 className="cart-title">Your Cart</h1>

        {isEmpty ? (
          <div className="empty-state">
            <p className="mb-1 fw-semibold">Your cart is empty</p>
            <p className="mb-3 small">Looks like you have not added anything yet.</p>
            <Link to="/" className="btn btn-accart">
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <p className="cart-count">
              {itemCount} {itemWord} in your cart
            </p>

            <div className="row g-4">
              <div className="col-lg-8">
                <ul className="list-unstyled cart-list">
                  {cartLines.map((line) => (
                    <CartItem key={line.product.id} line={line} />
                  ))}
                </ul>

                <button type="button" className="cart-clear" onClick={handleClear}>
                  Clear cart
                </button>
              </div>

              <div className="col-lg-4">
                <aside className="cart-summary" aria-label="Order summary">
                  <h2 className="cart-summary-title">Order Summary</h2>

                  <div className="cart-summary-row">
                    <span>Available items</span>
                    <span>{available.reduce((sum, item) => sum + item.quantity, 0)}</span>
                  </div>

                  <div className="cart-summary-row cart-summary-total">
                    <span>Subtotal</span>
                    <strong>{formatPrice(subtotal, 'PHP')}</strong>
                  </div>

                  {available.length < cartLines.length && (
                    <p className="cart-summary-note">Unavailable items stay in your cart and are excluded from the subtotal.</p>
                  )}
                  {available.length > 0 && <Link to="/checkout" className="btn btn-accart w-100 mt-3">
                    Proceed to Checkout
                  </Link>}

                  <Link to="/#catalog" className="cart-continue">
                    ← Continue shopping
                  </Link>
                </aside>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default CartPage
