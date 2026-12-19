import { useSelector } from 'react-redux'
import { restoreSession, signOut } from '../../api/session.js'
import { selectSession } from '../../store/slices/authSlice.js'
import AuthNotice from './AuthNotice.jsx'

export default function SessionNotice() {
  const { status, error } = useSelector(selectSession)
  if (!error) return null
  const logout = status === 'logoutFailed'
  return (
    <div className="container session-notice">
      <AuthNotice
        error={error}
        onRetry={logout ? signOut : restoreSession}
        retryLabel={logout ? 'Retry sign out' : 'Retry connection'}
      >
        <strong>
          {logout
            ? 'Signed out here. We could not confirm sign-out on the server.'
            : 'We could not check your session.'}
        </strong>
      </AuthNotice>
    </div>
  )
}
