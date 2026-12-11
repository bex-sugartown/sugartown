import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildPayload, createBeacon, ENGAGEMENT_EVENTS } from './vitals.js'

test('payload carries the route, device and rounded values only', () => {
  assert.deepEqual(buildPayload({ lcp: 2140.6, cls: 0.01234, inp: 95.5 }, '/articles/:slug', 'mobile'),
    { v: 2, route: '/articles/:slug', ff: 'mobile', lcp: 2141, cls: 0.012, inp: 96 })
})

test('an unmeasured metric is left out, and nothing measured sends nothing', () => {
  assert.deepEqual(buildPayload({ lcp: 900, cls: 0 }, '/', 'desktop'), { v: 2, route: '/', ff: 'desktop', lcp: 900, cls: 0 })
  assert.equal(buildPayload({}, '/', 'desktop'), null)
})

function beaconWith(consent = 'granted') {
  const calls = []
  const beacon = createBeacon({
    route: '/',
    getConsent: () => consent,
    getFormFactor: () => 'mobile',
    sendBeacon: (url, body) => { calls.push({ url, body: JSON.parse(body) }); return true },
  })
  beacon.values.lcp = 1200
  return { beacon, calls }
}

test('a scroll the page makes by itself is not engagement (code review)', () => {
  assert.ok(!ENGAGEMENT_EVENTS.includes('scroll'))
  assert.ok(ENGAGEMENT_EVENTS.includes('wheel') && ENGAGEMENT_EVENTS.includes('touchmove'))
})

test('a visit with no interaction or scroll sends nothing (ST-347)', () => {
  const { beacon, calls } = beaconWith()
  assert.equal(beacon.send(), false)
  assert.equal(calls.length, 0)
})

test('an engaged visit sends once, marked v2', () => {
  const { beacon, calls } = beaconWith()
  beacon.markEngaged()
  beacon.send()
  beacon.send()
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, '/api/vitals')
  assert.equal(calls[0].body.v, 2)
})

test('an engaged visit without consent sends nothing', () => {
  const { beacon, calls } = beaconWith(null)
  beacon.markEngaged()
  beacon.send()
  assert.equal(calls.length, 0)
})
