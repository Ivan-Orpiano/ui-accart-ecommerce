import { useEffect, useRef } from 'react'

const symbols = {
  account: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" />
    </>
  ),
  mail: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="3" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10" width="15" height="11" rx="2.5" />
      <path d="M7.5 10V7a4.5 4.5 0 1 1 9 0v3M12 14v3" />
    </>
  ),
  success: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  stats: <path d="M4 4v16h17M9 16v-5m5 5V4m5 12V8" />,
}

export default function AuthCard({ title, icon = 'lock', subtitle, children }) {
  const heading = useRef(null)
  useEffect(() => {
    document.title = title + ' | AcCart'
    // Confirmation screens can replace a long form without a route change.
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current.focus({ preventScroll: true })
    return () => {
      document.title = 'AcCart'
    }
  }, [title])

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-symbol" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="25"
            height="25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {symbols[icon]}
          </svg>
        </div>
        <h1 ref={heading} tabIndex={-1} className="auth-title" id="auth-title">
          {title}
        </h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        {children}
      </section>
    </main>
  )
}
