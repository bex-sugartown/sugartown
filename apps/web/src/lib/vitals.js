/**
 * vitals.js — ST-310 real-user Core Web Vitals beacon.
 *
 * Where analytics consent is in force (getEffectiveConsent() === 'granted', the same rule as
 * Google Analytics in consent.js), measures LCP, CLS and INP with Google's web-vitals library and
 * sends them once per page load, when the page is first hidden, if the visitor tapped, clicked,
 * pressed a key or scrolled (ST-347: §04 counts "real visitors who engaged", so a crawler that
 * loads the page and leaves sends nothing). The collector is at
 * VITALS_ENDPOINT (/api/vitals, netlify/functions/vitals). The payload is the route pattern, the device class
 * and the three numbers: no cookie, no identifier, no full URL. Without consent the library is
 * never loaded. A visitor who accepts mid-visit is measured from then on (web-vitals reads the
 * buffered entries); one who withdraws before the page is hidden sends nothing.
 *
 * web-vitals measures the page load: in this single-page app a later in-app navigation is
 * not a new measurement, so the route sent is the one the visitor landed on.
 */
import { getEffectiveConsent, CONSENT_CHANGE_EVENT } from './consent.js'
import { routeTemplate } from './routeTemplate.js'

export const VITALS_ENDPOINT = '/api/vitals'
const MOBILE_QUERY = '(max-width: 768px)'

/**
 * Events that mark a visit as engaged (ST-347): a tap, click, key press, or a scroll the visitor
 * made (wheel or touch). Not the `scroll` event: the browser and the app also fire it, on
 * reload, on a #anchor and from ScrollToTop, with nobody there.
 */
export const ENGAGEMENT_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchmove']

/** The beacon body (data contract v2: sent only after engagement), or null when nothing was measured. */
export function buildPayload(values, route, ff) {
  const payload = { v: 2, route, ff }
  if (Number.isFinite(values.lcp)) payload.lcp = Math.round(values.lcp)
  if (Number.isFinite(values.cls)) payload.cls = Math.round(values.cls * 1000) / 1000
  if (Number.isFinite(values.inp)) payload.inp = Math.round(values.inp)
  return 'lcp' in payload || 'cls' in payload || 'inp' in payload ? payload : null
}

/**
 * One page load's beacon: holds the values and sends them at most once, only with consent and
 * only after engagement. Pure of the DOM, so the send rule is testable (vitals.test.js).
 */
export function createBeacon({ route, getConsent, getFormFactor, sendBeacon }) {
  const values = {}
  let engaged = false
  let sent = false
  return {
    values,
    markEngaged() { engaged = true },
    send() {
      if (sent || !engaged || getConsent() !== 'granted') return false
      const payload = buildPayload(values, route, getFormFactor())
      if (payload) sent = sendBeacon(VITALS_ENDPOINT, JSON.stringify(payload))
      return sent
    },
  }
}

export function initVitals() {
  if (typeof window === 'undefined' || typeof navigator.sendBeacon !== 'function') return
  const beacon = createBeacon({
    route: routeTemplate(window.location.pathname),
    getConsent: getEffectiveConsent,
    getFormFactor: () => (window.matchMedia(MOBILE_QUERY).matches ? 'mobile' : 'desktop'),
    sendBeacon: (url, body) => navigator.sendBeacon(url, body),
  })
  const { values } = beacon
  let started = false

  const onEngage = () => {
    beacon.markEngaged()
    for (const type of ENGAGEMENT_EVENTS) window.removeEventListener(type, onEngage, true)
  }
  for (const type of ENGAGEMENT_EVENTS) window.addEventListener(type, onEngage, { capture: true, passive: true })

  const send = () => beacon.send()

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
