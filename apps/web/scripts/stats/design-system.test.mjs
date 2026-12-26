import { test } from 'node:test'
import assert from 'node:assert/strict'
import { componentsWithStories } from './design-system.js'

const row = (name, story) => `| ${name} | ✅ \`packages/ds/${name}/\` | — | ${story} | ✅ |`
const titles = new Set(['Components/Media', 'Components/Card'])
const covered = (name, hasStory, story) =>
  componentsWithStories([{ name, hasStory }], row(name, story), titles).has(name)

test('a component with its own story file is covered', () => {
  assert.equal(covered('Card', true, '✅ Components/Card'), true)
})

test('a component whose row names an existing parent story is covered (#501)', () => {
  assert.equal(covered('MediaLabel', false, 'no story, see Components/Media (WithLabel) and Components/Card (Thumbnail label)'), true)
})

test('a component with neither its own story nor a named parent is not covered', () => {
  assert.equal(covered('Orphan', false, '⚠️ no story'), false)
  assert.equal(covered('Orphan', false, '✅ Components/Orphan'), false)
  assert.equal(componentsWithStories([{ name: 'Orphan', hasStory: false }], '', titles).size, 0)
})

test('a named parent story that does not exist does not count', () => {
  assert.equal(covered('Orphan', false, 'no story, see Components/Gone (Group)'), false)
})
