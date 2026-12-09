import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildPayload } from './vitals.js'

test('payload carries the route, device and rounded values only', () => {
  assert.deepEqual(buildPayload({ lcp: 2140.6, cls: 0.01234, inp: 95.5 }, '/articles/:slug', 'mobile'),
    { v: 1, route: '/articles/:slug', ff: 'mobile', lcp: 2141, cls: 0.012, inp: 96 })
})

test('an unmeasured metric is left out, and nothing measured sends nothing', () => {
  assert.deepEqual(buildPayload({ lcp: 900, cls: 0 }, '/', 'desktop'), { v: 1, route: '/', ff: 'desktop', lcp: 900, cls: 0 })
  assert.equal(buildPayload({}, '/', 'desktop'), null)
})
