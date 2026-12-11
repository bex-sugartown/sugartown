import { test } from 'node:test'
import assert from 'node:assert/strict'
import { slotRuns } from './perf.js'

const lhr = (url, formFactor, fetchTime, performance) => ({
  finalUrl: url,
  fetchTime,
  configSettings: { formFactor },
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

test('the latest file wins within one form factor', () => {
  const runs = slotRuns([
    { file: 'lhr-2.json', result: lhr('https://sugartown.io/', 'mobile', '2026-12-11T14:54:00Z', 85) },
    { file: 'lhr-1.json', result: lhr('https://sugartown.io/', 'mobile', '2026-12-11T14:53:00Z', 80) },
  ])
  assert.equal(runs['https://sugartown.io/'].mobile.performance, 85)
})
