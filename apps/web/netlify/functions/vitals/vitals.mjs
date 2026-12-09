// vitals.mjs — ST-310 collector. Receives one real-user Web Vitals beacon per page load from
// src/lib/vitals.js (sent only where analytics consent is in force) and stores it in the
// Netlify Blobs store "vitals". It reads the body only: no IP, user agent, cookie or geo
// reaches storage. Serves at /.netlify/functions/vitals.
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
