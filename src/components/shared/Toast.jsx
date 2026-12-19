import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  selectToastMessage,
  toastHidden,
  TOAST_DURATION_MS,
} from '../../store/slices/uiSlice.js'

// A small notification at the bottom of the screen.
// WHAT to say comes from the ui slice; the auto-hide timer lives here, next to
// the component that renders it. Each new toast is a new { message } object in
// the store, so this timer restarts for every notification.
// The outer region always exists so screen readers announce new messages.
function Toast() {
  const dispatch = useDispatch()
  const toast = useSelector(selectToastMessage)
  const message = toast ? toast.message : null

  // Hide the notification automatically after 3.5 seconds.
  useEffect(() => {
    if (!message) return

    const timerId = setTimeout(() => dispatch(toastHidden()), TOAST_DURATION_MS)
    return () => clearTimeout(timerId)
  }, [message, dispatch])

  return (
    <div className="toast-region" role="status">
      {message && (
        <div className="accart-toast">
          <span className="toast-message">{message}</span>
          <Link to="/cart" className="toast-link">
            View cart
          </Link>
          <button
            type="button"
            className="toast-close"
            onClick={() => dispatch(toastHidden())}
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
