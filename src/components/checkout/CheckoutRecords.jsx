import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { selectUser } from '../../store/slices/authSlice.js'
import { cancelCheckout, loadCheckouts } from '../../api/checkouts.js'
import { formatDateTime, formatPrice } from '../../utils/helpers.js'
import CheckoutSummary from './CheckoutSummary.jsx'
import './records.css'

const historyPath = '/account/checkouts'
const labels = {
  PENDING: 'Pending',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  FAILED: 'Failed',
}

function Status({ value }) {
  return (
    <span className="checkout-status" data-status={value}>
      {labels[value] ?? value}
    </span>
  )
}

function paymentLabel(method) {
  return method === 'COD' ? 'Cash on delivery' : method
}

export default function CheckoutRecords({ confirmation = false }) {
  const { id } = useParams()
  const { id: owner } = useSelector(selectUser)
  const [query] = useSearchParams()
  const page = Number(query.get('page'))
  const index = !id && Number.isSafeInteger(page) && page >= 0 ? page : 0
  // A change of account, page or checkout must discard the previous response.
  return (
    <Records
      key={[owner, id, index].join('/')}
      owner={owner}
      id={id}
      page={index}
      confirmation={confirmation}
    />
  )
}

function Records({ owner, id, page, confirmation }) {
  const [data, setData] = useState(null)
  const [failure, setFailure] = useState('')
  const [notice, setNotice] = useState('')
  const [cancelling, setCancelling] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const saved = confirmation && data?.status === 'PENDING'
  const title = !id ? 'Checkout history' : saved ? 'Checkout saved' : 'Checkout details'

  useEffect(() => {
    document.title = title + ' | AcCart'
    return () => {
      document.title = 'AcCart'
    }
  }, [title])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    loadCheckouts(owner, id, page, signal)
      .then((result) => {
        if (!signal.aborted) setData(result)
      })
      .catch((error) => {
        if (!signal.aborted) setFailure(error.message)
      })
    return () => controller.abort()
  }, [owner, id, page, attempt])

  function reload() {
    setFailure('')
    setData(null)
    setAttempt((value) => value + 1)
  }

  async function cancel(record) {
    if (cancelling || !window.confirm('Cancel this checkout? This cannot be undone.')) return
    setCancelling(record.id)
    setNotice('')
    try {
      const updated = await cancelCheckout(owner, record.id)
      setData(
        id
          ? updated
          : {
              ...data,
              content: data.content.map((item) => (item.id === record.id ? updated : item)),
            }
      )
      setNotice('Checkout cancelled.')
    } catch (error) {
      setNotice(error.message)
      if (error.status === 409 || error.status === 404) reload()
    } finally {
      setCancelling(null)
    }
  }

  function cancelButton(record) {
    if (record.status !== 'PENDING') return null
    return (
      <button
        className="btn btn-outline-danger"
        disabled={Boolean(cancelling)}
        onClick={() => cancel(record)}
      >
        {cancelling === record.id ? 'Cancelling…' : 'Cancel checkout'}
      </button>
    )
  }

  return (
    <main className="checkout-page">
      <div className="container checkout-records">
        <Link className="checkout-back" to={id ? historyPath : '/account'}>
          <span aria-hidden="true">← </span>
          {id ? 'Checkout history' : 'My account'}
        </Link>
        {notice && (
          <p className="checkout-feedback" role="status">
            {notice}
          </p>
        )}
        {failure ? (
          <div className="empty-state">
            <p role="alert">{failure}</p>
            <button className="btn btn-outline-accart" onClick={reload}>
              Try again
            </button>
          </div>
        ) : !data ? (
          <p role="status">Loading checkout information…</p>
        ) : id ? (
          <Receipt checkout={data} title={title} saved={saved}>
            {cancelButton(data)}
          </Receipt>
        ) : (
          <>
            <h1 className="checkout-title">{title}</h1>
            {!data.content.length ? (
              <div className="empty-state">
                <p>
                  {page ? 'No checkouts on this page.' : 'You haven’t saved any checkouts yet.'}
                </p>
                <Link className="btn btn-accart" to={page ? historyPath : '/#catalog'}>
                  {page ? 'First page' : 'Start shopping'}
                </Link>
              </div>
            ) : (
              <>
                <p className="text-secondary">{data.totalElements} saved · Newest first</p>
                {data.content.map((row) => (
                  <article className="checkout-entry" key={row.id}>
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                      <time dateTime={row.createdAt}>{formatDateTime(row.createdAt)}</time>
                      <Status value={row.status} />
                    </div>
                    <h2>
                      {row.items.map((item) => item.productName + ' × ' + item.quantity).join(', ')}
                    </h2>
                    <div className="checkout-reference">Reference {row.id}</div>
                    <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mt-3">
                      <div>
                        <strong className="fs-5">{formatPrice(row.total, row.currency)}</strong>
                        <div className="small text-secondary">
                          {paymentLabel(row.paymentMethod)}
                        </div>
                      </div>
                      <div className="d-flex flex-wrap gap-2">
                        <Link to={historyPath + '/' + row.id} className="btn btn-outline-accart">
                          View details
                        </Link>
                        {cancelButton(row)}
                      </div>
                    </div>
                  </article>
                ))}
                {data.totalPages > 1 && (
                  <nav
                    className="d-flex flex-wrap gap-3 align-items-center justify-content-center"
                    aria-label="Checkout pages"
                  >
                    {page > 0 && (
                      <Link rel="prev" to={'?page=' + (page - 1)}>
                        Previous
                      </Link>
                    )}
                    <span>
                      Page {page + 1} of {data.totalPages}
                    </span>
                    {page + 1 < data.totalPages && (
                      <Link rel="next" to={'?page=' + (page + 1)}>
                        Next
                      </Link>
                    )}
                  </nav>
                )}
              </>
            )}
          </>
        )}
      </div>
    </main>
  )
}

