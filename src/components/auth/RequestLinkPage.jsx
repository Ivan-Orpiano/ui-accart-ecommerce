import { useState } from 'react'
import { Link } from 'react-router-dom'
import { auth } from '../../api/session.js'
import AuthCard from './AuthCard.jsx'
import AuthForm from './AuthForm.jsx'

export default function RequestLinkPage({ verification = false }) {
  const [cooldown, setCooldown] = useState(0)
  const link = verification ? 'verification' : 'password reset'

  async function requestLink({ email }) {
    if (verification) await auth.resendVerification(email)
    else await auth.forgotPassword(email)
    setCooldown(Date.now() + 60000)
  }

  return (
    <AuthCard
      icon="mail"
      title={verification ? 'Resend verification' : 'Forgot password?'}
      subtitle={'Enter your email address to request a ' + link + ' link.'}
    >
      <AuthForm
        fields={['email']}
        submitLabel={verification ? 'Resend verification email' : 'Send reset link'}
        pendingLabel="Requesting link…"
        onSubmit={requestLink}
        cooldown={cooldown}
      >
        {cooldown > 0 && (
          <p className="auth-confirm" role="status">
            If this address is eligible, check your inbox for a {link} link. Use the latest email
            within {verification ? '24 hours' : '30 minutes'}.
          </p>
        )}
      </AuthForm>
      <p className="auth-footer">
        <Link to="/login">Back to sign in</Link>
      </p>
    </AuthCard>
  )
}
