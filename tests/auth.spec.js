import { test, expect } from '@playwright/test'
import { fill, submit, heading, link, passwords } from './helpers.js'

const email = 'ana@example.test'
const user = {
  fullName: 'Ana Cruz',
  email,
  roles: ['USER'],
  emailVerified: true,
  lastLoginAt: null,
}
const admin = { ...user, roles: ['USER', 'ADMIN'] }
const token = 'a-_'.repeat(14) + 'z'
const grant = { accessToken: 'test-grant', tokenType: 'Bearer', expiresIn: 900 }
const problem = (status, error, details = []) => ({
  status,
  json: { error, details, traceId: 'support-123' },
})

async function mockAuth(context, overrides = {}) {
  const calls = []
  const responses = {
    '/refresh': problem(401, 'INVALID_SESSION'),
    '/login': { json: grant },
    '/me': { json: user },
    '/logout': { status: 204 },
    ...overrides,
  }
  await context.route('https://fonts.googleapis.com/**', (route) => route.abort())
  await context.route('http://localhost:8081/api/v1/auth/**', async (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname.slice('/api/v1/auth'.length)
    const headers = request.headers()
    calls.push({
      path,
      method: request.method(),
      bearer: headers.authorization,
      type: headers['content-type'],
      body: request.postDataJSON(),
    })
    const response = responses[path]
    if (typeof response === 'function') return response(route)
    if (!response) throw new Error('Unexpected auth request ' + path)
    return route.fulfill(response)
  })
  return calls
}

test('register validates in order, keeps whitespace, omits optional phone and never logs in', async ({
  page,
  context,
}) => {
  const calls = await mockAuth(context, { '/register': { status: 202 } })
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/signup')
  await expect(page).toHaveURL(/\/register$/)
  await submit(page)
  await expect(page.locator('#field-fullName')).toBeFocused()
  await page.keyboard.type('Ana Cruz')
  await expect(page.locator('#field-fullName')).toHaveValue('Ana Cruz')
  await fill(page, { email: 'ANA@example.test', phone: '123', ...passwords('😀'.repeat(7)) })
  await submit(page)
  await expect(page.locator('#field-phone')).toBeFocused()
  await expect(page.getByText('Use at least 8 characters.')).toHaveClass(/field-error/)
  await fill(page, { phone: ' ', ...passwords('😀'.repeat(19)) })
  await submit(page)
  await expect(page.getByText(/72 UTF-8 bytes/)).toBeVisible()
  await fill(page, { ...passwords(' Horizon '), confirmPassword: 'Horizon' })
  await submit(page)
  await expect(page.locator('#field-confirmPassword')).toBeFocused()
  await page.getByRole('button', { name: 'Show password', exact: true }).click()
  await expect(page.locator('#field-newPassword')).toHaveAttribute('type', 'text')
  await fill(page, passwords(' Horizon '))
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await submit(page)
  await expect(heading(page, 'Check your email')).toBeInViewport({ ratio: 1 })
  await expect(heading(page, 'Check your email')).toBeFocused()
  expect(calls.map((c) => c.path)).toEqual(['/refresh', '/register'])
  expect(calls[1]).toMatchObject({
    body: { fullName: 'Ana Cruz', email, password: ' Horizon ' },
    type: 'application/json',
  })
  expect(Object.keys(calls[1].body).sort()).toEqual(['email', 'fullName', 'password'])
  expect(calls[1].bearer).toBeUndefined()
  await expect(link(page, 'Sign in')).toBeVisible()
  await expect(link(page, 'Resend verification email')).toBeVisible()
})

test('maps validation details and weak passwords to the registration inputs', async ({
  page,
  context,
}) => {
  let rejected = false
  await mockAuth(context, {
    '/register': (route) => {
      const response = rejected
        ? problem(400, 'WEAK_PASSWORD')
        : problem(400, 'VALIDATION_FAILED', [{ field: 'email', message: 'Malformed email' }])
      rejected = true
      return route.fulfill(response)
    },
  })
  await page.goto('/register')
  await fill(page, { fullName: 'Ana', phone: '+639171234567', email, ...passwords('abcdefgh') })
  await submit(page)
  await expect(page.locator('#field-email')).toBeFocused()
  await expect(page.getByText('Malformed email')).toBeVisible()
  await expect(page.getByRole('alert')).toContainText('support-123')
  await submit(page)
  await expect(page.locator('#field-newPassword')).toBeFocused()
  await expect(page.getByText(/less common/)).toBeVisible()
})

