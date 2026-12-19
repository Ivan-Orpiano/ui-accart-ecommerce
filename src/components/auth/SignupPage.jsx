import { useState } from 'react'
import { Link } from 'react-router-dom'
import { auth } from '../../api/session.js'
import AuthCard from './AuthCard.jsx'
import AuthForm from './AuthForm.jsx'

export default function SignupPage() {
  const [submitted, setSubmitted] = useState(false)

  async function register({ fullName, email, phone, newPassword }) {
    await auth.register({ fullName, email, phone, password: newPassword })
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <AuthCard icon="mail" title="Check your email">
        <p className="auth-subtitle" role="status">
          If this address is eligible, check your inbox for a verification link. Use the latest link
          within 24 hours and enter your signup password.
        </p>
        <Link to="/login" className="btn btn-accart w-100">
          Sign in
        </Link>
        <p className="auth-footer">
          <Link to="/resend-verification">Resend verification email</Link>
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Create account" icon="account" subtitle="Join AcCart to start shopping.">
      <AuthForm
        fields={['fullName', 'email', 'phone', 'newPassword', 'confirmPassword']}
        labels={{ newPassword: 'Password' }}
        submitLabel="Create account"
        pendingLabel="Creating account…"
        onSubmit={register}
      />
      <p className="auth-footer">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthCard>
  )
}
