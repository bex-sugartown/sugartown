import { test } from 'node:test'
import assert from 'node:assert/strict'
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

test('G5: stories in every Name.*.stories file count toward the component', () => {
  const result = getComponent('Card')
  assert.equal(result.status, 'found')
  if (result.status !== 'found') return
  const card = result.matches.find((m) => m.layer === 'design-system')
  assert.ok(card && card.storyCount > 11, `Card counts Card.listing.stories too (got ${card?.storyCount})`)
})

test('an unknown name suggests near names', () => {
  const result = getComponent('Cardd')
  assert.equal(result.status, 'not_found')
  if (result.status !== 'not_found') return
  assert.ok(result.suggestions.includes('Card'))
})
