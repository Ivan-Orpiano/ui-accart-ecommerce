import { useSelector } from 'react-redux'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { selectSession } from '../../store/slices/authSlice.js'
import AuthCard from './AuthCard.jsx'

export default function RequireRole({ children, role = 'USER' }) {
  const { user, status } = useSelector(selectSession)
  const { pathname, search, hash } = useLocation()

  if (status === 'loading' || status === 'signingOut') {
    return (
      <main className="auth-page">
        <p role="status">{status === 'loading' ? 'Checking your session…' : 'Signing out…'}</p>
      </main>
    )
  }
  if (status === 'restoreFailed') {
    return (
      <AuthCard title="Session unavailable" subtitle="Try reconnecting above or sign in again.">
        <Link
          className="btn btn-accart w-100"
          to="/login"
          state={{ returnTo: pathname + search + hash }}
        >
          Sign in
        </Link>
      </AuthCard>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ returnTo: pathname + search + hash }} />
  if (!user.roles.includes(role)) {
    return (
      <AuthCard title="Access denied" subtitle="You don’t have permission to view this page.">
        <Link to={user.roles.includes('USER') ? '/account' : '/'} className="btn btn-accart w-100">
          {user.roles.includes('USER') ? 'Back to account' : 'Back to shop'}
        </Link>
      </AuthCard>
    )
  }
  return children
}
