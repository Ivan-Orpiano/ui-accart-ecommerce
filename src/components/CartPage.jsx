import { useEffect } from 'react'
import CartItem from './CartItem.jsx'
import { formatPrice } from '../utils/helpers.js'

function CartPage({ cartLines, itemCount, subtotal, onUpdateQuantity, onRemove, onClear }) {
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
      onClear()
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
            <a href="#catalog" className="btn btn-accart">
              Start shopping
            </a>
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
                    <CartItem
                      key={line.product.id}
                      line={line}
                      onUpdateQuantity={onUpdateQuantity}
                      onRemove={onRemove}
                    />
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
                    <span>Items</span>
                    <span>{itemCount}</span>
                  </div>

                  <div className="cart-summary-row cart-summary-total">
                    <span>Cart total</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>

                  {/* TEMPORARY: the checkout form is built in Phase 7 */}
                  <button type="button" className="btn btn-accart w-100 mt-3" disabled>
                    Proceed to Checkout
                  </button>
                  <p className="cart-summary-note">Checkout is built in Phase 7.</p>

                  <a href="#catalog" className="cart-continue">
                    ← Continue shopping
                  </a>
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