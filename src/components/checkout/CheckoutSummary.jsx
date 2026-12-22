import products from '../../data/products.json'
import { formatPrice } from '../../utils/helpers.js'

// Both the cart estimate and saved checkouts include productId. The API omits images.
const photos = new Map(products.map(({ id, image }) => [id, image]))

export default function CheckoutSummary({ summary, estimate = false }) {
  const { items, currency, subtotal, shippingFee, total } = summary
  const money = (value) => formatPrice(value, currency)
  return (
    <>
      <h2 className="cart-summary-title">Checkout summary</h2>
      <ul className="summary-lines">
        {items.map((item) => (
          <li key={item.id ?? item.productId} className="summary-line">
            {photos.has(item.productId) && (
              <img
                className="checkout-thumb"
                width="54"
                height="54"
                src={photos.get(item.productId)}
                alt=""
              />
            )}
            <span className="summary-line-name flex-grow-1">
              <strong>{item.productName}</strong>
              <small className="d-block text-secondary">
                {money(item.unitPrice)} × {item.quantity}
              </small>
            </span>
            <span className="summary-line-total">{money(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="cart-summary-row">
        <span>Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      <div className="cart-summary-row">
        <span>Shipping</span>
        <span>{money(shippingFee)}</span>
      </div>
      <div className="cart-summary-row cart-summary-total">
        <span>{estimate ? 'Estimated total' : 'Total'}</span>
        <strong>{money(total)}</strong>
      </div>
    </>
  )
}
