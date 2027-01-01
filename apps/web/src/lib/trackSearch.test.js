import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'

const store = {}
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) } }
globalThis.window = { location: { host: 'sugartown.io', hostname: 'sugartown.io' } }

const { trackSearch } = await import('./trackSearch.js')
const calls = []

beforeEach(() => {
  calls.length = 0
  delete store['st-consent']
  window.gtag = (...args) => calls.push(args)
})

test('granted: sends the query and the number of results', () => {
  store['st-consent'] = JSON.stringify({ analytics: 'granted', v: 1 })
  trackSearch({ query: 'monorepo', total: 7 })
  assert.deepEqual(calls, [['event', 'search', { search_term: 'monorepo', results_count: 7 }]])
})

test('denied or no choice: sends nothing', () => {
  trackSearch({ query: 'monorepo', total: 7 })
  store['st-consent'] = JSON.stringify({ analytics: 'denied', v: 1 })
  trackSearch({ query: 'monorepo', total: 7 })
  assert.equal(calls.length, 0)
})
