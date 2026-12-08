import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { repoPath } from '../lib/repo-root.js'
import { findDocForIssue, getActiveWork, getEpic, getEpicById, type BoardItem } from '../tools/epic.js'

const item = (n: number, status: string, title = `Issue ${n}`): BoardItem => ({
  status,
  content: { type: 'Issue', number: n, title, url: `https://github.com/bex-sugartown/sugartown/issues/${n}` },
})

// Any ST-{n} doc that is in docs/backlog/ today, so the test survives any one epic shipping.
function someBacklogIssue(): number | undefined {
  const name = readdirSync(repoPath('docs', 'backlog')).find((n) => /^ST-\d+-.*\.md$/.test(n))
  return name ? Number(/^ST-(\d+)-/.exec(name)![1]) : undefined
}

test('G1: returns the In Progress board items, not the most recently edited doc', async () => {
  const result = await getActiveWork(() => [item(1, 'Backlog'), item(330, 'In Progress'), item(2, 'Done')])
  assert.equal(result.source, 'board')
  if (result.source !== 'board') return
  assert.deepEqual(result.inProgress.map((i) => i.issue), [330])
})

test('G1: attaches the ST-{n} backlog doc when one exists', async (t) => {
  const n = someBacklogIssue()
  if (n === undefined) return t.skip('no ST- doc in docs/backlog/')
  const result = await getActiveWork(() => [item(n, 'In Progress')])
  assert.equal(result.source, 'board')
  if (result.source !== 'board') return
  assert.ok(result.inProgress[0].file?.startsWith(`ST-${n}-`))
  assert.ok((result.inProgress[0].content ?? '').length > 0)
})

test('G1: an issue with no backlog doc (a tool) has no file, and is still returned', async () => {
  const result = await getActiveWork(() => [item(999_999, 'In Progress')])
  assert.equal(result.source, 'board')
  if (result.source !== 'board') return
  assert.equal(result.inProgress.length, 1)
  assert.equal(result.inProgress[0].file, undefined)
})

test('G1: nothing In Progress says so instead of guessing', async () => {
  const result = await getActiveWork(() => [item(1, 'Backlog')])
  assert.equal(result.source, 'board')
  if (result.source !== 'board') return
  assert.equal(result.inProgress.length, 0)
  assert.match(result.note ?? '', /Nothing is In Progress/)
})

test('G1: an unreadable board falls back to the most recent doc, labelled as a fallback', async () => {
  const result = await getActiveWork(async () => {
    throw new Error('gh: not logged in')
  })
  assert.equal(result.source, 'fallback')
  if (result.source !== 'fallback') return
  assert.match(result.note, /^FALLBACK/)
  assert.match(result.reason, /not logged in/)
})

test('G1: getEpic() with no id goes to the board, not to the most recent file', async () => {
  const result = await getEpic(undefined, () => [item(330, 'In Progress')])
  assert.ok('source' in result && result.source === 'board')
})

test('findDocForIssue matches ST-{n}- exactly, not a longer number', () => {
  const docs = ['ST-32-a.md', 'ST-321-b.md']
  assert.equal(findDocForIssue(32, docs), 'ST-32-a.md')
  assert.equal(findDocForIssue(321, docs), 'ST-321-b.md')
})

test('getEpicById does not return a longer-numbered epic for a shorter id', () => {
  assert.throws(() => getEpicById('ST-3'), /No epic file/)
})
