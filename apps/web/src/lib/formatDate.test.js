// #238: dates show the stored calendar day west of UTC. Run in Los Angeles so a
// regression shows up on any machine, CI (UTC) included.
import process from 'node:process'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatDate } from './formatDate.js'

process.env.TZ = 'America/Los_Angeles'

test('runs west of UTC, where the bug showed', () => {
  assert.equal(new Date('2025-11-14').getDate(), 13)
})

test('date-only string shows the stored day', () => {
  assert.equal(formatDate('2025-11-14'), '14 Nov 2025')
})

test('midnight UTC datetime shows the stored day', () => {
  assert.equal(formatDate('2026-05-22T00:00:00.000Z'), '22 May 2026')
})

test('options and locale pass through', () => {
  assert.equal(formatDate('2025-11-14', { year: 'numeric', month: 'long', day: 'numeric' }, 'en-US'), 'November 14, 2025')
  assert.equal(formatDate('2025-11-01', { month: 'short', year: 'numeric' }, 'en-US'), 'Nov 2025')
})

test('accepts a Date', () => {
  assert.equal(formatDate(new Date('2025-11-14')), '14 Nov 2025')
})

test('empty or invalid returns null', () => {
  assert.equal(formatDate(null), null)
  assert.equal(formatDate(''), null)
  assert.equal(formatDate('not a date'), null)
})
