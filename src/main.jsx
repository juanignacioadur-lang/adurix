import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/chivo-mono/wght.css'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// In production the page arrives already written (see scripts/prerender.mjs).
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
