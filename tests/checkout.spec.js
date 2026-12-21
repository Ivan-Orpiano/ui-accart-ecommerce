import { Buffer } from 'node:buffer'
import { test, expect } from '@playwright/test'
import { fill, heading, link, submit } from './helpers.js'

const userId = '55a86581-32ae-487b-abbc-2228ac69daa9'
const id = 'd4fcc9e1-9607-454f-873e-3098ab59014d'
const user = {
  fullName: 'Ana Cruz',
  email: 'ana@example.test',
  roles: ['USER'],
  emailVerified: true,
  lastLoginAt: null,
}
const cart = [{ productId: 'SKU-1', quantity: 2 }]
const address = {
  phone: '+639171234567',
  line1: '1 Main Street',
  line2: 'Unit 2',
  city: 'Manila',
  province: 'Metro Manila',
  postalCode: '1000',
}
const payload = {
  currency: 'PHP',
  paymentMethod: 'COD',
  shippingAddress: { name: user.fullName, ...address, country: 'PH' },
  items: cart,
}
const saved = {
  ...payload,
  id,
  userId,
  status: 'PENDING',
  items: [{ ...cart[0], id: 1, productName: 'Cotton shirt', unitPrice: 299.95, lineTotal: 599.9 }],
  subtotal: 599.9,
  // Deliberately different from the estimated fee to check the server wins.
  shippingFee: 65.5,
  total: 665.4,
  createdAt: '2026-12-21T01:00:00Z',
  updatedAt: '2026-12-21T01:00:00Z',
}

async function mockAccount(page, signedIn = true) {
  const session = { signedIn }
  const encode = (data) => Buffer.from(JSON.stringify(data)).toString('base64url')
  const iat = Math.floor(Date.now() / 1000)
  const claims = { sub: userId, roles: user.roles, iat, exp: iat + 900 }
  const accessToken = [encode({ alg: 'RS256', typ: 'JWT' }), encode(claims), 'stub'].join('.')
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort())
  await page.route('https://images.unsplash.com/**', (route) => route.abort())
  await page.route('**/api/v1/auth/**', (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname.split('/').pop()
    if (path === 'login') session.signedIn = true
    if (!session.signedIn) return route.fulfill({ status: 401, json: { error: 'INVALID_SESSION' } })
    if (path === 'me') {
      expect(request.headers().authorization).toBe('Bearer ' + accessToken)
      return route.fulfill({ json: user })
    }
    expect(['refresh', 'login']).toContain(path)
    return route.fulfill({ json: { accessToken, tokenType: 'Bearer', expiresIn: 900 } })
  })
  return session
}

function mockCheckout(page, respond) {
  return page.route(/\/api\/checkouts(?:[/?]|$)/, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    expect(url.origin).toBe(new URL(page.url()).origin)
    expect(request.headers()['x-user-id']).toBe(userId)
    expect(request.headers().authorization).toBeUndefined()
    const response = await respond(request.method(), url, request.postDataJSON())
    await route.fulfill(response)
  })
}

async function openCheckout(page) {
  await page.addInitScript((items) => {
    if (location.pathname === '/checkout')
      localStorage.setItem('accart-cart', JSON.stringify(items))
  }, cart)
  await page.goto('/checkout')
}

const readCart = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('accart-cart')))

test('sign-in returns to checkout, preserves rejected input and saves only once', async ({
  page,
}) => {
  await mockAccount(page, false)
  const posts = []
  const pending = Promise.withResolvers()
  await mockCheckout(page, async (method, url, body) => {
    if (method === 'GET') {
      expect(url.pathname).toBe('/api/checkouts/' + id)
      return { json: saved }
    }
    expect(method).toBe('POST')
    expect(url.pathname).toBe('/api/checkouts')
    posts.push(body)
    if (posts.length === 1) {
      return {
        status: 400,
        json: {
          error: 'VALIDATION_FAILED',
          message: 'Request validation failed',
          details: [{ field: 'shippingAddress.city', message: 'Check this city' }],
        },
      }
    }
    await pending.promise
    return { status: 201, json: saved }
  })

  await openCheckout(page)
  await expect(page).toHaveURL(/\/login$/)
  await fill(page, { email: user.email, password: 'example password' })
  await submit(page)
  await expect(page).toHaveURL(/\/checkout$/)
  await expect(page.locator('input[name="name"]')).toHaveValue(user.fullName)
  await fill(page, { ...address, city: 'Wrong city' })
  const confirm = page.getByRole('button', { name: 'Confirm checkout' })
  await confirm.click()
  await expect(page.getByText('Check this city', { exact: true })).toBeVisible()
  expect(await readCart(page)).toEqual(cart)
  await fill(page, { city: address.city })
  await confirm.click()
  try {
    await expect.poll(() => posts.length).toBe(2)
    await expect(page.locator('main button[type="submit"]')).toBeDisabled()
    await page.keyboard.press('Enter')
    expect(await readCart(page)).toEqual(cart)
  } finally {
    pending.resolve()
  }

  await expect(page).toHaveURL('/checkout/confirmation/' + id)
  await expect(heading(page, 'Checkout saved')).toBeVisible()
  await expect(page.locator('main')).toContainText('₱665.40')
  expect(posts).toHaveLength(2)
  expect(posts[1]).toEqual(payload)
  expect(await readCart(page)).toEqual([])
  await page.reload()
  await expect(page.locator('main')).toContainText('Cotton shirt')
})

