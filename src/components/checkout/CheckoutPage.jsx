import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector, useStore } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { createCheckout } from '../../api/checkouts.js'
import { selectUser } from '../../store/slices/authSlice.js'
import {
  checkoutSaved,
  selectCheckoutLines,
  selectCartSubtotal,
} from '../../store/slices/cartSlice.js'
import { addressFields, validateAddress } from '../../utils/validation.js'
import { roundToCents } from '../../utils/helpers.js'
import FormField from '../shared/FormField.jsx'
import CheckoutSummary from './CheckoutSummary.jsx'

// The service has no quote endpoint. Saved records always use server totals.
const shippingEstimate = 50

export default function CheckoutPage() {
  const user = useSelector(selectUser)
  return <CheckoutForm key={user.id} user={user} />
}

function CheckoutForm({ user }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const store = useStore()
  const lines = useSelector(selectCheckoutLines)
  const subtotal = useSelector(selectCartSubtotal)
  const [address, setAddress] = useState(() => ({
    ...Object.fromEntries(addressFields.map(({ name }) => [name, ''])),
    name: user.fullName,
    country: 'PH',
  }))
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const inFlight = useRef(false)
  const form = useRef(null)

  useEffect(() => {
    document.title = 'Checkout | AcCart'
    return () => {
      document.title = 'AcCart'
    }
  }, [])

  function changeField({ target: { name, value } }) {
    setAddress({ ...address, [name]: name === 'country' ? value.toUpperCase() : value })
    if (errors[name]) setErrors({ ...errors, [name]: '' })
    setNotice('')
  }

  function showErrors(fields) {
    setErrors(fields)
    const first = addressFields.find(({ name }) => fields[name])
    if (first) requestAnimationFrame(() => form.current?.elements.namedItem(first.name)?.focus())
  }

  async function submit(event) {
    event.preventDefault()
    if (inFlight.current || !lines.length) return
    setNotice('')
    const shippingAddress = Object.fromEntries(
      Object.entries(address).map(([key, value]) => [key, value.trim()])
    )
    const invalid = validateAddress(shippingAddress)
    showErrors(invalid)
    if (Object.keys(invalid).length) return

    const items = lines.map(({ product, quantity }) => ({ productId: product.id, quantity }))
    if (
      items.length > 100 ||
      items.some(({ quantity }) => !Number.isInteger(quantity) || quantity < 1 || quantity > 1000)
    ) {
      setNotice('Check your cart. Choose up to 100 items and 1–1,000 units per item.')
      return
    }
    if (!shippingAddress.line2) delete shippingAddress.line2
    const paymentMethod = new FormData(event.currentTarget).get('paymentMethod')
    inFlight.current = true
    setSaving(true)
    try {
      const saved = await createCheckout(user.id, { shippingAddress, paymentMethod, items })
      if (selectUser(store.getState())?.id !== user.id) return
      dispatch(checkoutSaved(items))
      if (form.current) navigate('/checkout/confirmation/' + saved.id, { replace: true })
    } catch (error) {
      const fields = {}
      for (const { field, message } of error.details ?? []) {
        const input = addressFields.find(({ name }) => field === 'shippingAddress.' + name)
        if (input) fields[input.name] = message
      }
      showErrors(fields)
      setNotice(error.message)
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }

  const estimate = {
    items: lines.map(({ product, quantity, unitPrice, lineTotal }) => ({
      productId: product.id,
      productName: product.name,
      quantity,
      unitPrice,
      lineTotal,
    })),
    currency: 'PHP',
    subtotal,
    shippingFee: shippingEstimate,
    total: roundToCents(subtotal + shippingEstimate),
  }

  return (
    <main className="checkout-page">
      <div className="container">
        <Link to="/cart" className="checkout-back">
          ← Back to cart
        </Link>
        <h1 className="checkout-title">Checkout</h1>
        {!lines.length && !saving ? (
          <div className="empty-state">
            <p>You have no items available for checkout.</p>
            <Link className="btn btn-accart" to="/#catalog">
              Start shopping
            </Link>
          </div>
        ) : (
          <form ref={form} className="row g-4" noValidate onSubmit={submit}>
            <div className="col-lg-7">
              <fieldset className="checkout-section" disabled={saving}>
                <legend className="checkout-legend">Delivery address</legend>
                <p className="checkout-required-note">Fields marked * are required.</p>
                <div className="row g-3">
                  {addressFields.map(({ name, optional, wide, ...field }) => (
                    <div className={wide ? 'col-12' : 'col-md-6'} key={name}>
                      <FormField
                        {...field}
                        name={name}
                        value={address[name]}
                        required={!optional}
                        onChange={changeField}
                        error={errors[name]}
                      />
                    </div>
                  ))}
                </div>
              </fieldset>
              <fieldset className="checkout-section" disabled={saving}>
                <legend className="checkout-legend">Payment preference</legend>
                <label className="d-flex gap-2 align-items-center fw-semibold">
                  <input type="radio" name="paymentMethod" value="COD" defaultChecked />
                  Cash on delivery
                </label>
                <p className="small text-secondary mt-2 mb-0">
                  Saving a checkout records your preference. No payment is collected or order
                  placed.
                </p>
              </fieldset>
            </div>
            <div className="col-lg-5">
              <aside className="cart-summary" aria-label="Checkout summary">
                <CheckoutSummary summary={estimate} estimate />
                {notice && (
                  <div role="alert" className="checkout-alert mt-3">
                    {notice}
                  </div>
                )}
                <button type="submit" disabled={saving} className="btn btn-accart w-100 mt-3">
                  {saving ? 'Saving…' : 'Confirm checkout'}
                </button>
                <p className="cart-summary-note">
                  Final prices and shipping appear after you save.
                </p>
                <div className="d-flex flex-wrap justify-content-between gap-2">
                  <Link className="cart-continue" to="/cart">
                    Edit cart
                  </Link>
                  <Link className="cart-continue" to="/account/checkouts">
                    Checkout history
                  </Link>
                </div>
              </aside>
            </div>
          </form>
        )}
      </div>
    </main>
  )
}