test('strips a verification fragment before rendering, allows a wrong password and explicit retry', async ({
  page,
  context,
}) => {
  let attempts = 0
  const calls = await mockAuth(context, {
    '/verify-email': (route) =>
      route.fulfill(++attempts === 1 ? problem(400, 'INVALID_TOKEN') : { status: 204 }),
  })
  await page.goto('/verify-email?from=mail#token=' + token)
  await expect(page).toHaveURL(/\/verify-email\?from=mail$/)
  await expect(heading(page, 'Verify your email')).toBeVisible()
  expect(attempts).toBe(0)
  await fill(page, { password: 'bad' })
  await submit(page)
  await expect(page.locator('#field-password')).toBeFocused()
  await expect(link(page, 'Request a new verification link')).toBeVisible()
  await fill(page, { password: ' original ' })
  await submit(page)
  await expect(heading(page, 'Email verified')).toBeVisible()
  expect(calls.at(-1).body).toEqual({ token, password: ' original ' })
  await link(page, 'Sign in').click()
  await expect(heading(page, 'Welcome back')).toBeVisible()
  await page.goBack()
  await expect(heading(page, 'Link unavailable')).toBeVisible()
})

test('rejects missing and malformed fragments and forgets them on navigation', async ({
  page,
  context,
}) => {
  const calls = await mockAuth(context)
  await page.goto('/verify-email')
  await expect(link(page, 'Request a new verification link')).toBeVisible()
  await page.goto('/reset-password#token=bad')
  await expect(page).toHaveURL(/\/reset-password$/)
  await expect(link(page, 'Request a new reset link')).toBeVisible()
  await page.goto('/reset-password#token=' + token)
  await link(page, 'Request a new reset link').click()
  await expect(heading(page, 'Forgot password?')).toBeVisible()
  await page.goBack()
  await expect(heading(page, 'Link unavailable')).toBeVisible()
  expect(calls.every((c) => c.path === '/refresh')).toBe(true)
})

for (const [path, api] of [
  ['/resend-verification', '/resend-verification'],
  ['/forgot-password', '/password/forgot'],
]) {
  test(path + ' gives a neutral answer with a one minute cooldown', async ({ page, context }) => {
    const calls = await mockAuth(context, { [api]: { status: 202 } })
    await page.clock.install()
    await page.goto(path)
    await fill(page, { email: email.toUpperCase() })
    await submit(page)
    await expect(page.locator('main').getByRole('status')).toContainText(
      'If this address is eligible'
    )
    await expect(page.getByRole('button', { name: /Try again in/ })).toBeDisabled()
    expect(calls.at(-1)).toMatchObject({ path: api, body: { email } })
    await page.clock.fastForward(61000)
    await expect(page.locator('main button[type=submit]')).toBeEnabled()
  })
}

test('sign-in uses the requested route, password change requires resubmission on 401', async ({
  page,
  context,
}) => {
  let grants = 0
  let changes = 0
  const calls = await mockAuth(context, {
    '/refresh': (route) =>
      route.fulfill(++grants === 1 ? problem(401, 'INVALID_SESSION') : { json: grant }),
    '/password/change': (route) =>
      route.fulfill(++changes === 1 ? problem(401, 'INVALID_SESSION') : { status: 204 }),
  })
  await page.goto('/account/password')
  await expect(page).toHaveURL(/\/login$/)
  await fill(page, { email, password: 'short' })
  await submit(page)
  await expect(heading(page, 'Change password')).toBeVisible()
  const currentPassword = 'before 123'
  await fill(page, { currentPassword, ...passwords(currentPassword) })
  await submit(page)
  await expect(page.getByText(/different from your current/)).toBeVisible()
  await fill(page, passwords('after 123'))
  await submit(page)
  await expect(page.getByRole('alert')).toContainText('session changed')
  expect(changes).toBe(1)
  expect(grants).toBe(2)
  await submit(page)
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByText(/Password updated/)).toBeVisible()
  expect(calls.at(-1).body).toEqual({ currentPassword, newPassword: 'after 123' })
  expect(calls.map((c) => c.path)).toEqual([
    '/refresh',
    '/login',
    '/me',
    '/password/change',
    '/refresh',
    '/me',
    '/password/change',
  ])
  for (const call of calls) {
    expect(call.bearer).toBe(
      ['/me', '/password/change'].includes(call.path) ? 'Bearer test-grant' : undefined
    )
    expect(call.type).toBe(call.body ? 'application/json' : undefined)
    expect(call.method).toBe(call.path === '/me' ? 'GET' : 'POST')
  }
})

