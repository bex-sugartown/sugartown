// Run: pnpm --filter web test:unit (node's built-in runner; no extra dependency).
// ST-293 Phase 1: the real load path. Land on a campaign URL, navigate in the SPA, then accept;
// the GA config call must carry the landing campaign. Separate file because consent.js keeps
// module state (the landing campaign, whether GA has loaded).
import { test } from 'node:test'
import assert from 'node:assert/strict'

const store = {}
globalThis.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v) },
}
const location = {
  hostname: 'sugartown.io',
  search: '?utm_source=linkedin&utm_campaign=launch',
  href: 'https://sugartown.io/?utm_source=linkedin&utm_campaign=launch',
}
globalThis.window = { location, dispatchEvent: () => {} }
globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init?.detail } }
globalThis.document = { head: { appendChild: () => {} }, createElement: () => ({}), cookie: '' }

const { initAnalytics, setConsent } = await import('./consent.js')

test('accept after in-app navigation: GA config carries the landing campaign', () => {
  initAnalytics()
  assert.equal(window.dataLayer.filter((a) => a[0] === 'config').length, 0, 'nothing loads before consent')

  // SPA navigation: the query string is gone.
  location.search = ''
  location.href = 'https://sugartown.io/articles/some-post'

  setConsent('granted')
  const config = window.dataLayer.filter((a) => a[0] === 'config').map((a) => Array.from(a))
  assert.deepEqual(config, [[
    'config',
    'G-00MF2Q9YJW',
    { page_location: 'https://sugartown.io/articles/some-post?utm_source=linkedin&utm_campaign=launch' },
  ]])
})
