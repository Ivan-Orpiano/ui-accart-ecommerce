import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { signOut } from '../../api/session.js'
import { selectUser } from '../../store/slices/authSlice.js'
import AuthCard from './AuthCard.jsx'

export default function AccountPage() {
  const user = useSelector(selectUser)
  const lastLogin = user.lastLoginAt && new Date(user.lastLoginAt)
  return (
    <AuthCard icon="account" title="My account">
      <dl className="account-info">
        <dt>Full name</dt>
        <dd>{user.fullName}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Email status</dt>
        <dd>{user.emailVerified ? 'Verified' : 'Unverified'}</dd>
        <dt>Roles</dt>
        <dd>{user.roles.join(', ')}</dd>
        <dt>Last login</dt>
        <dd>
          {lastLogin && Number.isFinite(lastLogin.getTime()) ? (
            <time dateTime={user.lastLoginAt}>{lastLogin.toLocaleString()}</time>
          ) : (
            'Unavailable'
          )}
        </dd>
      </dl>
      <div className="d-grid gap-2">
        <Link className="btn btn-accart" to="/account/checkouts">
          Checkout history
        </Link>
        <Link className="btn btn-outline-accart" to="/account/password">
          Change password
        </Link>
        <button className="btn btn-outline-accart" onClick={signOut}>
          Sign out
        </button>
      </div>
      {user.roles.includes('ADMIN') && (
        <p className="auth-footer">
          <Link to="/admin/stats">Admin statistics</Link>
        </p>
      )}
    </AuthCard>
  )
}
