// One reusable form row: label + input (or textarea) + error message.
// It keeps NO state. The parent owns the value and the error.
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
  placeholder,
  multiline = false,
  rows = 3,
}) {
  const inputId = `field-${name}` // also used by CheckoutPage to focus the first invalid field
  const errorId = `${inputId}-error`

  // Props shared by <input> and <textarea>
  const sharedProps = {
    id: inputId,
    name,
    value,
    onChange,
    onBlur,
    autoComplete,
    placeholder,
    className: `form-control checkout-input ${error ? 'has-error' : ''}`,
    'aria-required': required,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': error ? errorId : undefined, // links the field to its message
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
      ) : (
        <input type={type} {...sharedProps} />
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