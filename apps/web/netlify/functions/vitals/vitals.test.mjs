import { test } from 'node:test'
import assert from 'node:assert/strict'
import { config } from './vitals.mjs'
import { VITALS_ENDPOINT } from '../../../src/lib/vitals.js'

test('the beacon posts to the path the function serves', () => {
  assert.equal(config.path, VITALS_ENDPOINT)
})

test('a burst from one client is rate limited (#339)', () => {
  const { windowLimit, windowSize, aggregateBy } = config.rateLimit
  assert.ok(Number.isInteger(windowLimit) && windowLimit > 0 && windowLimit <= 20)
  assert.ok(windowSize > 0 && windowSize <= 180) // Netlify's maximum window is 180 seconds
  assert.deepEqual(aggregateBy, ['ip', 'domain']) // per-domain-only is Enterprise-only
})
