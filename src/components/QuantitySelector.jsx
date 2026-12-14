// A reusable "- 1 +" control.
// It keeps NO state of its own: the parent owns the number and passes it in
// as "value", and we ask the parent to change it by calling "onChange".
function QuantitySelector({ value, onChange, min = 1, max = Infinity, disabled = false }) {
  // Clamp the result so it can never leave the min..max range
  const decrease = () => onChange(Math.max(min, value - 1))
  const increase = () => onChange(Math.min(max, value + 1))

  return (
    <div className="qty-selector" role="group" aria-label="Quantity">
      <button
        type="button"
        className="qty-btn"
        onClick={decrease}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        −
      </button>

      <span className="qty-value" aria-live="polite">
        {value}
      </span>

      <button
        type="button"
        className="qty-btn"
        onClick={increase}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  )
}

export default QuantitySelector