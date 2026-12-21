import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { repoPath } from '../lib/repo-root.js'
import { getComponent, listComponents } from '../tools/component.js'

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
  let multiFile = 0
  for (const c of listComponents()) {
    const dir = dirname(repoPath(c.path))
    const files = readdirSync(dir).filter((f) => f.startsWith(`${c.name}.`) && /\.stories\.(t|j)sx?$/.test(f))
    if (files.length > 1) multiFile++
    const expected = files.reduce((sum, f) => sum + (readFileSync(join(dir, f), 'utf-8').match(/^export const \w+/gm) ?? []).length, 0)
    assert.equal(c.storyCount, expected, c.path)
  }
  assert.ok(multiFile > 0, 'at least one component has more than one story file, so the sum is exercised')
})

test('an unknown name suggests near names', () => {
  const result = getComponent('Cardd')
  assert.equal(result.status, 'not_found')
  if (result.status !== 'not_found') return
  assert.ok(result.suggestions.includes('Card'))
})

test('#432: a component with a contract file returns its text; one without has no contract field (Accordion)', () => {
  const chip = getComponent('Chip')
  assert.equal(chip.status, 'found')
  if (chip.status !== 'found') return
  const ds = chip.matches.find((m) => m.layer === 'design-system')
  assert.ok(ds?.contract?.includes('## Meaning'), 'Chip contract is returned')
  assert.ok(ds?.contract?.includes('## Forbidden combinations'))
  const card = getComponent('Accordion')
  assert.equal(card.status, 'found')
  if (card.status !== 'found') return
  assert.equal(card.matches.find((m) => m.layer === 'design-system')?.contract, undefined)
})
