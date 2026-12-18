import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import FormField from '../shared/FormField.jsx'
import { validateField } from '../../utils/validation.js'
import { selectRememberedEmail } from '../../store/slices/authSlice.js'

function ForgotPasswordPage() {
  const savedRememberedEmail = useSelector(selectRememberedEmail)
  const navigate = useNavigate()
  // Flow: identify -> options -> reset-password | change-email -> done
  const [step, setStep] = useState('identify')
  const [formData, setFormData] = useState({
    email: savedRememberedEmail || '',
    newPassword: '',
    confirmNewPassword: '',
    newEmail: '',
    confirmNewEmail: '',
    option: 'reset', // 'reset' or 'change-email'
  })
  const [errors, setErrors] = useState({})
  const [submitAttempted, setSubmitAttempted] = useState(false)

  const errorCount = Object.values(errors).filter(Boolean).length

  useEffect(() => {
    document.title = 'Forgot Password | AcCart'
    return () => {
      document.title = 'AcCart'
    }
  }, [])

  const handleChange = (event) => {
    const target = event.target
    const value = target.type === 'checkbox' ? target.checked : target.value

    setFormData({ ...formData, [target.name]: value })

    if (errors[target.name]) {
      setErrors({ ...errors, [target.name]: validateField(target.name, value, formData) })
    }
  }

  const handleBlur = (event) => {
    const { name, value } = event.target
    setErrors({ ...errors, [name]: validateField(name, value, formData) })
  }

  // Cross-field validation for confirmNewEmail (not in validation.js)
  const validateLocal = (name, value) => {
    if (name === 'confirmNewEmail') {
      if (!value) return 'Please confirm your new email address.'
      if (value !== formData.newEmail) return 'Email addresses do not match.'
      return ''
    }
    return validateField(name, value, formData)
  }

  const advance = (nextStep) => {
    setStep(nextStep)
    setSubmitAttempted(false)
    setErrors({})
  }

  const goBack = () => {
    if (step === 'options') {
      advance('identify')
    } else if (step === 'reset-password' || step === 'change-email') {
      advance('options')
    } else if (step === 'done') {
      navigate('/login')
    }
  }

  const handleSubmitStep = (event) => {
    event.preventDefault()
    setSubmitAttempted(true)

    let fieldOrder = []
    if (step === 'identify') fieldOrder = ['email']
    else if (step === 'reset-password') fieldOrder = ['newPassword', 'confirmNewPassword']
    else if (step === 'change-email') fieldOrder = ['newEmail', 'confirmNewEmail']

    const newErrors = {}
    for (const name of fieldOrder) {
      const message = validateLocal(name, formData[name])
      if (message) newErrors[name] = message
    }
    setErrors(newErrors)

    const firstInvalidField = Object.keys(newErrors)[0]
    if (firstInvalidField) {
      document.getElementById(`field-${firstInvalidField}`)?.focus()
      return
    }

    // Valid - advance to next step
    if (step === 'identify') {
      advance('options')
    } else if (step === 'options') {
      if (formData.option === 'reset') {
        advance('reset-password')
      } else {
        advance('change-email')
      }
    } else if (step === 'reset-password' || step === 'change-email') {
      // In a real app this would call an API
      console.log('Forgot password submitted:', { step, formData })
      advance('done')
    }
  }

  // --- Step 1: Identify ---
  if (step === 'identify') {
    return (
      <section className="section auth-page">
        <div className="container">
          <div className="auth-card">
            <h1 className="auth-title">Forgot Password</h1>
            <p className="auth-subtitle">Enter your email and we&apos;ll help you get back into your account</p>

            <form className="auth-form" onSubmit={handleSubmitStep} noValidate>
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

              {submitAttempted && errorCount > 0 && (
                <div className="checkout-alert" role="alert">
                  Please fix the {errorCount} highlighted {errorCount === 1 ? 'field' : 'fields'} below.
                </div>
              )}

              <button type="submit" className="btn btn-accart w-100 auth-submit">
                Continue
              </button>
            </form>

            <p className="auth-footer">
              <Link to="/login">Back to Sign In</Link>
            </p>
          </div>
        </div>
      </section>
    )
  }

  // --- Step 2: Options ---
  if (step === 'options') {
    return (
      <section className="section auth-page">
        <div className="container">
          <div className="auth-card">
            <h1 className="auth-title">Choose an Option</h1>
            <p className="auth-subtitle">We&apos;ve sent a verification code to <strong>{formData.email}</strong>. What would you like to do?</p>

            <form className="auth-form" onSubmit={handleSubmitStep} noValidate>
              <div className="auth-options">
                <label className="auth-option">
                  <input
                    type="radio"
                    name="option"
                    value="reset"
                    checked={formData.option === 'reset'}
                    onChange={handleChange}
                  />
                  <div className="auth-option-content">
                    <span className="auth-option-title">Reset Password </span>
                    <span className="auth-option-desc">Create a new password for your account</span>
                  </div>
                </label>

                <label className="auth-option">
                  <input
                    type="radio"
                    name="option"
                    value="change-email"
                    checked={formData.option === 'change-email'}
                    onChange={handleChange}
                  />
                  <div className="auth-option-content">
                    <span className="auth-option-title">Change Email Request </span>
                    <span className="auth-option-desc">Request to update the email on your account</span>
                  </div>
                </label>
              </div>

              <div className="auth-actions">
                <button type="button" className="btn btn-outline-accart" onClick={goBack}>
                  Back
                </button>
                <button type="submit" className="btn btn-accart auth-submit">
                  Continue
                </button>
              </div>
            </form>

            <p className="auth-footer">
              <Link to="/login">Back to Sign In</Link>
            </p>
          </div>
        </div>
      </section>
    )
  }

  // --- Step 3a: Reset Password ---
  if (step === 'reset-password') {
    return (
      <section className="section auth-page">
        <div className="container">
          <div className="auth-card">
            <h1 className="auth-title">Reset Password</h1>
            <p className="auth-subtitle">Enter your new password below</p>

            <form className="auth-form" onSubmit={handleSubmitStep} noValidate>
              <FormField
                name="newPassword"
                label="New Password"
                type="password"
                value={formData.newPassword}
                error={errors.newPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                autoComplete="new-password"
                placeholder="••••••••"
              />

              <FormField
                name="confirmNewPassword"
                label="Confirm New Password"
                type="password"
                value={formData.confirmNewPassword}
                error={errors.confirmNewPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                autoComplete="new-password"
                placeholder="••••••••"
              />

              {submitAttempted && errorCount > 0 && (
                <div className="checkout-alert" role="alert">
                  Please fix the {errorCount} highlighted {errorCount === 1 ? 'field' : 'fields'} below.
                </div>
              )}

              <div className="auth-actions">
                <button type="button" className="btn btn-outline-accart" onClick={goBack}>
                  Back
                </button>
                <button type="submit" className="btn btn-accart w-100 auth-submit">
                  Reset Password
                </button>
              </div>
            </form>

            <p className="auth-footer">
              <Link to="/login">Back to Sign In</Link>
            </p>
          </div>
        </div>
      </section>
    )
  }

  // --- Step 3b: Change Email Request ---
  if (step === 'change-email') {
    return (
      <section className="section auth-page">
        <div className="container">
          <div className="auth-card">
            <h1 className="auth-title">Change Email Request</h1>
            <p className="auth-subtitle">Enter the new email address you&apos;d like to use</p>

            <form className="auth-form" onSubmit={handleSubmitStep} noValidate>
              <FormField
                name="newEmail"
                label="New Email Address"
                type="email"
                value={formData.newEmail}
                error={errors.newEmail}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                autoComplete="email"
                placeholder="new@example.com"
              />

              <FormField
                name="confirmNewEmail"
                label="Confirm New Email"
                type="email"
                value={formData.confirmNewEmail}
                error={errors.confirmNewEmail}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                autoComplete="email"
                placeholder="new@example.com"
              />

              {submitAttempted && errorCount > 0 && (
                <div className="checkout-alert" role="alert">
                  Please fix the {errorCount} highlighted {errorCount === 1 ? 'field' : 'fields'} below.
                </div>
              )}

              <div className="auth-actions">
                <button type="button" className="btn btn-outline-accart" onClick={goBack}>
                  Back
                </button>
                <button type="submit" className="btn btn-accart w-100 auth-submit">
                  Submit Request
                </button>
              </div>
            </form>

            <p className="auth-footer">
              <Link to="/login">Back to Sign In</Link>
            </p>
          </div>
        </div>
      </section>
    )
  }

  // --- Step 4: Done ---
  return (
    <section className="section auth-page">
      <div className="container">
        <div className="auth-card">
          <div className="auth-success">
            <svg className="auth-success-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M9 12l2 2 4-4" />
            </svg>
            <h1 className="auth-title">
              {step === 'reset-password' ? 'Password Reset' : 'Email Change Requested'}
            </h1>
            <p className="auth-subtitle">
              {step === 'reset-password'
                ? 'Your password has been updated. You can now sign in with your new password.'
                : 'We&apos;ve received your request to change the email address. You&apos;ll receive a confirmation email at the new address shortly.'}
            </p>
            <button className="btn btn-accart w-100 auth-submit" onClick={() => navigate('/login')}>
              Back to Sign In
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ForgotPasswordPage