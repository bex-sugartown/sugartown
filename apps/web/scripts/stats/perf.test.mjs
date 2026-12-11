import { test } from 'node:test'
import assert from 'node:assert/strict'
import { slotRuns } from './perf.js'

const lhr = (url, formFactor, fetchTime, performance) => ({
  finalUrl: url,
  fetchTime,
  configSettings: formFactor ? { formFactor } : {},
  categories: { performance: { score: performance / 100 } },
  audits: { 'largest-contentful-paint': { numericValue: 1000 } },
})

test('a desktop-only result leaves the mobile slot empty (#346)', () => {
  const runs = slotRuns([{ file: 'lhr-1.json', result: lhr('https://sugartown.io/', 'desktop', '2026-12-11T14:56:00Z', 96) }])
  const run = runs['https://sugartown.io/']
  assert.equal(run.desktop.performance, 96)
  assert.equal('mobile' in run, false)
})

test('both form factors keep their own results', () => {
  const runs = slotRuns([
    { file: 'lhr-1.json', result: lhr('https://sugartown.io/', 'mobile', '2026-12-11T14:53:00Z', 83) },
    { file: 'lhr-2.json', result: lhr('https://sugartown.io/', 'desktop', '2026-12-11T14:56:00Z', 96) },
  ])
  const run = runs['https://sugartown.io/']
  assert.equal(run.mobile.performance, 83)
  assert.equal(run.desktop.performance, 96)
  assert.notEqual(run.mobile.fetchTime, run.desktop.fetchTime)
})

test('one run per form factor is kept as it is', () => {
  const runs = slotRuns([{ file: 'lhr-1.json', result: lhr('https://sugartown.io/', 'mobile', '2026-12-11T14:53:00Z', 80) }])
  assert.equal(runs['https://sugartown.io/'].mobile.performance, 80)
})

test('an unkeyed result plus desktop: mobile stays absent, flat keeps the unkeyed values', () => {
  const unkeyed = { finalUrl: 'https://sugartown.io/', fetchTime: '2026-06-01T00:00:00Z', configSettings: {}, categories: {}, audits: { 'largest-contentful-paint': { numericValue: 1800 } } }
  const runs = slotRuns([
    { file: 'lhr-1.json', result: unkeyed },
    { file: 'lhr-2.json', result: lhr('https://sugartown.io/', 'desktop', '2026-12-11T14:56:00Z', 96) },
  ])
  const run = runs['https://sugartown.io/']
  assert.equal('mobile' in run, false)
  assert.equal(run.lcp, 1800)
  assert.equal(run.fetchTime, '2026-06-01T00:00:00Z')
})

test('emulatedFormFactor is read for older Lighthouse results', () => {
  const old = { ...lhr('https://sugartown.io/', undefined, '2026-01-01T00:00:00Z', 70), configSettings: { emulatedFormFactor: 'mobile' } }
  assert.equal(slotRuns([{ file: 'lhr-1.json', result: old }])['https://sugartown.io/'].mobile.performance, 70)
})

test('the median run by performance is kept, not the last file', () => {
  const runs = slotRuns([
    { file: 'lhr-1.json', result: lhr('https://sugartown.io/', 'mobile', '2026-12-11T14:53:00Z', 62) },
    { file: 'lhr-2.json', result: lhr('https://sugartown.io/', 'mobile', '2026-12-11T14:54:00Z', 85) },
    { file: 'lhr-3.json', result: lhr('https://sugartown.io/', 'mobile', '2026-12-11T14:55:00Z', 80) },
  ])
  assert.equal(runs['https://sugartown.io/'].mobile.performance, 80)
})

test('flat fields mirror desktop when both form factors ran', () => {
  const runs = slotRuns([
    { file: 'lhr-1.json', result: lhr('https://sugartown.io/', 'mobile', '2026-12-11T14:53:00Z', 83) },
    { file: 'lhr-2.json', result: lhr('https://sugartown.io/', 'desktop', '2026-12-11T14:56:00Z', 96) },
  ])
  assert.equal(runs['https://sugartown.io/'].performance, 96)
})

test('a run with no score is skipped when a scored run exists', () => {
  const errored = { ...lhr('https://sugartown.io/', 'mobile', '2026-12-11T14:54:00Z', 0), categories: { performance: { score: null } } }
  const runs = slotRuns([
    { file: 'lhr-1.json', result: lhr('https://sugartown.io/', 'mobile', '2026-12-11T14:53:00Z', 77) },
    { file: 'lhr-2.json', result: errored },
  ])
  assert.equal(runs['https://sugartown.io/'].mobile.performance, 77)
})
