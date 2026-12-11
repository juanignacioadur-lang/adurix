import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'

/** Renders the page to text at build time (see scripts/prerender.mjs). */
export const render = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
