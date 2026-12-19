import { test, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { fill, submit, heading, link, passwords } from './helpers.js'

const service = 'http://localhost:8081'
const mailpit = 'http://localhost:8025/api/v1'

async function openEmail(page, request, address, path) {
  const query = encodeURIComponent('to:' + address)
  let message
  await expect
    .poll(
      async () => {
        const search = await request.get(mailpit + '/search?query=' + query)
        const { messages } = await search.json()
        message = messages.find((item) =>
          item.Subject.startsWith(path === '/verify-email' ? 'Verify' : 'Reset')
        )
        return Boolean(message)
      },
      { timeout: 12000 }
    )
    .toBe(true)
  const response = await request.get(mailpit + '/message/' + message.ID)
  const { Text } = await response.json()
  const url = Text.trim().split(/\s+/).at(-1)
  expect(url.startsWith('http://localhost:5173' + path + '#token=')).toBe(true)
  await page.goto(url)
  await expect.poll(() => new URL(page.url()).hash === '').toBe(true)
}

test('local Spring Boot and Mailpit account lifecycle', async ({ page, request, context }) => {
  test.setTimeout(90000)
  const health = await request.get(service + '/actuator/health')
  expect((await health.json()).status).toBe('UP')
  const email = 'accart-ui-' + randomUUID() + '@example.test'
  const password = ' Signup-' + randomUUID() + ' '
  const changed = 'Changed-' + randomUUID()
  const reset = 'Reset-' + randomUUID()
  const fullName = 'AcCart Browser Test'
  // Keep the live test confined to the local UI and service.
  await context.route('**/*', (route) => {
    const origin = new URL(route.request().url()).origin
    return origin === 'http://localhost:5173' || origin === service
      ? route.continue()
      : route.abort()
  })

  async function login(secret) {
    await fill(page, { email, password: secret })
    await submit(page)
  }

  for (let i = 0; i < 2; i++) {
    await page.goto('/register')
    await fill(page, { fullName, email, ...passwords(password) })
    await submit(page)
    await expect(heading(page, 'Check your email')).toBeVisible()
  }
  await link(page, 'Resend verification email').click()
  await fill(page, { email })
  await submit(page)
  await expect(page.getByText(/If this address is eligible/)).toBeVisible()
  await page.goto('/login')
  await login(password)
  await expect(page.getByRole('alert')).toContainText('Invalid email or password.')

  await openEmail(page, request, email, '/verify-email')
  await fill(page, { password: 'wrong' })
  await submit(page)
  await expect(page.locator('#field-password')).toBeFocused()
  await fill(page, { password })
  await submit(page)
  await expect(heading(page, 'Email verified')).toBeVisible()
  await link(page, 'Sign in').click()
  await login(password)
  await expect(heading(page, 'My account')).toBeVisible()
  await expect(page.locator('main')).toContainText(fullName)
  await expect(page.locator('main time')).toBeVisible()
  await expect(link(page, 'Admin statistics')).toHaveCount(0)
  const storage = await page.evaluate(() => {
    const contents = JSON.stringify([localStorage, sessionStorage])
    return {
      profile: /accart-auth|accart-ui-/.test(contents),
      secrets: /accart_rt|accessToken|#token=|eyJ[\w-]+\.[\w-]+\.|Signup-/.test(contents),
      visibleCookie: document.cookie.includes('accart_rt'),
    }
  })
  expect(storage).toEqual({ profile: false, secrets: false, visibleCookie: false })
  const cookie = (await context.cookies(service + '/api/v1/auth/refresh')).find(
    (c) => c.name === 'accart_rt'
  )
  expect(
    cookie?.secure &&
      cookie.httpOnly &&
      cookie.sameSite === 'Strict' &&
      cookie.path === '/api/v1/auth'
  ).toBe(true)

  const other = await context.newPage()
  await Promise.all([page.reload(), other.goto('/account')])
  for (const tab of [page, other]) await expect(heading(tab, 'My account')).toBeVisible()
  await other.goto('/admin/stats')
  await expect(heading(other, 'Access denied')).toBeVisible()
  await link(page, 'Change password').click()
  await fill(page, { currentPassword: password, ...passwords(changed) })
  await submit(page)
  // The second tab rotated the grant. Confirm the change again explicitly.
  await expect(page.getByRole('alert')).toContainText('session changed')
  await submit(page)
  await expect(page.getByText(/Password updated/)).toBeVisible()
  await expect(other).toHaveURL(/\/login$/)
  await other.reload()
  await expect(heading(other, 'Welcome back')).toBeVisible()
  await other.close()
  await login(password)
  await expect(page.getByRole('alert')).toContainText('Invalid email or password.')
  await login(changed)
  await expect(heading(page, 'My account')).toBeVisible()
  await page.goto('/forgot-password')
  await fill(page, { email })
  await submit(page)
  await expect(page.getByText(/If this address is eligible/)).toBeVisible()
  await openEmail(page, request, email, '/reset-password')
  await fill(page, passwords(reset))
  await submit(page)
  await expect(page.getByText(/Password updated/)).toBeVisible()
  await login(changed)
  await expect(page.getByRole('alert')).toContainText('Invalid email or password.')
  await login(reset)
  await expect(heading(page, 'My account')).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(heading(page, 'Welcome back')).toBeVisible()
  await page.goto('/account')
  await expect(page).toHaveURL(/\/login$/)
  expect(
    (await context.cookies(service + '/api/v1/auth/refresh')).some((c) => c.name === 'accart_rt')
  ).toBe(false)
})
