import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import './design-system/styles/tokens.css'
import './design-system/styles/theme.pink-moon.css'
import './design-system/styles/globals.css'
import './design-system/styles/utilities.css'
// Package component CSS (SUG-224 Phase 4) — required for any component consumed
// as a re-export from @sugartown/design-system (its JSX references classnames
// hashed by the package's own build, not Vite's). Harmless no-op for
// components not yet converted: their web copy still imports its own local
// .module.css with a different hash, and validate:style-mirror keeps the two
// byte-identical, so this bundle's rules for those selectors are just unused.
import '@sugartown/design-system/styles.css'
import './index.css'

import App from './App.jsx'
import DesignSystemProvider from './components/DesignSystemProvider.jsx'
import { initAnalytics } from './lib/consent.js'
import { initVitals } from './lib/vitals.js'

initAnalytics()
initVitals()

// A tab opened before a deploy still asks for the old hashed chunks, which the
// deploy removed. Reload once to pick up the current build instead of rendering
// a white screen (#350). The sessionStorage flag stops a reload loop if the
// chunk is missing for some other reason; it clears 10s after load, so a later
// navigation can retry once. Storage can be blocked, so every access is guarded.
const CHUNK_RELOAD_KEY = 'st-chunk-reload'
const readFlag = () => { try { return sessionStorage.getItem(CHUNK_RELOAD_KEY) } catch { return null } }
const writeFlag = (value) => {
  try {
    if (value) sessionStorage.setItem(CHUNK_RELOAD_KEY, value)
    else sessionStorage.removeItem(CHUNK_RELOAD_KEY)
  } catch { /* storage blocked: the in-memory reloading flag still stops repeats */ }
}
let reloading = false
window.addEventListener('vite:preloadError', (event) => {
  // Several chunks often fail together; once a reload is under way, silence the rest.
  if (reloading) { event.preventDefault(); return }
  if (readFlag()) return
  reloading = true
  writeFlag('1')
  event.preventDefault()
  window.location.reload()
})
window.addEventListener('load', () => {
  setTimeout(() => writeFlag(null), 10000)
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <DesignSystemProvider>
        <App />
      </DesignSystemProvider>
    </BrowserRouter>
  </StrictMode>,
)
