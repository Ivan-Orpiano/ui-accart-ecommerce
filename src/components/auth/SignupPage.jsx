import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import FormField from '../shared/FormField.jsx'
import { validateField, signupForm } from '../../utils/validation.js'
import { userSignedIn } from '../../store/slices/authSlice.js'

function SignupPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  // ONE object holds every field's value (same pattern as CheckoutPage)
  const [formData, setFormData] = useState(signupForm)
  const [errors, setErrors] = useState({})
  const [submitAttempted, setSubmitAttempted] = useState(false)

  // Derived value: how many fields currently show an error
  const errorCount = Object.values(errors).filter(Boolean).length

  // Browser tab title (restored when we leave this page)
  useEffect(() => {
    document.title = 'Create Account | AcCart'
    return () => {
      document.title = 'AcCart'
    }
  }, [])

  // Phone is OPTIONAL on signup (the shared validator requires it for checkout).
  // So an empty phone is fine here - only check its format when something is typed.
  const signupPhoneError = (value, currentData) => {
    if (!value.trim()) return ''
    return validateField('phone', value, currentData)
  }

  // One handler for EVERY input. event.target.name says which field changed.
  const handleChange = (event) => {
    const target = event.target
    const value = target.type === 'checkbox' ? target.checked : target.value

    setFormData({ ...formData, [target.name]: value })

    // If this field already shows an error, re-check it as the user types,
    // so the message disappears as soon as the problem is fixed.
    if (errors[target.name]) {
      const message =
        target.name === 'phone'
          ? signupPhoneError(value, formData)
          : validateField(target.name, value, formData)
      setErrors({ ...errors, [target.name]: message })
    }
  }

  // When the user leaves a field, check just that field
  const handleBlur = (event) => {
    const { name, value } = event.target
    const message =
      name === 'phone'
        ? signupPhoneError(value, formData)
        : validateField(name, value, formData)
    setErrors({ ...errors, [name]: message })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitAttempted(true)

    // Check the fields in page order (phone only matters if it was filled in)
    const newErrors = {}
    for (const name of ['fullName', 'email', 'password', 'confirmPassword', 'phone', 'terms']) {
      const message =
        name === 'phone'
          ? signupPhoneError(formData.phone, formData)
          : validateField(name, formData[name], formData)
      if (message) newErrors[name] = message
    }
    setErrors(newErrors)

    const firstInvalidField = Object.keys(newErrors)[0]
    if (firstInvalidField) {
      document.getElementById(`field-${firstInvalidField}`)?.focus()
      return
    }

    // Everything is valid. Record the signed-in user and head to login.
    dispatch(
      userSignedIn({
        email: formData.email,
        fullName: formData.fullName,
      })
    )
    navigate('/login')
  }

  return (
    <section className="section auth-page">
      <div className="container">
        <div className="auth-card">
          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Join AcCart and start shopping</p>

          {/* noValidate turns off the browser's own pop-up messages, so ours show instead */}
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <FormField
              name="fullName"
              label="Full name"
              type="text"
              value={formData.fullName}
              error={errors.fullName}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              autoComplete="name"
              placeholder="Juan Dela Cruz"
            />

            <FormField
              name="email"
              label="Email address"
              type="email"
              value={formData.email}
              error={errors.email}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              autoComplete="email"
              placeholder="you@example.com"
            />

            <FormField
              name="phone"
              label="Phone number"
              type="tel"
              value={formData.phone}
              error={errors.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="tel"
              placeholder="+63 917 000 0000"
            />

            <FormField
              name="password"
              label="Password"
              type="password"
              value={formData.password}
              error={errors.password}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              autoComplete="new-password"
              placeholder="••••••••"
            />

            <FormField
              name="confirmPassword"
              label="Confirm password"
              type="password"
              value={formData.confirmPassword}
              error={errors.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              autoComplete="new-password"
              placeholder="••••••••"
            />

            {/* The terms checkbox is hand-built (FormField only does text inputs),
                but it follows the same id/error conventions so submit can focus it. */}
            <div className="auth-checkbox">
              <input
                type="checkbox"
                id="field-terms"
                name="terms"
                checked={formData.terms}
                onChange={handleChange}
                aria-invalid={errors.terms ? 'true' : 'false'}
                aria-describedby={errors.terms ? 'field-terms-error' : undefined}
              />
              <label htmlFor="field-terms">
                I agree to the{' '}
                <a href="#/terms" onClick={(e) => e.preventDefault()}>
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#/privacy" onClick={(e) => e.preventDefault()}>
                  Privacy Policy
                </a>
              </label>
            </div>
            {errors.terms && (
              <p className="field-error" id="field-terms-error">
                {errors.terms}
              </p>
            )}

            {submitAttempted && errorCount > 0 && (
              <div className="checkout-alert" role="alert">
                Please fix the {errorCount} highlighted {errorCount === 1 ? 'field' : 'fields'} below.
              </div>
            )}

            <button type="submit" className="btn btn-accart w-100 auth-submit">
              Create Account
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default SignupPage
