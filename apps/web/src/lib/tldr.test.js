// Run: pnpm --filter web test:unit
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { withTldr, hasTldr } from './tldr.js'
import { generateJsonLd } from './jsonLd.js'

const tldr = [{ _type: 'block', _key: 'a', markDefs: [], children: [{ _type: 'span', marks: [], text: 'Short summary.' }] }]
const hero = { _type: 'heroSection', _key: 'h' }
const text = { _type: 'textSection', _key: 't' }
const danger = { _type: 'calloutSection', _key: 'd', variant: 'danger' }
const warn = { _type: 'calloutSection', _key: 'w', variant: 'warn' }
const info = { _type: 'calloutSection', _key: 'i', variant: 'info' }
const types = (list) => list.map((s) => s._key)

test('no tldr leaves the list untouched', () => {
  const list = [text]
  assert.equal(withTldr(list, undefined), list)
  assert.equal(withTldr(list, []), list)
  assert.equal(hasTldr([{ _type: 'divider' }]), false)
})

test('tldr goes first, after a leading hero', () => {
  assert.deepEqual(types(withTldr([text], tldr)), ['tldr', 't'])
  assert.deepEqual(types(withTldr([hero, text], tldr)), ['h', 'tldr', 't'])
  assert.deepEqual(types(withTldr([], tldr)), ['tldr'])
  assert.deepEqual(types(withTldr(undefined, tldr)), ['tldr'])
})

test('a leading danger or warn notice reads before the tldr', () => {
  assert.deepEqual(types(withTldr([danger, text], tldr)), ['d', 'tldr', 't'])
  assert.deepEqual(types(withTldr([hero, warn, text], tldr)), ['h', 'w', 'tldr', 't'])
})

test('an info callout (case study Challenge) follows the tldr', () => {
  assert.deepEqual(types(withTldr([info], tldr)), ['tldr', 'i'])
})

test('JSON-LD carries tldr as abstract and keeps excerpt as description', () => {
  const graph = generateJsonLd({ _type: 'node', title: 'T', slug: 's', excerpt: 'Card copy.', tldr }, {})['@graph']
  const page = graph.find((n) => n['@type'] === 'Article')
  assert.equal(page.abstract, 'Short summary.')
  assert.equal(page.description, 'Card copy.')
  const noTldr = generateJsonLd({ _type: 'node', title: 'T', slug: 's' }, {})['@graph'].find((n) => n['@type'] === 'Article')
  assert.equal('abstract' in noTldr, false)
})
