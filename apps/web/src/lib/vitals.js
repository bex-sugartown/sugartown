/**
 * vitals.js — ST-310 real-user Core Web Vitals beacon.
 *
 * Where analytics consent is in force (getEffectiveConsent() === 'granted', the same rule as
 * Google Analytics in consent.js), measures LCP, CLS and INP with Google's web-vitals library and
 * sends them once per page load, when the page is first hidden, to the collector at
 * VITALS_ENDPOINT (netlify/functions/vitals). The payload is the route pattern, the device class
 * and the three numbers: no cookie, no identifier, no full URL. Without consent the library is
 * never loaded. A visitor who accepts mid-visit is measured from then on (web-vitals reads the
 * buffered entries); one who withdraws before the page is hidden sends nothing.
 *
 * web-vitals measures the page load: in this single-page app a later in-app navigation is
 * not a new measurement, so the route sent is the one the visitor landed on.
 */
import { getEffectiveConsent, CONSENT_CHANGE_EVENT } from './consent.js'
import { routeTemplate } from './routeTemplate.js'

export const VITALS_ENDPOINT = '/.netlify/functions/vitals'
const MOBILE_QUERY = '(max-width: 768px)'

/** The beacon body (data contract v1), or null when nothing was measured. */
export function buildPayload(values, route, ff) {
  const payload = { v: 1, route, ff }
  if (Number.isFinite(values.lcp)) payload.lcp = Math.round(values.lcp)
  if (Number.isFinite(values.cls)) payload.cls = Math.round(values.cls * 1000) / 1000
  if (Number.isFinite(values.inp)) payload.inp = Math.round(values.inp)
  return 'lcp' in payload || 'cls' in payload || 'inp' in payload ? payload : null
}

export function initVitals() {
  if (typeof window === 'undefined' || typeof navigator.sendBeacon !== 'function') return
  const route = routeTemplate(window.location.pathname)
  const values = {}
  let started = false
  let sent = false

  const send = () => {
    if (sent || getEffectiveConsent() !== 'granted') return
    const ff = window.matchMedia(MOBILE_QUERY).matches ? 'mobile' : 'desktop'
    const payload = buildPayload(values, route, ff)
    if (payload) sent = navigator.sendBeacon(VITALS_ENDPOINT, JSON.stringify(payload))
  }

  const start = () => {
    if (started || getEffectiveConsent() !== 'granted') return
    started = true
    import('web-vitals')
      .then(({ onLCP, onCLS, onINP }) => {
        onLCP((m) => { values.lcp = m.value })
        onCLS((m) => { values.cls = m.value })
        onINP((m) => { values.inp = m.value })
        // Registered after web-vitals' own listeners, so CLS and INP are final when this runs.
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'hidden') send()
        })
      })
      .catch(() => {})
  }

  start()
  window.addEventListener(CONSENT_CHANGE_EVENT, start)
}