function Receipt({ checkout, title, saved, children }) {
  const { id, status, shippingAddress: address, paymentMethod, createdAt, updatedAt } = checkout
  return (
    <article className="confirm-card">
      {saved && (
        <div className="confirm-icon" aria-hidden="true">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m4 12 5 5 11-11" />
          </svg>
        </div>
      )}
      <h1 className="confirm-title">{title}</h1>
      <p className="confirm-subtitle">
        {saved && 'Your checkout is pending. No payment was taken or order placed.'}
        <span className="checkout-reference d-block mt-2">Reference {id}</span>
      </p>
      <dl className="confirm-meta">
        <div>
          <dt>Status</dt>
          <dd>
            <Status value={status} />
          </dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd>{formatDateTime(createdAt)}</dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>{formatDateTime(updatedAt)}</dd>
        </div>
      </dl>
      <div className="row g-4">
        <div className="col-md-5">
          <h2 className="confirm-section-title">Delivery address</h2>
          <address className="confirm-address">
            <strong>{address.name}</strong>
            <br />
            {address.phone}
            <br />
            {address.line1}
            <br />
            {address.line2 && (
              <>
                {address.line2}
                <br />
              </>
            )}
            {address.city}, {address.province} {address.postalCode}
            <br />
            {address.country}
          </address>
          <h2 className="confirm-section-title">Payment preference</h2>
          <p>{paymentLabel(paymentMethod)}</p>
        </div>
        <div className="col-md-7">
          <CheckoutSummary summary={checkout} />
        </div>
      </div>
      <div className="confirm-actions">
        <Link to="/#catalog" className="btn btn-accart">
          Continue shopping
        </Link>
        {saved && (
          <Link to={historyPath + '/' + id} className="btn btn-outline-accart">
            View details
          </Link>
        )}
        {children}
      </div>
    </article>
  )
}
