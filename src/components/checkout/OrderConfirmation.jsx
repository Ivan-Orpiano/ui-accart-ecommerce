import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { formatPrice, formatDateTime } from '../../utils/helpers.js'
import { selectCompletedOrder } from '../../store/slices/ordersSlice.js'

// Reads the receipt from the orders slice, so App.jsx no longer passes it down.
function OrderConfirmation() {
  const order = useSelector(selectCompletedOrder)
  // Browser tab title. Hooks must run before any early return, so this comes first.
  useEffect(() => {
    document.title = order ? 'Order Confirmed | AcCart' : 'Order | AcCart'
    return () => {
      document.title = 'AcCart'
    }
  }, [order])

  // Nothing to show (for example the page was refreshed or opened directly)
  if (!order) {
    return (
      <section className="confirm-page">
        <div className="container">
          <div className="empty-state">
            <p className="mb-1 fw-semibold">No recent order found</p>
            <p className="mb-3 small">
              Order details are only kept until you leave or refresh this page.
            </p>
            <Link to="/" className="btn btn-accart">
              Continue shopping
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const { orderNumber, placedAt, customer, items, itemCount, total } = order

  // "Juan Dela Cruz" -> split(' ') -> ["Juan", "Dela", "Cruz"] -> first one
  const firstName = customer.fullName.split(' ')[0]

  return (
    <section className="confirm-page">
      <div className="container">
        <div className="confirm-card">
          <div className="confirm-icon" aria-hidden="true">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>

          <h1 className="confirm-title">Thank you, {firstName}!</h1>
          <p className="confirm-subtitle">
            Your order has been placed. A confirmation would be sent to{' '}
            <strong>{customer.email}</strong>, but AcCart is a prototype, so no email is sent.
          </p>

          <dl className="confirm-meta">
            <div>
              <dt>Order number</dt>
              <dd>{orderNumber}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{formatDateTime(placedAt)}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          <div className="row g-4">
            <div className="col-md-6">
              <h2 className="confirm-section-title">Delivery address</h2>
              <address className="confirm-address">
                {customer.fullName}
                <br />
                {customer.address}
                <br />
                {customer.city}, {customer.state} {customer.postalCode}
                <br />
                {customer.country}
              </address>

              <h2 className="confirm-section-title">Contact</h2>
              <p className="confirm-address">
                {customer.email}
                <br />
                {customer.phone}
              </p>

              {customer.notes && (
                <>
                  <h2 className="confirm-section-title">Delivery notes</h2>
                  <p className="confirm-address">{customer.notes}</p>
                </>
              )}
            </div>

            <div className="col-md-6">
              <h2 className="confirm-section-title">
                Order summary ({itemCount} {itemCount === 1 ? 'item' : 'items'})
              </h2>

              <ul className="summary-lines">
                {items.map((item) => (
                  <li key={item.productId} className="summary-line">
                    <span className="summary-line-name">
                      {item.name} <span className="summary-line-qty">× {item.quantity}</span>
                    </span>
                    <span className="summary-line-total">{formatPrice(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>

              <div className="cart-summary-row cart-summary-total">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              <p className="confirm-note">Estimated delivery: 3 to 5 business days.</p>
              <p className="confirm-note">Payment: not charged (prototype).</p>
            </div>
          </div>

          <div className="confirm-actions">
            <Link to="/" className="btn btn-accart">
              Continue shopping
            </Link>
            <Link to="/" className="btn confirm-secondary">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default OrderConfirmation