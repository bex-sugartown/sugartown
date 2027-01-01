/**
 * trackSearch.js — GA4 `search` event for /search (#39).
 *
 * Same consent rule as trackCtaClick.js: with no granted consent, nothing is sent or queued.
 */
import { getEffectiveConsent } from './consent.js'

export function trackSearch({ query, total }) {
  if (getEffectiveConsent() !== 'granted') return
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return

  window.gtag('event', 'search', { search_term: query, results_count: total })
}
