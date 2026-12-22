import axios from 'axios'
import { requireCheckoutUser } from './session.js'

const http = axios.create({
  baseURL: '/api/checkouts',
  timeout: 15000,
  withXSRFToken: false,
  adapter: 'fetch',
  fetchOptions: { redirect: 'error' },
})

const messages = {
  UNKNOWN_PRODUCT: 'An item is no longer available. Review your cart before trying again.',
  UNSUPPORTED_CURRENCY: 'The shop currency has changed. Review your cart before trying again.',
  VALIDATION_FAILED: 'Check your delivery details and item quantities.',
  BAD_REQUEST: 'Check your checkout information and try again.',
  UNAUTHORIZED: 'Checkout access is unavailable. Check that the local checkout service is enabled.',
  CHECKOUT_NOT_FOUND: 'This checkout could not be found for your account.',
  CHECKOUT_NOT_PENDING: 'This checkout is no longer pending.',
}

const uuid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i

async function request(owner, config) {
  // Only the local Spring profile accepts a client-supplied identity.
  if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    throw new Error('Checkout is currently available only in local development.')
  }
  const userId = await requireCheckoutUser(owner)
  try {
    const { data, status } = await http.request({ ...config, headers: { 'X-User-Id': userId } })
    const records = config.params ? data.content : [data]
    if (
      status !== (config.method === 'POST' ? 201 : 200) ||
      !Array.isArray(records) ||
      records.some(
        (row) => !uuid.test(row?.id) || row.userId !== userId || !Array.isArray(row.items)
      )
    ) {
      throw new Error('Unexpected checkout response.')
    }
    return data
  } catch (error) {
    const problem = error.response?.data
    const fallback =
      config.method === 'POST'
        ? 'We could not confirm the save. Check your history before submitting again.'
        : 'We could not reach checkout. Try again in a moment.'
    const message = Object.hasOwn(messages, problem?.error) ? messages[problem.error] : fallback
    const failure = new Error(message)
    failure.status = error.response?.status
    failure.details = Array.isArray(problem?.details) ? problem.details : []
    throw failure
  }
}

export function createCheckout(owner, { shippingAddress, paymentMethod, items }) {
  return request(owner, {
    method: 'POST',
    url: '',
    data: { currency: 'PHP', shippingAddress, paymentMethod, items },
  })
}

export async function loadCheckouts(owner, id, page, signal) {
  if (id && !uuid.test(id)) throw new Error(messages.CHECKOUT_NOT_FOUND)
  // Let an immediate route change or StrictMode cleanup cancel the session check as well.
  await Promise.resolve()
  signal.throwIfAborted()
  return request(owner, {
    method: 'GET',
    url: id || '',
    params: id ? undefined : { page, size: 20 },
    signal,
  })
}

export function cancelCheckout(owner, id) {
  return request(owner, { method: 'PATCH', url: id + '/cancel' })
}
