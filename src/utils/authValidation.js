import { AuthError } from '../api/auth-client.ts'

export function normalizeAuthFields(values) {
  const result = { ...values }
  if ('email' in values) result.email = values.email.trim().toLowerCase()
  if ('fullName' in values) result.fullName = values.fullName.trim()
  if ('phone' in values) result.phone = values.phone.trim()
  return result
}

function passwordError(value, isNew) {
  if (!value.trim()) return 'Enter a password.'
  if (value.includes('\0')) return 'Remove the null character from your password.'
  if (new TextEncoder().encode(value).length > 72)
    return 'Use at most 72 UTF-8 bytes. Some characters count as several bytes.'
  if (isNew && [...value].length < 8) return 'Use at least 8 characters.'
}

export function validateAuth(values) {
  const errors = {}
  const { fullName, email, phone, currentPassword, newPassword, confirmPassword } = values
  if (fullName !== undefined && (!fullName || fullName.length > 160)) {
    errors.fullName = 'Enter your full name using up to 160 characters.'
  }
  if (email !== undefined && (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    errors.email = 'Enter a valid email address of up to 255 characters.'
  }
  if (phone && !/^\+[1-9][0-9]{1,14}$/.test(phone)) {
    errors.phone = 'Include the country code and omit spaces, for example +639171234567.'
  }
  for (const field of ['password', 'currentPassword', 'newPassword']) {
    if (!(field in values)) continue
    const message = passwordError(values[field], field === 'newPassword')
    if (message) errors[field] = message
  }
  if (newPassword && currentPassword === newPassword) {
    errors.newPassword = 'Choose a password different from your current one.'
  }
  if (confirmPassword !== undefined && (!confirmPassword || confirmPassword !== newPassword)) {
    errors.confirmPassword = 'Enter the same password again.'
  }
  return errors
}

export function describeAuthError(error, fields = []) {
  const info = { fields: {}, message: 'Something went wrong. Please try again.' }
  if (!(error instanceof AuthError)) {
    if (error instanceof TypeError) {
      info.message = navigator.onLine
        ? 'Could not reach the account service. Check your connection and try again.'
        : 'You are offline. Reconnect and try again.'
    } else if (error instanceof SyntaxError) {
      info.message = 'The service returned an unexpected response. Please try again.'
    }
    return info
  }

  const { status, problem } = error
  info.traceId = problem?.traceId
  if (status === 429) {
    info.message = 'Too many attempts. Please wait before trying again.'
    info.retryAt = Date.now() + (error.retryAfter ?? 60) * 1000
  } else if (status === 403) {
    info.message = 'You don’t have permission to perform this action.'
  } else if (status === 401) {
    info.message =
      problem?.error === 'INVALID_CREDENTIALS'
        ? 'Invalid email or password.'
        : 'Your session changed. Please try again.'
  } else if (!problem?.error) {
    info.message = 'The gateway returned an unexpected response. Please try again.'
  } else if (status >= 500) {
    info.message = 'The account service is temporarily unavailable. Please try again later.'
  } else if (problem.error === 'INVALID_TOKEN') {
    info.message = fields.includes('password')
      ? 'Check your original signup password or request a new verification link.'
      : 'This link is invalid or has expired. Request a new link.'
    if (fields.includes('password')) info.fields.password = info.message
  } else if (problem.error === 'VALIDATION_FAILED') {
    for (const { field, message } of problem.details ?? []) {
      const name = field === 'password' && fields.includes('newPassword') ? 'newPassword' : field
      if (fields.includes(name)) info.fields[name] = message
    }
    info.message = 'Check the highlighted fields and try again.'
  } else if (problem.error === 'WEAK_PASSWORD') {
    info.fields.newPassword = 'Choose a less common password unrelated to your email.'
  } else if (problem.error === 'PASSWORD_UNCHANGED') {
    info.fields.newPassword = 'Choose a different password.'
  } else if (problem.error === 'INVALID_CURRENT_PASSWORD') {
    info.fields.currentPassword = 'Incorrect current password.'
  }
  if (Object.keys(info.fields).length) info.message = 'Check the highlighted fields and try again.'
  return info
}
