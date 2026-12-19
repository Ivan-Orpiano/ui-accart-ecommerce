import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import FormField from '../shared/FormField.jsx'
import { formatPrice } from '../../utils/helpers.js'
import { initialForm, validateField, validateForm } from '../../utils/validation.js'
import {
  selectCartLines,
  selectCartItemCount,
  selectCartSubtotal,
} from '../../store/slices/cartSlice.js'

// The order summary reads the cart from the store directly. The form data
// stays local (it is private to this page), and the finished customer object
// goes up to App.jsx through onPlaceOrder, which runs the placeOrder thunk.
function CheckoutPage({ onPlaceOrder }) {
  const cartLines = useSelector(selectCartLines)
  const itemCount = useSelector(selectCartItemCount)
  const subtotal = useSelector(selectCartSubtotal)

  // ONE object holds every field's text
  const [formData, setFormData] = useState(initialForm)

  // The current error messages, for example { email: 'Please enter ...' }
  const [errors, setErrors] = useState({})

  // Becomes true after the first "Place Order" click
  const [submitAttempted, setSubmitAttempted] = useState(false)

  // Browser tab title (restored when we leave this page)
  useEffect(() => {
    document.title = 'Checkout | AcCart'
    return () => {
      document.title = 'AcCart'
    }
  }, [])

  const isEmpty = cartLines.length === 0

  // Derived value: how many fields currently show an error
  const errorCount = Object.values(errors).filter(Boolean).length

  // One handler for EVERY input. event.target.name says which field changed.
  const handleChange = (event) => {
    const { name, value } = event.target

    // [name] is a computed key: if name is "email", this updates formData.email
    setFormData({ ...formData, [name]: value })

    // If this field already shows an error, re-check it as the user types,
    // so the message disappears as soon as the problem is fixed.
    if (errors[name]) {
      setErrors({ ...errors, [name]: validateField(name, value) })
    }
  }

  // When the user leaves a field, check just that field
  const handleBlur = (event) => {
    const { name, value } = event.target
    setErrors({ ...errors, [name]: validateField(name, value) })
  }

  const handleSubmit = (event) => {
    event.preventDefault() // stop the browser from reloading the page
    setSubmitAttempted(true)

    const newErrors = validateForm(formData)
    setErrors(newErrors)

    // Object.keys(...)[0] is the first field with a problem (top of the page first)
    const firstInvalidField = Object.keys(newErrors)[0]
    if (firstInvalidField) {
      document.getElementById(`field-${firstInvalidField}`)?.focus()
      return // stop here: do not place the order
    }

    // Everything is valid. Trim the spaces from every value, then hand over the data.
    const customer = Object.fromEntries(
      Object.entries(formData).map(([key, value]) => [key, value.trim()])
    )
    onPlaceOrder(customer)
  }

  // Builds the props every field needs, so we do not repeat them 9 times
  const fieldProps = (name) => ({
    name,
    value: formData[name],
    error: errors[name],
    onChange: handleChange,
    onBlur: handleBlur,
  })

  return (
    <section className="checkout-page">
      <div className="container">
        <Link to="/cart" className="checkout-back">
          ← Back to cart
        </Link>
        <h1 className="checkout-title">Checkout</h1>

        {isEmpty ? (
          <div className="empty-state">
            <p className="mb-1 fw-semibold">Your cart is empty</p>
            <p className="mb-3 small">Add some products before checking out.</p>
            <Link to="/" className="btn btn-accart">
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {/* Left: the form */}
            <div className="col-lg-7">
              {/* noValidate turns off the browser's own pop-up messages, so ours show instead */}
              <form id="checkout-form" noValidate onSubmit={handleSubmit}>
                {submitAttempted && errorCount > 0 && (
                  <div className="checkout-alert" role="alert">
                    Please fix the {errorCount} highlighted {errorCount === 1 ? 'field' : 'fields'} below.
                  </div>
                )}

                <p className="checkout-required-note">Fields marked * are required.</p>

                <fieldset className="checkout-section">
                  <legend className="checkout-legend">Customer information</legend>
                  <div className="row g-3">
                    <div className="col-12">
                      <FormField
                        {...fieldProps('fullName')}
                        label="Full name"
                        required
                        autoComplete="name"
                        placeholder="Juan Dela Cruz"
                      />
                    </div>
                    <div className="col-md-6">
                      <FormField
                        {...fieldProps('email')}
                        label="Email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="name@example.com"
                      />
                    </div>
                    <div className="col-md-6">
                      <FormField
                        {...fieldProps('phone')}
                        label="Phone number"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder="+63 912 345 6789"
                      />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="checkout-section">
                  <legend className="checkout-legend">Delivery address</legend>
                  <div className="row g-3">
                    <div className="col-12">
                      <FormField
                        {...fieldProps('address')}
                        label="Street address"
                        required
                        autoComplete="street-address"
                        placeholder="House number, street, barangay"
                      />
                    </div>
                    <div className="col-md-6">
                      <FormField
                        {...fieldProps('city')}
                        label="City"
                        required
                        autoComplete="address-level2"
                      />
                    </div>
                    <div className="col-md-6">
                      <FormField
                        {...fieldProps('state')}
                        label="State / Province"
                        required
                        autoComplete="address-level1"
                      />
                    </div>
                    <div className="col-md-6">
                      <FormField
                        {...fieldProps('postalCode')}
                        label="Postal code"
                        required
                        autoComplete="postal-code"
                      />
                    </div>
                    <div className="col-md-6">
                      <FormField
                        {...fieldProps('country')}
                        label="Country"
                        required
                        autoComplete="country-name"
                      />
                    </div>
                    <div className="col-12">
                      <FormField
                        {...fieldProps('notes')}
                        label="Delivery notes"
                        multiline
                        rows={3}
                        placeholder="Landmarks, preferred delivery time, gate code..."
                      />
                    </div>
                  </div>
                </fieldset>
              </form>
            </div>

            {/* Right: the order summary */}
            <div className="col-lg-5">
              <aside className="cart-summary" aria-label="Order summary">
                <h2 className="cart-summary-title">Order Summary</h2>

                <ul className="summary-lines">
                  {cartLines.map((line) => (
                    <li key={line.product.id} className="summary-line">
                      <span className="summary-line-name">
                        {line.product.name}{' '}
                        <span className="summary-line-qty">× {line.quantity}</span>
                      </span>
                      <span className="summary-line-total">{formatPrice(line.lineTotal)}</span>
                    </li>
                  ))}
                </ul>

                <div className="cart-summary-row">
                  <span>Items</span>
                  <span>{itemCount}</span>
                </div>

                <div className="cart-summary-row cart-summary-total">
                  <span>Total</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>

                {/* This button is OUTSIDE the <form>, but form="checkout-form" connects it to it */}
                <button type="submit" form="checkout-form" className="btn btn-accart w-100 mt-3">
                  Place Order
                </button>

                <p className="cart-summary-note">
                  Prototype only: no payment is taken and no card details are needed.
                </p>

                <Link to="/cart" className="cart-continue">
                  Edit cart
                </Link>
              </aside>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default CheckoutPage