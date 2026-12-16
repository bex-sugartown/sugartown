import {test} from 'node:test'
import assert from 'node:assert/strict'
import {publishedId, stampUpdatedAt, stampedRecently, RECENT_MS} from './index.js'

const fakeClient = () => {
  const calls = []
  return {
    calls,
    patch(id) {
      return {
        set(fields) {
          return {
            setIfMissing(ifMissing) {
              return {
                async commit() {
                  calls.push({id, fields, ifMissing})
                },
              }
            },
          }
        },
      }
    },
  }
}

test('publishedId strips the drafts prefix', () => {
  assert.equal(publishedId('drafts.abc'), 'abc')
  assert.equal(publishedId('abc'), 'abc')
})

test('stampUpdatedAt writes updatedAt, and publishedAt only if missing, to the published document', async () => {
  const c = fakeClient()
  const r = await stampUpdatedAt(c, 'drafts.page-x', '2026-12-16T10:00:00.000Z')
  assert.deepEqual(c.calls, [
    {
      id: 'page-x',
      fields: {updatedAt: '2026-12-16T10:00:00.000Z'},
      ifMissing: {publishedAt: '2026-12-16T10:00:00.000Z'},
    },
  ])
  assert.equal(r.id, 'page-x')
})

test('stampedRecently skips a document this Function stamped moments ago (#378)', () => {
  const now = Date.parse('2026-12-16T10:00:30.000Z')
  assert.equal(stampedRecently('2026-12-16T10:00:20.000Z', now), true)
  assert.equal(stampedRecently('2026-12-16T10:00:00.000Z', now), false)
  assert.equal(RECENT_MS, 30000)
})

test('stampedRecently lets through a missing, invalid or future updatedAt', () => {
  const now = Date.parse('2026-12-16T10:00:30.000Z')
  assert.equal(stampedRecently(undefined, now), false)
  assert.equal(stampedRecently('not a date', now), false)
  assert.equal(stampedRecently('2026-12-17T00:00:00.000Z', now), false)
})
