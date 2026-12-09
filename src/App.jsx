import { useState } from 'react'

function App() {
  // State: remembers whether the status panel is visible
  const [showStatus, setShowStatus] = useState(false)

  // Event handler: runs when the button is clicked
  const toggleStatus = () => {
    setShowStatus(!showStatus)
  }

  return (
    <main className="welcome d-flex align-items-center justify-content-center min-vh-100">
      <div className="container text-center py-5">
        <h1 className="welcome-logo">
          Ac<span>Cart</span>
        </h1>

        <p className="lead text-secondary mb-4">
          Modern shopping, simplified.
        </p>

        <button className="btn btn-accart btn-lg" onClick={toggleStatus}>
          {showStatus ? 'Hide setup status' : 'Check setup status'}
        </button>

        {showStatus && (
          <div className="status-card mx-auto mt-4 p-4 text-start">
            <h2 className="h5 mb-3">Setup Status</h2>
            <ul className="list-unstyled mb-0">
              <li className="mb-2">✅ React is rendering</li>
              <li className="mb-2">✅ Vite dev server is running</li>
              <li>✅ Bootstrap 5 is loaded</li>
            </ul>
          </div>
        )}
      </div>
    </main>
  )
}

export default App