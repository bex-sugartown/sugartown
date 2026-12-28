import { test } from 'node:test'
import assert from 'node:assert/strict'
import { draftIssue, draftsFrom, matchIssues, renderDrafts, trackAudits, updateFailing } from './perf-audits.js'

const HOME = 'https://sugartown.io/'
const ABOUT = 'https://sugartown.io/about'
const day = (n) => `2026-12-${String(n).padStart(2, '0')}T12:00:00.000Z`

const slot = (score, { url = HOME, formFactor = 'mobile', on = 1, mode = 'binary', group = 'a11y-navigation', ...rest } = {}) => ({
  url,
  formFactor,
  result: {
    fetchTime: day(on),
    categories: { accessibility: { auditRefs: [{ id: 'heading-order', group }] } },
    audits: { 'heading-order': { title: 'Headings skip a level', scoreDisplayMode: mode, score } },
    ...rest,
  },
})
const days = (...runs) => runs.reduce((failing, slots) => updateFailing(failing, slots), undefined)
const entry = (failing, key = `${HOME} mobile`) => failing['heading-order']?.slots[key]
const reasons = (failing, accepted, issues) => draftsFrom(failing, accepted, issues).map((d) => [d.id, d.reason])

test('a first failure drafts, a pass does not', () => {
  assert.deepEqual(reasons(days([slot(0)])), [['heading-order', 'new']])
  assert.deepEqual(reasons(days([slot(1)])), [])
})

test('0.9 passes and 0.89 fails', () => {
  assert.deepEqual(days([slot(0.9, { mode: 'numeric' })]), {})
  assert.equal(entry(days([slot(0.89, { mode: 'numeric' })])).score, 0.89)
})

test('informative, manual, not-applicable and hidden audits are skipped', () => {
  for (const mode of ['informative', 'manual', 'notApplicable']) assert.deepEqual(days([slot(0, { mode })]), {})
  assert.deepEqual(days([slot(0, { group: 'hidden' })]), {})
})

test('run 2 is quiet, run 3 drafts as persistent', () => {
  const two = days([slot(0)], [slot(0, { on: 2 })])
  assert.deepEqual(reasons(two), [])
  const three = updateFailing(two, [slot(0, { on: 3 })])
  assert.deepEqual(reasons(three), [['heading-order', 'persistent']])
  assert.deepEqual(entry(three), { score: 0, firstSeen: day(1), lastSeen: day(3), runs: 3 })
})

test('reading the same result twice is one run', () => {
  assert.equal(entry(days([slot(0)], [slot(0)])).runs, 1)
})

test('a pass resets the count', () => {
  assert.equal(entry(days([slot(0)], [slot(0, { on: 2 })], [slot(1, { on: 3 })], [slot(0, { on: 4 })])).runs, 1)
})

test('missing data is not a pass: a slot that did not run, errored, or crashed keeps its entry', () => {
  const before = days([slot(0)])
  for (const next of [
    [slot(1, { on: 2, formFactor: 'desktop' })],
    [slot(null, { on: 2, mode: 'error' })],
    [slot(null, { on: 2, runtimeError: { code: 'NO_FCP' } })],
  ]) assert.deepEqual(entry(updateFailing(before, next)), entry(before))
})

test('a page no longer measured is dropped after 14 days', () => {
  const before = days([slot(0)])
  assert.ok(entry(updateFailing(before, [slot(1, { url: ABOUT, on: 15 })])))
  assert.equal(entry(updateFailing(before, [slot(1, { url: ABOUT, on: 16 })])), undefined)
})

test('one draft lists every failing page', () => {
  const [draft, ...rest] = draftsFrom(days([slot(0), slot(0, { formFactor: 'desktop' }), slot(0, { url: ABOUT })]))
  assert.equal(rest.length, 0)
  assert.equal(Object.keys(draft.slots).length, 3)
  const { title, body } = draftIssue(draft)
  assert.match(title, /heading-order fails on 3 page checks/)
  assert.match(body, /\| https:\/\/sugartown\.io\/about \| mobile \| 0 \| 2026-12-01 \| 1 \|/)
})

test('an open issue stops the draft, and a filed draft is found again', () => {
  const failing = days([slot(0)])
  const filed = { number: 9, ...draftIssue(draftsFrom(failing)[0]) }
  const issues = matchIssues([filed], Object.keys(failing))
  assert.deepEqual(issues, { 'heading-order': 9 })
  assert.deepEqual(reasons(failing, {}, issues), [])
})

test('titles match on whole hyphenated ids only; pull requests do not count', () => {
  const ids = ['ard-schema', 'label', 'color-contrast']
  assert.deepEqual(matchIssues([
    { number: 214, title: 'Agentic Browsing: ard-schema check fails', body: null },
    { number: 1, title: 'Fix the label', body: '' },
    { number: 2, title: 'color-contrast-enhanced', body: '' },
    { number: 3, title: 'color-contrast', body: '', pull_request: {} },
  ], ids), { 'ard-schema': 214 })
})

test('a closed issue still covers its audit for 14 days, until the fix ships', () => {
  const closed = { number: 9, title: 'x', body: 'Lighthouse audit: `heading-order`', closed_at: day(1) }
  assert.deepEqual(matchIssues([closed], ['heading-order'], Date.parse(day(15))), { 'heading-order': 9 })
  assert.deepEqual(matchIssues([closed], ['heading-order'], Date.parse(day(16))), {})
})

test('accepting covers today\'s pages; a new page drafts again, alone', () => {
  const accepted = { 'heading-order': { slots: [`${HOME} mobile`] } }
  assert.deepEqual(reasons(days([slot(0)]), accepted), [])
  const [draft] = draftsFrom(days([slot(0), slot(0, { url: ABOUT })]), accepted)
  assert.deepEqual(Object.keys(draft.slots), [`${ABOUT} mobile`])
})

test('GitHub down: drafts still come, and the list says issues were not checked', async () => {
  const audits = await trackAudits({ slots: [slot(0)], accepted: {}, findIssues: async () => { throw new Error('503') } })
  assert.equal(audits.openIssues, null)
  assert.deepEqual(audits.drafts, [{ id: 'heading-order', reason: 'new' }])
  assert.match(renderDrafts(audits, draftsFrom(audits.failing)), /could not be read/)
})

test('since is set once', async () => {
  const findIssues = async () => ({})
  const first = await trackAudits({ slots: [slot(0)], accepted: {}, findIssues })
  const second = await trackAudits({ previous: first, slots: [slot(0, { on: 2 })], accepted: {}, findIssues })
  assert.equal(second.since, day(1))
  assert.equal(second.measuredAt, day(2))
})
