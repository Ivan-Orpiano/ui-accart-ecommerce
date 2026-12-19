import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { auth, initialEmailToken, resetPassword } from '../../api/session.js'
import AuthCard from './AuthCard.jsx'
import AuthForm from './AuthForm.jsx'

export default function EmailLinkPage({ verification = false }) {
  const navigate = useNavigate()
  const [token, setToken] = useState(() =>
    initialEmailToken(verification ? '/verify-email' : '/reset-password')
  )
  const [verified, setVerified] = useState(false)
  const requestLink = verification ? (
    <Link to="/resend-verification">Request a new verification link</Link>
  ) : (
    <Link to="/forgot-password">Request a new reset link</Link>
  )

  async function verify({ password }) {
    await auth.verifyEmail(token, password)
    setToken(null)
    setVerified(true)
  }

  async function reset({ newPassword }) {
    await resetPassword(token, newPassword)
    setToken(null)
    navigate('/login', { replace: true, state: { passwordUpdated: true } })
  }

  if (verified) {
    return (
      <AuthCard icon="success" title="Email verified">
        <p role="status" className="auth-subtitle">
          Your account is ready. Sign in to continue.
        </p>
        <Link className="btn btn-accart w-100" to="/login">
          Sign in
        </Link>
      </AuthCard>
    )
  }

  if (!token) {
    return (
      <AuthCard icon="mail" title="Link unavailable">
        <p className="auth-subtitle" role="alert">
          Open the latest link in your email or request a new one.
        </p>
        <p className="auth-footer">{requestLink}</p>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title={verification ? 'Verify your email' : 'Reset password'}
      subtitle={
        verification
          ? 'Enter the original password you used to create your AcCart account.'
          : 'Choose a new password. This also verifies a pending account and signs out all devices.'
      }
    >
      {verification ? (
        <AuthForm
          fields={['password']}
          labels={{ password: 'Original signup password' }}
          submitLabel="Verify email"
          pendingLabel="Verifying…"
          onSubmit={verify}
        />
      ) : (
        <AuthForm
          fields={['newPassword', 'confirmPassword']}
          submitLabel="Reset password"
          pendingLabel="Resetting password…"
          onSubmit={reset}
        />
      )}
      <p className="auth-footer">{requestLink}</p>
    </AuthCard>
  )
}
