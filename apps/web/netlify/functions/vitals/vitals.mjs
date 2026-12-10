// vitals.mjs — ST-310 collector. Receives one real-user Web Vitals beacon per page load from
// src/lib/vitals.js (sent only where analytics consent is in force) and stores it in the
// Netlify Blobs store "vitals". It reads the body only: no IP, user agent, cookie or geo
// reaches storage. Serves at /api/vitals (config.path below).
import { getStore } from '@netlify/blobs'
import { parseVitals, blobKey, MAX_BODY_BYTES } from './payload.js'

export default async (request) => {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } })

  // Refuse an oversized body before reading it into memory; parseVitals re-checks the size.
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return new Response(null, { status: 413 })

  const payload = parseVitals(await request.text())
  if (!payload) return new Response(null, { status: 400 })

  await getStore('vitals').setJSON(blobKey(new Date(), crypto.randomUUID()), payload)
  return new Response(null, { status: 204 })
}

// #339: a burst from one client is refused with a 429 before the handler runs, so it is never
// stored. The browser sends one beacon per full page load, so 10 a minute per IP leaves room for
// a fast reader and for several visitors behind one shared address. Netlify applies a rate limit
// only to a function with its own `path`, which is why the endpoint is not /.netlify/functions/.
// The limit is enforced by Netlify at the edge, counted per IP and per domain; the IP is never
// passed to this handler or stored. One of the two code-based rules the Free plan allows.
export const config = {
  path: '/api/vitals',
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