test('login is generic, respects Retry-After, blocks duplicate requests and rejects external redirects', async ({
  page,
  context,
}) => {
  let attempts = 0
  let release
  const wait = new Promise((resolve) => {
    release = resolve
  })
  await mockAuth(context, {
    '/login': async (route) => {
      attempts++
      if (attempts === 1) return route.fulfill(problem(401, 'INVALID_CREDENTIALS'))
      if (attempts === 2)
        return route.fulfill({
          ...problem(429, 'RATE_LIMITED'),
          headers: { 'Retry-After': '5', 'Access-Control-Expose-Headers': 'Retry-After' },
        })
      await wait
      await route.fulfill({ json: grant })
    },
  })
  await page.clock.install()
  await page.goto('/login?returnTo=%2F%2Fevil.example')
  await fill(page, { email, password: '123' })
  await submit(page)
  await expect(page.getByRole('alert')).toContainText('Invalid email or password.')
  await submit(page)
  await expect(page.getByRole('button', { name: 'Try again in 5s' })).toBeDisabled()
  await page.clock.fastForward(6100)
  await submit(page)
  await expect(page.getByRole('button', { name: 'Signing in…' })).toBeDisabled()
  await page.keyboard.press('Enter')
  release()
  await expect(page).toHaveURL('http://localhost:5173/account')
  await expect(page.locator('main')).toContainText('Unavailable')
  expect(attempts).toBe(3)
})

test('reset requires a valid link, matching passwords and returns to sign-in', async ({
  page,
  context,
}) => {
  const calls = await mockAuth(context, {
    '/refresh': { json: grant },
    '/password/reset': { status: 204 },
  })
  await page.goto('/reset-password#token=' + token)
  await expect(page).toHaveURL(/\/reset-password$/)
  await expect(page.locator('nav')).toContainText('My account')
  await fill(page, passwords(' custom phrase '))
  await submit(page)
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByText(/Password updated/)).toBeVisible()
  await expect(page.locator('nav')).not.toContainText('My account')
  expect(calls.at(-1).body).toEqual({ token, newPassword: ' custom phrase ' })
  expect(calls.at(-1).bearer).toBeUndefined()
})

test('a regular user cannot see or call admin stats', async ({ page, context }) => {
  const calls = await mockAuth(context, { '/refresh': { json: grant } })
  await page.goto('/account')
  await expect(page.locator('main')).toContainText(user.fullName)
  await expect(link(page, 'Admin statistics')).toHaveCount(0)
  await page.goto('/admin/stats')
  await expect(heading(page, 'Access denied')).toBeVisible()
  expect(calls.some((c) => c.path === '/admin/stats')).toBe(false)
})

for (const scenario of ['allowed', 'forbidden', 'new identity', 'role removed', 'repeated 401']) {
  test('admin read after rotation, ' + scenario, async ({ page, context }) => {
    let reads = 0
    let identities = 0
    const next =
      scenario === 'new identity'
        ? { ...admin, email: 'other@example.test' }
        : scenario === 'role removed'
          ? user
          : admin
    const calls = await mockAuth(context, {
      '/refresh': { json: grant },
      '/me': (route) => route.fulfill({ json: ++identities === 1 ? admin : next }),
      '/admin/stats': (route) => {
        reads++
        if (scenario === 'forbidden') return route.fulfill(problem(403, 'FORBIDDEN'))
        if (reads === 1 || scenario === 'repeated 401')
          return route.fulfill(problem(401, 'INVALID_SESSION'))
        return route.fulfill({ json: { users: 42 } })
      },
    })
    await page.goto('/account')
    await link(page, 'Admin statistics').click()
    if (scenario === 'allowed') await expect(page.locator('main')).toContainText('42')
    else if (scenario === 'new identity')
      await expect(page.getByRole('alert')).toContainText('session changed')
    else if (scenario === 'repeated 401') await expect(page).toHaveURL(/\/login$/)
    else await expect(heading(page, 'Access denied')).toBeVisible()
    expect(reads).toBe(['allowed', 'repeated 401'].includes(scenario) ? 2 : 1)
    expect(identities).toBe(scenario === 'forbidden' ? 1 : 2)
    expect(calls.find((c) => c.path === '/admin/stats').bearer).toBe('Bearer test-grant')
  })
}

