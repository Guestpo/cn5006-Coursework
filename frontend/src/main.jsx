import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import App from './App'
import './index.css'
import './App.css'

// Every component can now call axios.get('/departmentstats') and so on,
// without repeating the backend's address. Vite passes /api requests to the
// backend (see vite.config.js), so this works on a laptop and in a Codespace.
axios.defaults.baseURL = '/api'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>
)
