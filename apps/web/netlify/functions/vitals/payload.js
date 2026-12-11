// payload.js — ST-310. Validates one real-user Web Vitals beacon (data contract: epic doc
// docs/backlog/ST-310-real-user-core-web-vitals.md, vspec §10a). Anything outside the contract
// is rejected whole, so nothing unexpected is ever stored. v2 (ST-347) is the same shape, sent
// only after the visitor engaged; v1 beacons from pages loaded before it are still accepted, and
// the aggregator counts v2 only.

export const MAX_BODY_BYTES = 1024
const KEYS = new Set(['v', 'route', 'ff', 'lcp', 'cls', 'inp'])
const FORM_FACTORS = new Set(['mobile', 'desktop'])
const ROUTE_RE = /^\/[a-z0-9\-/:]{0,199}$/

const inRange = (n, max) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= max

/** Returns the clean payload, or null when the body breaks the contract. */
export function parseVitals(bodyText) {
  if (typeof bodyText !== 'string' || bodyText.length === 0) return null
  if (new TextEncoder().encode(bodyText).length > MAX_BODY_BYTES) return null
  let raw
  try {
    raw = JSON.parse(bodyText)
  } catch {
    return null
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  if (Object.keys(raw).some((k) => !KEYS.has(k))) return null
  if (raw.v !== 1 && raw.v !== 2) return null
  if (typeof raw.route !== 'string' || !ROUTE_RE.test(raw.route)) return null
  if (!FORM_FACTORS.has(raw.ff)) return null

  const out = { v: raw.v, route: raw.route, ff: raw.ff }
  if (raw.lcp !== undefined) {
    if (!inRange(raw.lcp, 60000)) return null
    out.lcp = Math.round(raw.lcp)
  }
  if (raw.cls !== undefined) {
    if (!inRange(raw.cls, 10)) return null
    out.cls = Math.round(raw.cls * 1000) / 1000
  }
  if (raw.inp !== undefined) {
    if (!inRange(raw.inp, 60000)) return null
    out.inp = Math.round(raw.inp)
  }
  if (out.lcp === undefined && out.cls === undefined && out.inp === undefined) return null
  return out
}

/** Blob key: day first, so the aggregator can list and prune by day. */
export function blobKey(date, id) {
  return `${date.toISOString().slice(0, 10)}/${id}`
}
