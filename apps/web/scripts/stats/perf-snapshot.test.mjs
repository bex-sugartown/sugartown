import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildPerfSnapshot } from './perf-snapshot.js'
import { monthWindow, aggregateMonth, previousPeriod } from './field-vitals.js'

const perf = { fetchedAt: '2026-12-11T16:56:56Z', runs: { 'https://sugartown.io/': { mobile: { performance: 95, fetchTime: '2026-12-11T16:52:38Z' }, desktop: { performance: 96 } } } }
const month = (period) => ({ window: { from: `${period}-01`, to: `${period}-10`, days: 10 }, firstDay: `${period}-10`, mobile: { lcp: { p75: 2600, n: 4 } }, desktop: {} })
const fieldVitals = { minSamples: 50, months: { '2026-11': month('2026-11'), '2026-12': month('2026-12'), '2027-01': month('2027-01') } }
const fresh = { perf: true, fieldVitals: true }
const at = (iso) => new Date(iso)

test('no snapshot yet, mid-month: takes the current month so far, marked partial', () => {
  const s = buildPerfSnapshot({ now: at('2026-12-11T06:00:00Z'), perf, fieldVitals, fresh })
  assert.equal(s.period, '2026-12')
  assert.equal(s.partial, true)
  assert.equal(s.lab.runs['https://sugartown.io/'].mobile.fetchTime, '2026-12-11T16:52:38Z')
  assert.equal(s.field.mobile.lcp.n, 4)
  assert.equal(s.field.minSamples, 50)
})

test('the 1st replaces a partial snapshot with the full previous month', () => {
  const previous = { period: '2026-12', partial: true }
  const s = buildPerfSnapshot({ now: at('2027-01-01T06:00:00Z'), previous, perf, fieldVitals, fresh })
  assert.equal(s.period, '2026-12')
  assert.equal(s.partial, false)
  assert.equal(s.takenAt, '2027-01-01T06:00:00.000Z')
})

test('every later run that month keeps the full snapshot byte-identical', () => {
  const previous = buildPerfSnapshot({ now: at('2027-01-01T06:00:00Z'), previous: { period: '2026-12', partial: true }, perf, fieldVitals, fresh })
  for (const day of ['2027-01-02', '2027-01-04', '2027-01-20']) {
    const s = buildPerfSnapshot({ now: at(`${day}T06:00:00Z`), previous, perf, fieldVitals, fresh })
    assert.equal(JSON.stringify(s), JSON.stringify(previous), day)
  }
})

test('a run on the 1st that falls back to last-good data takes nothing; the 3rd catches up', () => {
  const previous = { period: '2026-12', partial: false, takenAt: '2027-01-01T06:00:00.000Z' }
  const stale = { perf: true, fieldVitals: false }
  assert.equal(buildPerfSnapshot({ now: at('2027-02-01T06:00:00Z'), previous, perf, fieldVitals, fresh: stale }), previous)
  const s = buildPerfSnapshot({ now: at('2027-02-03T06:00:00Z'), previous, perf, fieldVitals, fresh })
  assert.equal(s.period, '2027-01')
})

test('after the 4th with no new snapshot, the old one is kept (it shows as out of date)', () => {
  const previous = { period: '2026-12', partial: false }
  assert.equal(buildPerfSnapshot({ now: at('2027-02-05T06:00:00Z'), previous, perf, fieldVitals, fresh }), previous)
})

test('month windows stop at the last complete day, and a month with none has no window', () => {
  assert.deepEqual(monthWindow('2026-12', at('2026-12-11T06:00:00Z')), { from: '2026-12-01', to: '2026-12-10', days: 10 })
  assert.deepEqual(monthWindow('2026-11', at('2026-12-11T06:00:00Z')), { from: '2026-11-01', to: '2026-11-30', days: 30 })
  assert.equal(monthWindow('2026-12', at('2026-12-01T06:00:00Z')), null)
  assert.equal(previousPeriod(at('2027-01-01T00:00:00Z')), '2026-12')
})

test('a month reports p75 from one sample, with its count and first day', () => {
  const out = aggregateMonth([
    { day: '2026-12-10', ff: 'mobile', lcp: 2600, cls: 0.004 },
    { day: '2026-11-30', ff: 'mobile', lcp: 9999 },
  ], { from: '2026-12-01', to: '2026-12-10', days: 10 })
  assert.deepEqual(out.mobile.lcp, { p75: 2600, n: 1 })
  assert.deepEqual(out.mobile.inp, { p75: null, n: 0 })
  assert.equal(out.firstDay, '2026-12-10')
})

test('a partial previous month is kept, not replaced, when days 1 to 4 all failed (code review)', () => {
  const previous = { period: '2026-12', partial: true }
  assert.equal(buildPerfSnapshot({ now: at('2027-01-05T06:00:00Z'), previous, perf, fieldVitals, fresh }), previous)
})

test('a full snapshot waits for both devices until the 4th (ship review)', () => {
  const previous = { period: '2026-12', partial: true }
  const desktopOnly = { fetchedAt: 'x', runs: { 'https://sugartown.io/': { desktop: { performance: 96 } } } }
  assert.equal(buildPerfSnapshot({ now: at('2027-01-01T06:00:00Z'), previous, perf: desktopOnly, fieldVitals, fresh }).partial, true)
  assert.equal(buildPerfSnapshot({ now: at('2027-01-04T06:00:00Z'), previous, perf: desktopOnly, fieldVitals, fresh }).partial, false)
})