test('history opens a saved checkout and cancellation needs confirmation', async ({ page }) => {
  await mockAccount(page)
  let record = saved
  let cancellations = 0
  await mockCheckout(page, (method, url, body) => {
    if (method === 'PATCH') {
      expect(url.pathname).toBe('/api/checkouts/' + id + '/cancel')
      expect(body).toBeNull()
      cancellations++
      record = { ...saved, status: 'CANCELLED' }
      return { json: record }
    }
    expect(method).toBe('GET')
    if (url.pathname === '/api/checkouts') {
      expect(Object.fromEntries(url.searchParams)).toEqual({ page: '0', size: '20' })
      return { json: { content: [record], page: 0, size: 20, totalElements: 1, totalPages: 1 } }
    }
    expect(url.pathname).toBe('/api/checkouts/' + id)
    return { json: record }
  })
  await page.goto('/account')
  await link(page, 'Checkout history').click()
  await expect(page.locator('main')).toContainText(/pending/i)
  await link(page, 'View details').click()
  await expect(page).toHaveURL('/account/checkouts/' + id)
  await expect(page.locator('main')).toContainText(address.line1)
  const cancel = page.getByRole('button', { name: 'Cancel checkout' })
  page.once('dialog', (dialog) => dialog.dismiss())
  await cancel.click()
  expect(cancellations).toBe(0)
  page.once('dialog', (dialog) => dialog.accept())
  await cancel.click()
  await expect(page.locator('main')).toContainText(/cancelled/i)
  await expect(cancel).toHaveCount(0)
  expect(cancellations).toBe(1)
})

test('an expired session cannot submit checkout using a stale user ID', async ({ page }) => {
  const session = await mockAccount(page)
  const requests = []
  await mockCheckout(page, (method) => {
    requests.push(method)
    return { status: 401, json: { error: 'UNAUTHORIZED' } }
  })
  await openCheckout(page)
  await fill(page, address)
  session.signedIn = false
  await page.getByRole('button', { name: 'Confirm checkout' }).click()
  await expect(page).toHaveURL(/\/login$/)
  expect(requests).toEqual([])
  expect(await readCart(page)).toEqual(cart)
})

test('the catalog and cart separate available PHP items from the preview collection', async ({
  page,
}) => {
  await mockAccount(page)
  await page.addInitScript(() => {
    localStorage.setItem('accart-cart', JSON.stringify([{ productId: 1, quantity: 1 }]))
  })
  await page.goto('/')
  const catalog = page.locator('#catalog')
  await catalog.getByRole('button', { name: 'Available now' }).click()
  await expect(catalog.getByRole('article')).toHaveCount(2)
  const bag = catalog.getByRole('article').filter({ hasText: 'Canvas bag' })
  await bag.getByRole('button', { name: 'Add to Cart' }).click()
  await page.getByRole('button', { name: 'Shopping cart, 2 items' }).click()
  await expect(page.getByText('Unavailable for checkout', { exact: true })).toBeVisible()
  await expect(page.locator('.cart-summary')).toContainText('₱150.00')
  await page.getByRole('link', { name: 'Proceed to Checkout' }).click()
  await expect(page.locator('main')).toContainText('₱200.00')
  await expect(page.locator('main')).not.toContainText('Headphones')
})

test('history pages recover from a cancellation conflict without replaying the mutation', async ({
  page,
}) => {
  await mockAccount(page)
  let cancellations = 0
  await mockCheckout(page, (method, url) => {
    if (method === 'PATCH') {
      cancellations++
      return { status: 409, json: { error: 'CHECKOUT_NOT_PENDING' } }
    }
    const index = Number(url.searchParams.get('page'))
    const record = { ...saved, status: cancellations ? 'COMPLETED' : 'PENDING' }
    return { json: { content: [record], page: index, size: 20, totalElements: 21, totalPages: 2 } }
  })
  await page.goto('/account/checkouts')
  await link(page, 'Next').click()
  await expect(page).toHaveURL(/page=1$/)
  await expect(page.getByText('Page 2 of 2')).toBeVisible()
  page.once('dialog', (dialog) => dialog.accept())
  const cancel = page.getByRole('button', { name: 'Cancel checkout' })
  await cancel.click()
  await expect(page.getByText('Completed', { exact: true })).toBeVisible()
  await expect(cancel).toHaveCount(0)
  expect(cancellations).toBe(1)
  await link(page, 'Previous').click()
  await expect(page.getByText('Page 1 of 2')).toBeVisible()
})
