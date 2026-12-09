import { test } from 'node:test'
import assert from 'node:assert/strict'
import { p75, windowFor, aggregateField } from './field-vitals.js'

test('p75 is nearest-rank', () => {
  assert.equal(p75([1, 2, 3, 4]), 3)
  assert.equal(p75([10]), 10)
  assert.equal(p75([]), null)
})

test('the window is the 28 complete UTC days before now', () => {
  assert.deepEqual(windowFor(new Date('2026-12-09T06:00:00Z')), { from: '2026-11-11', to: '2026-12-08', days: 28 })
})

test('a metric below the minimum keeps its count and has no value', () => {
  const beacons = [
    ...Array.from({ length: 4 }, (_, i) => ({ ff: 'mobile', lcp: 1000 * (i + 1), cls: 0.01 })),
    { ff: 'mobile', lcp: 900, inp: 80 },
    { ff: 'desktop', lcp: 500 },
  ]
  const out = aggregateField(beacons, { window: { from: 'a', to: 'b', days: 28 }, minSamples: 4, fetchedAt: 'now' })
  assert.deepEqual(out.mobile.lcp, { p75: 3000, n: 5 })
  assert.deepEqual(out.mobile.cls, { p75: 0.01, n: 4 })
  assert.deepEqual(out.mobile.inp, { p75: null, n: 1 })
  assert.deepEqual(out.desktop.lcp, { p75: null, n: 1 })
  assert.deepEqual(out.desktop.cls, { p75: null, n: 0 })
  assert.equal(out.minSamples, 4)
})
