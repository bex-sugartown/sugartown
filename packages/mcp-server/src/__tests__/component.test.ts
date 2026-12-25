import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { repoPath } from '../lib/repo-root.js'
import { countStories, getComponent, listComponents } from '../tools/component.js'

test('G5: an app-only component is found in its layer, not not_found', () => {
  const result = getComponent('sidebar-nav')
  assert.equal(result.status, 'found')
  if (result.status !== 'found') return
  assert.equal(result.matches[0].layer, 'web-adapter')
  assert.equal(result.matches[0].name, 'SidebarNav')
})

test('G5: all three layers are walked', () => {
  const layers = new Set(listComponents().map((c) => c.layer))
  assert.deepEqual([...layers].sort(), ['app', 'design-system', 'web-adapter'])
  assert.equal(getComponent('ContentCard').status, 'found')
})

test('G5: story count sums every Name.*.stories file beside the component', () => {
  for (const c of listComponents()) {
    const dir = dirname(repoPath(c.path))
    const files = readdirSync(dir).filter((f) => f.startsWith(`${c.name}.`) && /\.stories\.(t|j)sx?$/.test(f))
    const expected = files.reduce((sum, f) => sum + (readFileSync(join(dir, f), 'utf-8').match(/^export const \w+/gm) ?? []).length, 0)
    assert.equal(c.storyCount, expected, c.path)
  }
})

test('G5: a split story file counts toward its component, a similar name does not', () => {
  const files: Record<string, string> = {
    'Card.stories.tsx': 'export const Default = {}\nexport const Snapshot = {}\n',
    'Card.listing.stories.tsx': 'export const Listing = {}\n',
    'CardGrid.stories.tsx': 'export const Default = {}\n',
    'Card.tsx': 'export const Card = () => null\n',
  }
  assert.deepEqual(countStories('Card', Object.keys(files), (f) => files[f]), {
    files: ['Card.stories.tsx', 'Card.listing.stories.tsx'],
    count: 3,
  })
})

test('an unknown name suggests near names', () => {
  const result = getComponent('Cardd')
  assert.equal(result.status, 'not_found')
  if (result.status !== 'not_found') return
  assert.ok(result.suggestions.includes('Card'))
})

test('#432: a component with a contract file returns its text; one without has no contract field (Stack)', () => {
  const chip = getComponent('Chip')
  assert.equal(chip.status, 'found')
  if (chip.status !== 'found') return
  const ds = chip.matches.find((m) => m.layer === 'design-system')
  assert.ok(ds?.contract?.includes('## Meaning'), 'Chip contract is returned')
  assert.ok(ds?.contract?.includes('## Forbidden combinations'))
  // A layout component: contracts cover the Components entries (#438).
  const stack = getComponent('Stack')
  assert.equal(stack.status, 'found')
  if (stack.status !== 'found') return
  const stackDs = stack.matches.find((m) => m.layer === 'design-system')
  assert.ok(stackDs, 'Stack is found in the design system')
  assert.equal(stackDs.contract, undefined)
})
