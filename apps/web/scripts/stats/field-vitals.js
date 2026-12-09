/**
 * field-vitals.js — fieldVitals namespace collector (ST-310 Phase 2)
 *
 * Reads the real-user Web Vitals beacons that netlify/functions/vitals stores in the Netlify
 * Blobs store "vitals" (one blob per page load, key {YYYY-MM-DD}/{uuid}) and reduces the last
 * 28 complete days to a p75 per metric and device class. Deletes blobs older than 35 days, which
 * is the retention the Privacy & Terms page states. Reader: src/components/CwvSnapshot.jsx.
 *
 * Needs NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN (Blobs read from outside Netlify). Without them it
 * throws, and collect-stats.js keeps the last good data.
 *
 * Output shape (data contract, vspec §10a; lives at stats.fieldVitals):
 * {
 *   fetchedAt, window: { from, to, days }, minSamples,
 *   mobile:  { lcp: { p75, n }, cls: { p75, n }, inp: { p75, n } },
 *   desktop: { ...same },
 * }
 * A metric with n < minSamples has p75: null.
 */

export const WINDOW_DAYS = 28
export const RETENTION_DAYS = 35
export const MIN_SAMPLES = 50
const METRICS = ['lcp', 'cls', 'inp']
const FORM_FACTORS = ['mobile', 'desktop']

const dayString = (date) => date.toISOString().slice(0, 10)
const addDays = (date, n) => new Date(date.getTime() + n * 86400000)

/** Nearest-rank 75th percentile. */
export function p75(values) {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.ceil(0.75 * sorted.length) - 1]
}

/** The window: the 28 complete UTC days before `now`. */
export function windowFor(now, days = WINDOW_DAYS) {
  const to = addDays(new Date(`${dayString(now)}T00:00:00Z`), -1)
  return { from: dayString(addDays(to, -(days - 1))), to: dayString(to), days }
}

/** Reduces beacon payloads (already inside the window) to the contract shape. */
export function aggregateField(payloads, { window, minSamples = MIN_SAMPLES, fetchedAt }) {
  const out = { fetchedAt, window, minSamples }
  for (const ff of FORM_FACTORS) {
    out[ff] = {}
    for (const m of METRICS) {
      const values = payloads.filter((p) => p.ff === ff && Number.isFinite(p[m])).map((p) => p[m])
      out[ff][m] = { p75: values.length >= minSamples ? p75(values) : null, n: values.length }
    }
  }
  return out
}

export async function collectFieldVitals() {
  const siteID = process.env.NETLIFY_SITE_ID
  const token = process.env.NETLIFY_AUTH_TOKEN
  if (!siteID || !token) throw new Error('NETLIFY_SITE_ID / NETLIFY_AUTH_TOKEN not set')

  const { getStore } = await import('@netlify/blobs')
  const store = getStore({ name: 'vitals', siteID, token })
  const now = new Date()
  const window = windowFor(now)
  const oldestKept = dayString(addDays(now, -RETENTION_DAYS))

  const { blobs } = await store.list()
  const keys = blobs.map((b) => b.key)
  const inWindow = keys.filter((k) => k.slice(0, 10) >= window.from && k.slice(0, 10) <= window.to)
  const expired = keys.filter((k) => k.slice(0, 10) < oldestKept)

  const payloads = []
  for (let i = 0; i < inWindow.length; i += 20) {
    const batch = await Promise.all(inWindow.slice(i, i + 20).map((k) => store.get(k, { type: 'json' })))
    payloads.push(...batch.filter(Boolean))
  }
  for (let i = 0; i < expired.length; i += 20) {
    await Promise.all(expired.slice(i, i + 20).map((k) => store.delete(k)))
  }
  if (expired.length) console.log(`  [stats] fieldVitals: deleted ${expired.length} beacons older than ${RETENTION_DAYS} days`)

  return aggregateField(payloads, { window, fetchedAt: now.toISOString() })
}
