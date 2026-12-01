// consent-region.js — ST-293 Phase 2.
// Tells the page whether the visitor is in a region where analytics needs opt-in consent, by
// adding <meta name="st-consent-region" content="required|optional"> to every HTML response.
// lib/consent.js reads it. Injected here rather than in index.html because the answer is per
// visitor, and at the edge so prerendered pages get it too. Only the region word is written:
// no country code, IP or other visitor data reaches the page.
// Any failure returns the response unchanged, and a page without the tag treats the visitor as
// opt-in (fail closed).
import { regionFor, injectRegionMeta } from './lib/consentRegion.js'

export default async (request, context) => {
  const response = await context.next()
  if (request.method !== 'GET') return response
  if (!(response.headers.get('content-type') || '').includes('text/html')) return response

  try {
    const html = await response.text()
    const headers = new Headers(response.headers)
    headers.delete('content-length')
    return new Response(injectRegionMeta(html, regionFor(context.geo?.country?.code)), {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  } catch {
    return response
  }
}

export const config = {
  path: '/*',
  excludedPath: ['/assets/*', '/route-manifest.json', '/sitemap.xml', '/robots.txt', '/*.json', '/*.svg', '/*.png', '/*.jpg', '/*.webp', '/*.ico'],
}
