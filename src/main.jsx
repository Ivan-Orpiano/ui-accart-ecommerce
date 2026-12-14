import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Bootstrap's CSS must be imported BEFORE our own CSS.
// We no longer import Bootstrap's JavaScript: the mobile menu is now controlled by React.
import 'bootstrap/dist/css/bootstrap.min.css'

// Our global styles come last so they can override Bootstrap
import './index.css'

import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)