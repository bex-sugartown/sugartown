// Run: pnpm --filter web test:unit
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildSeoTitle, SEO_TITLE_MAX } from './seoTitle.js'

test('short title keeps the suffix', () => {
  assert.equal(buildSeoTitle('Pink Moon & Ledger'), 'Pink Moon & Ledger | Sugartown Digital')
})

test('title that only fits without the suffix drops the suffix, not words', () => {
  const t = 'We Never Actually Adopted Structured Content Anywhere'
  assert.equal(buildSeoTitle(t), t)
})

test('long title is cut on a whole word, 60 characters or fewer', () => {
  const t = 'I Built a Spreadsheet Inside My CMS (Because the Alternative Was 47 Clicks Per Table)'
  const out = buildSeoTitle(t)
  assert.ok(out.length <= SEO_TITLE_MAX, out)
  assert.ok(out.endsWith('…'))
  assert.ok(t.startsWith(out.slice(0, -1)), 'cut lands on a word boundary of the original')
  assert.equal(out, 'I Built a Spreadsheet Inside My CMS (Because the…')
})

test('empty title returns null', () => {
  assert.equal(buildSeoTitle('  '), null)
  assert.equal(buildSeoTitle(undefined), null)
})
