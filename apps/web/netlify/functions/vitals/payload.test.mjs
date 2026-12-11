import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseVitals, blobKey } from './payload.js'

const ok = { v: 1, route: '/articles/:slug', ff: 'mobile', lcp: 2140.6, cls: 0.01234, inp: 96 }

test('a valid beacon is kept, rounded', () => {
  assert.deepEqual(parseVitals(JSON.stringify(ok)), { v: 1, route: '/articles/:slug', ff: 'mobile', lcp: 2141, cls: 0.012, inp: 96 })
})

test('INP may be absent (no interaction)', () => {
  const { inp, ...rest } = ok
  assert.equal(parseVitals(JSON.stringify(rest)).inp, undefined)
})

test('anything outside the contract is rejected whole', () => {
  const bad = [
    '',
    'not json',
    '[]',
    JSON.stringify({ ...ok, v: 3 }),
    JSON.stringify({ ...ok, ff: 'tablet' }),
    JSON.stringify({ ...ok, route: 'articles' }),
    JSON.stringify({ ...ok, route: '/articles/x?q=1' }),
    JSON.stringify({ ...ok, route: '/' + 'a'.repeat(200) }),
    JSON.stringify({ ...ok, lcp: -1 }),
    JSON.stringify({ ...ok, lcp: 60001 }),
    JSON.stringify({ ...ok, cls: 11 }),
    JSON.stringify({ ...ok, inp: 'fast' }),
    JSON.stringify({ ...ok, ip: '1.2.3.4' }),
    JSON.stringify({ v: 1, route: '/', ff: 'mobile' }),
    JSON.stringify({ ...ok, route: '/' + 'a'.repeat(1100) }),
  ]
  for (const body of bad) assert.equal(parseVitals(body), null, body.slice(0, 60))
})

test('blob keys start with the UTC day', () => {
  assert.equal(blobKey(new Date('2026-12-09T23:30:00Z'), 'abc'), '2026-12-09/abc')
})

test('a v2 (engaged) beacon keeps its version (ST-347)', () => {
  assert.equal(parseVitals(JSON.stringify({ ...ok, v: 2 })).v, 2)
})
