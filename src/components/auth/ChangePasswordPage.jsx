import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { changePassword } from '../../api/session.js'
import { selectUser } from '../../store/slices/authSlice.js'
import AuthCard from './AuthCard.jsx'
import AuthForm from './AuthForm.jsx'

export default function ChangePasswordPage() {
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  async function change({ currentPassword, newPassword }) {
    await changePassword(currentPassword, newPassword)
    navigate('/login', { replace: true, state: { passwordUpdated: true } })
  }

  return (
    <AuthCard
      title="Change password"
      subtitle={
        <>
          Changing the password for <strong>{user.email}</strong> signs you out of all sessions.
        </>
      }
    >
      <AuthForm
        key={user.email}
        fields={['currentPassword', 'newPassword', 'confirmPassword']}
        submitLabel="Change password"
        pendingLabel="Changing password…"
        onSubmit={change}
      />
      <p className="auth-footer">
        <Link to="/account">Back to account</Link>
      </p>
    </AuthCard>
  )
}
