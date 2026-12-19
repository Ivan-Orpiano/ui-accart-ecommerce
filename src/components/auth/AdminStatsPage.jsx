import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadAdminStats } from '../../api/session.js'
import { describeAuthError } from '../../utils/authValidation.js'
import AuthCard from './AuthCard.jsx'
import AuthNotice from './AuthNotice.jsx'

export default function AdminStatsPage() {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    loadAdminStats()
      .then(({ users }) => {
        if (active) setResult({ users })
      })
      .catch((error) => {
        if (active) setResult({ error: describeAuthError(error), forbidden: error.status === 403 })
      })
    return () => {
      active = false
    }
  }, [attempt])

  function retry() {
    setResult(null)
    setAttempt(attempt + 1)
  }

  return (
    <AuthCard icon="stats" title={result?.forbidden ? 'Access denied' : 'Admin statistics'}>
      {!result && (
        <p role="status" className="auth-subtitle">
          Loading statistics…
        </p>
      )}
      {result?.error && (
        <AuthNotice error={result.error} onRetry={result.forbidden ? undefined : retry} />
      )}
      {result?.users != null && (
        <p className="auth-subtitle" role="status">
          Total users <strong className="user-count">{result.users}</strong>
        </p>
      )}
      <p className="auth-footer">
        <Link to="/account">Back to account</Link>
      </p>
    </AuthCard>
  )
}
