import useCountdown from './useCountdown.js'

export default function AuthNotice({ error, children, onRetry, retryLabel = 'Try again' }) {
  const seconds = useCountdown(onRetry && error?.retryAt)
  if (!error) return null
  return (
    <div className="checkout-alert auth-notice" role="alert">
      {children}
      <div>{error.message}</div>
      {error.traceId && <small>Support ID {error.traceId}</small>}
      {onRetry && (
        <button
          type="button"
          className="btn btn-outline-accart"
          onClick={onRetry}
          disabled={seconds > 0}
        >
          {seconds ? 'Try again in ' + seconds + 's' : retryLabel}
        </button>
      )}
    </div>
  )
}
