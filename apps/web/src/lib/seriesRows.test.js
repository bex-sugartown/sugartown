import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getSeriesEyebrow, validateNavItem, SERIES_ROUTES } from './routes.js'
import { partRows, seriesRows } from './seriesRows.js'

test('series rows count parts and link to the series page', () => {
  const [one, two] = seriesRows([
    { _id: 'a', title: 'A', slug: 'a', partCount: 1, latest: '2026-11-19T12:00:00.000Z' },
    { _id: 'b', title: 'B', slug: 'b', partCount: 2, latest: null },
  ])
  assert.deepEqual(one, { key: 'a', tag: '1 part', title: 'A', date: '19 Nov 2026', href: '/series/a' })
  assert.equal(two.tag, '2 parts')
  assert.equal(two.date, undefined)
})

test('part rows show the type, and position stands in for a missing part number', () => {
  const rows = partRows([
    { _id: 'x', _type: 'caseStudy', title: 'X', slug: 'x', partNumber: 1 },
    { _id: 'y', _type: 'page', title: 'Y', slug: 'y', partNumber: null },
  ])
  assert.deepEqual(rows.map((r) => [r.tag, r.href]), [['Part 1 · Case Study', '/case-studies/x'], ['Part 2 · Page', '/y']])
})

test('the series eyebrow names the series and part, and is absent without a series', () => {
  const series = { title: 'Career Engineering', slug: 'career-engineering' }
  assert.deepEqual(getSeriesEyebrow(series, 2), { label: 'Career Engineering, Part 2', href: '/series/career-engineering' })
  assert.equal(getSeriesEyebrow(series, null).label, 'Career Engineering')
  assert.equal(getSeriesEyebrow(null, 2), null)
})

test('/series is a valid nav target', () => assert.equal(validateNavItem(SERIES_ROUTES.root).valid, true))
