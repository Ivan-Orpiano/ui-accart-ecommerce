import { useSelector } from 'react-redux'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { selectUser } from '../../store/slices/authSlice.js'
import { signIn } from '../../api/session.js'
import AuthCard from './AuthCard.jsx'
import AuthForm from './AuthForm.jsx'

function returnPath(value) {
  const fallback = '/account'
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  ) {
    return fallback
  }
  if (!URL.canParse(value, location.origin)) return fallback
  const url = new URL(value, location.origin)
  if (url.origin !== location.origin || url.pathname.startsWith('//') || url.pathname === '/login')
    return fallback
  return url.pathname + url.search + url.hash
}

export default function LoginPage() {
  const user = useSelector(selectUser)
  const { state, search } = useLocation()
  const destination = returnPath(state?.returnTo ?? new URLSearchParams(search).get('returnTo'))

  if (user) return <Navigate to={destination} replace />

  function login({ email, password }) {
    return signIn(email, password)
  }

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to your AcCart account.">
      {state?.passwordUpdated && (
        <p className="auth-confirm" role="status">
          Password updated. Sign in with your new password.
        </p>
      )}
      <AuthForm
        fields={['email', 'password']}
        submitLabel="Sign in"
        pendingLabel="Signing in…"
        onSubmit={login}
      >
        <Link to="/forgot-password" className="forgot-password">
          Forgot password?
        </Link>
      </AuthForm>
      <div className="auth-footer">
        <p>
          New to AcCart? <Link to="/register">Create an account</Link>
        </p>
        <Link to="/resend-verification">Resend verification email</Link>
      </div>
    </AuthCard>
  )
}
