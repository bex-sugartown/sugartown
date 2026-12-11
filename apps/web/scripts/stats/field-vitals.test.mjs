import { test } from 'node:test'
import assert from 'node:assert/strict'
import { p75 } from './field-vitals.js'

test('p75 is nearest-rank', () => {
  assert.equal(p75([1, 2, 3, 4]), 3)
  assert.equal(p75([10]), 10)
  assert.equal(p75([]), null)
})
