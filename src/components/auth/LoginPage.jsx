import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import FormField from '../shared/FormField.jsx'
import { validateField, loginForm } from '../../utils/validation.js'
import {
  userSignedIn,
  rememberedEmailChanged,
  selectRememberedEmail,
} from '../../store/slices/authSlice.js'

function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const savedRememberedEmail = useSelector(selectRememberedEmail)

  // ONE object holds every field's value (same pattern as CheckoutPage).
  // Prefill the email and "Remember me" box if an email was saved previously.
  const [formData, setFormData] = useState(() => ({
    ...loginForm,
    email: savedRememberedEmail || '',
    rememberMe: Boolean(savedRememberedEmail),
  }))
  const [errors, setErrors] = useState({})
  const [submitAttempted, setSubmitAttempted] = useState(false)

  // Derived value: how many fields currently show an error
  const errorCount = Object.values(errors).filter(Boolean).length

  // Browser tab title (restored when we leave this page)
  useEffect(() => {
    document.title = 'Sign In | AcCart'
    return () => {
      document.title = 'AcCart'
    }
  }, [])

  // One handler for EVERY input. event.target.name says which field changed.
  const handleChange = (event) => {
    const target = event.target
    const value = target.type === 'checkbox' ? target.checked : target.value

    setFormData({ ...formData, [target.name]: value })

    // If this field already shows an error, re-check it as the user types,
    // so the message disappears as soon as the problem is fixed.
    if (errors[target.name]) {
      setErrors({ ...errors, [target.name]: validateField(target.name, value, formData) })
    }
  }

  // When the user leaves a field, check just that field
  const handleBlur = (event) => {
    const { name, value } = event.target
    setErrors({ ...errors, [name]: validateField(name, value, formData) })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitAttempted(true)

    // Check the two fields in page order
    const newErrors = {}
    for (const name of ['email', 'password']) {
      const message = validateField(name, formData[name], formData)
      if (message) newErrors[name] = message
    }
    setErrors(newErrors)

    const firstInvalidField = Object.keys(newErrors)[0]
    if (firstInvalidField) {
      document.getElementById(`field-${firstInvalidField}`)?.focus()
      return
    }

    // Everything is valid. Record the signed-in user and remember-me preference.
    if (formData.rememberMe) {
      dispatch(rememberedEmailChanged(formData.email))
    } else {
      dispatch(rememberedEmailChanged(''))
    }

    dispatch(
      userSignedIn({
        email: formData.email,
        fullName: formData.email.split('@')[0] || 'User',
      })
    )

    navigate('/')
  }

  return (
    <section className="section auth-page">
      <div className="container">
        <div className="auth-card">
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to your AcCart account</p>

          {/* noValidate turns off the browser's own pop-up messages, so ours show instead */}
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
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
              name="password"
              label="Password"
              type="password"
              value={formData.password}
              error={errors.password}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              autoComplete="current-password"
              placeholder="••••••••"
            />

            <div className="auth-options-row">
              <div className="auth-checkbox">
                <input
                  type="checkbox"
                  id="rememberMe"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                />
                <label htmlFor="rememberMe">Remember me</label>
              </div>
              <Link to="/forgot-password" className="forgot-password">
                Forgot password?
              </Link>
            </div>

            {submitAttempted && errorCount > 0 && (
              <div className="checkout-alert" role="alert">
                Please fix the {errorCount} highlighted {errorCount === 1 ? 'field' : 'fields'} below.
              </div>
            )}

            <button type="submit" className="btn btn-accart w-100 auth-submit">
              Sign In
            </button>
          </form>

          <p className="auth-footer">
            Don&apos;t have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default LoginPage