test('bootstrap and unconfirmed logout have retry states, clearing private data in both tabs', async ({
  page,
  context,
}) => {
  let restores = 0
  let logouts = 0
  const calls = await mockAuth(context, {
    '/refresh': (route) =>
      route.fulfill(++restores === 1 ? { status: 502, body: '<html />' } : { json: grant }),
    '/logout': (route) => (++logouts === 1 ? route.abort() : route.fulfill({ status: 204 })),
  })
  await page.goto('/account')
  await expect(page.getByRole('alert')).toContainText('gateway')
  await expect(page.getByText(user.fullName)).toHaveCount(0)
  await page.getByRole('button', { name: 'Retry connection' }).click()
  await expect(page.locator('main')).toContainText(user.fullName)
  const other = await context.newPage()
  await other.goto('/account')
  await expect(other.locator('main')).toContainText(user.email)
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('alert')).toContainText('could not confirm')
  await expect(page.locator('main')).not.toContainText(user.email)
  await expect(other).toHaveURL(/\/login$/)
  await page.getByRole('button', { name: 'Retry sign out' }).click()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect.poll(() => logouts).toBe(2)
  expect(calls.at(-1)).toMatchObject({
    path: '/logout',
    bearer: undefined,
    type: undefined,
    body: null,
  })
})

test('a failed profile read after login retries the read without sending credentials again', async ({
  page,
  context,
}) => {
  let identities = 0
  const calls = await mockAuth(context, {
    '/me': (route) =>
      route.fulfill(++identities === 1 ? problem(503, 'UNAVAILABLE') : { json: user }),
  })
  await page.goto('/login?returnTo=%2Faccount%2Fpassword')
  await fill(page, { email, password: 'correct' })
  await submit(page)
  await expect(page.getByRole('alert')).toContainText('temporarily unavailable')
  await expect(page.locator('nav')).not.toContainText('My account')
  await page.getByRole('button', { name: 'Retry connection' }).click()
  await expect(heading(page, 'Change password')).toBeVisible()
  expect(calls.map((c) => c.path)).toEqual(['/refresh', '/login', '/me', '/me'])
})

test('expired reset link offers a new link and keeps the user signed out', async ({
  page,
  context,
}) => {
  await mockAuth(context, { '/password/reset': problem(400, 'INVALID_TOKEN') })
  await page.goto('/reset-password#token=' + token)
  await fill(page, passwords('new passphrase'))
  await submit(page)
  await expect(page.getByRole('alert')).toContainText('expired')
  await link(page, 'Request a new reset link').click()
  await expect(heading(page, 'Forgot password?')).toBeVisible()
})

test('a changed account in a second tab discards old profile and form data', async ({
  page,
  context,
}) => {
  const replacement = { ...user, email: 'second@example.test', fullName: 'Second account' }
  let current = admin
  let restores = 0
  await mockAuth(context, {
    '/refresh': (route) =>
      route.fulfill(++restores === 2 ? problem(401, 'INVALID_SESSION') : { json: grant }),
    '/me': (route) => route.fulfill({ json: current }),
    '/login': (route) => {
      current = replacement
      return route.fulfill({ json: grant })
    },
  })
  await page.goto('/account/password')
  await fill(page, { currentPassword: 'previous secret' })
  const other = await context.newPage()
  await other.goto('/login')
  await fill(other, { email: replacement.email, password: 'other secret' })
  await submit(other)
  await expect(page.locator('main')).toContainText(replacement.email)
  await expect(page.locator('#field-currentPassword')).toHaveValue('')
  await link(page, 'Back to account').click()
  await expect(page.locator('main')).toContainText(replacement.fullName)
  await expect(link(page, 'Admin statistics')).toHaveCount(0)
})

test('the 320px layout fits long names and addresses and supports keyboard navigation', async ({
  page,
  context,
}) => {
  await mockAuth(context, {
    '/refresh': { json: grant },
    '/me': {
      json: { ...user, fullName: 'Ana'.repeat(40), email: 'a'.repeat(60) + '@example.test' },
    },
  })
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/account')
  await expect(heading(page, 'My account')).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await link(page, 'Change password').press('Enter')
  await expect(heading(page, 'Change password')).toBeVisible()
  await fill(page, { currentPassword: 'old' })
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Show current password' })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.locator('#field-currentPassword')).toHaveAttribute('type', 'text')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
