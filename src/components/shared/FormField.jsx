// One reusable form row: label + input (or textarea) + error message.
import { useState } from 'react'

// Only password visibility is local. The parent owns the value and the error.
function FormField({
  name,
  label,
  value,
  error,
  onChange,
  onBlur,
  type = 'text',
  required = false,
  autoComplete,
  maxLength,
  placeholder,
  hint,
  multiline = false,
  rows = 3,
}) {
  const [visible, setVisible] = useState(false)
  const inputId = `field-${name}` // also used by CheckoutPage to focus the first invalid field
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`

  // Props shared by <input> and <textarea>
  const sharedProps = {
    id: inputId,
    name,
    value,
    onChange,
    onBlur,
    autoComplete,
    maxLength,
    placeholder,
    className: `form-control checkout-input ${error ? 'has-error' : ''}`,
    'aria-required': required,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': error ? errorId : hint ? hintId : undefined,
  }

  return (
    <div className="checkout-field">
      <label htmlFor={inputId} className="checkout-label">
        {label}
        {required ? (
          <span className="required-mark" aria-hidden="true">
            {' '}
            *
          </span>
        ) : (
          <span className="optional-mark"> (optional)</span>
        )}
      </label>

      {multiline ? (
        <textarea rows={rows} {...sharedProps} />
      ) : type === 'password' ? (
        <div className="password-field">
          <input type={visible ? 'text' : 'password'} {...sharedProps} />
          <button
            type="button"
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            aria-controls={inputId}
            onClick={() => setVisible(!visible)}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="m3 3 18 18" />}
            </svg>
          </button>
        </div>
      ) : (
        <input type={type} {...sharedProps} />
      )}

      {hint && !error && (
        <small className="field-hint" id={hintId}>
          {hint}
        </small>
      )}
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

export default FormField
