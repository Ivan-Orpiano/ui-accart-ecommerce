import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'

// The single Redux store: cart, ui (toast/search/category), orders and auth.
import { store } from './store/index.js'

// Bootstrap's CSS must be imported BEFORE our own CSS.
// We no longer import Bootstrap's JavaScript: the mobile menu is now controlled by React.
import 'bootstrap/dist/css/bootstrap.min.css'

// Our global styles come last so they can override Bootstrap
import './index.css'

import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Provider hands the store to every component below, so any of them can
        read state with useSelector and send changes with useDispatch. */}
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
