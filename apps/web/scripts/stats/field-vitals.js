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
 *
 * ST-347 adds `months`: the previous calendar month and the current month to date, keyed
 * 'YYYY-MM', each { window: { from, to, days }, firstDay, mobile, desktop }. There p75 is
 * reported whenever n >= 1, because the snapshot shows low samples with their count
 * (Bex, 2026-12-11). Reader: scripts/stats/perf-snapshot.js.
 *
 * Only v2 beacons count: they are sent after the visitor engaged (ST-347). v1 beacons from
 * before the rule shipped are skipped.
 */

export const WINDOW_DAYS = 28
export const RETENTION_DAYS = 35
export const MIN_SAMPLES = 50
const METRICS = ['lcp', 'cls', 'inp']
const FORM_FACTORS = ['mobile', 'desktop']

const dayString = (date) => date.toISOString().slice(0, 10)
const addDays = (date, n) => new Date(date.getTime() + n * 86400000)

/** 'YYYY-MM' for a date, in UTC. */
export const periodOf = (date) => date.toISOString().slice(0, 7)

/** The calendar month before `date`'s month, as 'YYYY-MM'. */
export function previousPeriod(date) {
  return periodOf(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - 1, 1)))
}

/** A month's window, cut at the last complete day before `now`; null if no day is complete. */
export function monthWindow(period, now) {
  const [y, m] = period.split('-').map(Number)
  const from = new Date(Date.UTC(y, m - 1, 1))
  const monthEnd = new Date(Date.UTC(y, m, 0))
  const yesterday = addDays(new Date(`${dayString(now)}T00:00:00Z`), -1)
  const to = monthEnd < yesterday ? monthEnd : yesterday
  if (to < from) return null
  return { from: dayString(from), to: dayString(to), days: Math.round((to - from) / 86400000) + 1 }
}

/** One month's figures: p75 whenever there is a sample, with its count. */
export function aggregateMonth(payloads, window) {
  const inMonth = payloads.filter((p) => p.day >= window.from && p.day <= window.to)
  const days = inMonth.map((p) => p.day).sort()
  const out = { window, firstDay: days[0] ?? null }
  for (const ff of FORM_FACTORS) {
    out[ff] = {}
    for (const m of METRICS) {
      const values = inMonth.filter((p) => p.ff === ff && Number.isFinite(p[m])).map((p) => p[m])
      out[ff][m] = { p75: p75(values), n: values.length }
    }
  }
  return out
}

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
  const monthWindows = Object.fromEntries([previousPeriod(now), periodOf(now)]
    .map((period) => [period, monthWindow(period, now)])
    .filter(([, w]) => w))
  const readFrom = [window.from, ...Object.values(monthWindows).map((w) => w.from)].sort()[0]

  const { blobs } = await store.list()
  const keys = blobs.map((b) => b.key)
  const toRead = keys.filter((k) => k.slice(0, 10) >= readFrom && k.slice(0, 10) <= window.to)
  const expired = keys.filter((k) => k.slice(0, 10) < oldestKept)

  const payloads = []
  for (let i = 0; i < toRead.length; i += 20) {
    const slice = toRead.slice(i, i + 20)
    const batch = await Promise.all(slice.map((k) => store.get(k, { type: 'json' })))
    batch.forEach((p, j) => { if (p?.v === 2) payloads.push({ ...p, day: slice[j].slice(0, 10) }) })
  }
  for (let i = 0; i < expired.length; i += 20) {
    await Promise.all(expired.slice(i, i + 20).map((k) => store.delete(k)))
  }
  if (expired.length) console.log(`  [stats] fieldVitals: deleted ${expired.length} beacons older than ${RETENTION_DAYS} days`)

  const inWindow = payloads.filter((p) => p.day >= window.from && p.day <= window.to)
  return {
    ...aggregateField(inWindow, { window, fetchedAt: now.toISOString() }),
    months: Object.fromEntries(Object.entries(monthWindows).map(([period, w]) => [period, aggregateMonth(payloads, w)])),
  }
}
