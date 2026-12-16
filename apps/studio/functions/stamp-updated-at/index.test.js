import {test} from 'node:test'
import assert from 'node:assert/strict'
import {publishedId, stampUpdatedAt} from './index.js'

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
