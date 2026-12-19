import { useEffect, useRef, useState } from 'react'
import FormField from '../shared/FormField.jsx'
import { describeAuthError, normalizeAuthFields, validateAuth } from '../../utils/authValidation.js'
import AuthNotice from './AuthNotice.jsx'
import useCountdown from './useCountdown.js'

const inputs = {
  fullName: { label: 'Full name', autoComplete: 'name', placeholder: 'First and last name' },
  email: {
    label: 'Email address',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'you@example.com',
  },
  phone: {
    label: 'Phone number',
    type: 'tel',
    autoComplete: 'tel',
    required: false,
    placeholder: '+639171234567',
  },
  password: { label: 'Password', type: 'password', autoComplete: 'current-password' },
  currentPassword: {
    label: 'Current password',
    type: 'password',
    autoComplete: 'current-password',
  },
  newPassword: {
    label: 'New password',
    type: 'password',
    autoComplete: 'new-password',
    hint: 'Use at least 8 characters.',
  },
  confirmPassword: { label: 'Confirm password', type: 'password', autoComplete: 'new-password' },
}

export default function AuthForm({
  fields,
  labels,
  submitLabel,
  pendingLabel,
  onSubmit,
  cooldown,
  children,
}) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((name) => [name, ''])))
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const form = useRef(null)
  const focusInvalid = useRef(false)
  const seconds = useCountdown(error?.retryAt || cooldown)

  useEffect(() => {
    if (error && focusInvalid.current) {
      const invalid = form.current.querySelector('[aria-invalid="true"]')
      if (invalid) invalid.focus()
      else form.current.querySelector('[role="alert"]')?.scrollIntoView({ block: 'nearest' })
    }
    focusInvalid.current = false
  }, [error])

  function handleChange(event) {
    const { name, value } = event.target
    setValues({ ...values, [name]: value })
    if (error?.fields[name]) {
      const remaining = { ...error.fields }
      delete remaining[name]
      setError(Object.keys(remaining).length ? { ...error, fields: remaining } : null)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy || seconds) return
    const data = normalizeAuthFields(values)
    const invalid = validateAuth(data)
    if (Object.keys(invalid).length) {
      focusInvalid.current = true
      setError({ message: 'Check the highlighted fields and try again.', fields: invalid })
      return
    }
    setError(null)
    setBusy(true)
    try {
      await onSubmit(data)
    } catch (failure) {
      focusInvalid.current = true
      setError(describeAuthError(failure, fields))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form ref={form} className="auth-form" onSubmit={handleSubmit} noValidate aria-busy={busy}>
      <AuthNotice error={error} />
      <fieldset disabled={busy}>
        {fields.map((name) => (
          <FormField
            key={name}
            name={name}
            required
            {...inputs[name]}
            label={labels?.[name] || inputs[name].label}
            value={values[name]}
            onChange={handleChange}
            error={error?.fields[name]}
          />
        ))}
        {children}
        <button
          type="submit"
          className="btn btn-accart auth-submit w-100"
          disabled={busy || seconds > 0}
        >
          {busy ? pendingLabel : seconds ? 'Try again in ' + seconds + 's' : submitLabel}
        </button>
      </fieldset>
    </form>
  )
}
