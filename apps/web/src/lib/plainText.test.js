import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toPlainText, truncateOnWord, headingSlug } from './plainText.js'

const block = (...texts) => ({ _type: 'block', children: texts.map((text) => ({ _type: 'span', text })) })

test('spans join as written, so a link before a comma gains no space (#335)', () => {
  assert.equal(toPlainText([block('what a value is ', 'for', ', not')]), 'what a value is for, not')
})

test('blocks join with a space; images, empty blocks and missing values are skipped', () => {
  assert.equal(toPlainText([block('One.'), { _type: 'richImage' }, block(), block('Two.')]), 'One. Two.')
  for (const v of [null, undefined, [], 'text']) assert.equal(toPlainText(v), '')
})

test('truncateOnWord cuts at a space, or hard when there is none', () => {
  assert.equal(truncateOnWord('short', 10), 'short')
  assert.equal(truncateOnWord('one two three', 9), 'one two')
  assert.equal(truncateOnWord('abcdefghij', 4), 'abcd')
})

test('headingSlug drops punctuation at both ends', () => {
  assert.equal(headingSlug('“What’s next?” (part 2)'), 'what-s-next-part-2')
})
