// A small notification at the bottom of the screen.
// It has no logic of its own: App decides WHAT to say and WHEN to hide it.
// The outer region always exists so screen readers announce new messages.
function Toast({ message, onClose }) {
  return (
    <div className="toast-region" role="status">
      {message && (
        <div className="accart-toast">
          <span className="toast-message">{message}</span>
          <a href="#/cart" className="toast-link">
            View cart
          </a>
          <button
            type="button"
            className="toast-close"
            onClick={onClose}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}
    </div>
  )
}

export default Toast