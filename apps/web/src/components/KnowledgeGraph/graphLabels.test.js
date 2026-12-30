import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fitView, visibleLabelIds } from './graphLabels.js'

const radii = { project: 18, category: 12, item: 6 }
const measure = () => 100
const hub = (id, type, x, y) => ({ id, type, x, y })

test('a category label that would cover a project label is skipped', () => {
  const nodes = [hub('c', 'category', 10, 6), hub('p', 'project', 0, 0), hub('far', 'category', 400, 0)]
  assert.deepEqual([...visibleLabelIds(nodes, radii, measure)], ['p', 'far'])
})

test('the fit keeps dots and labels clear of the insets', () => {
  const nodes = [hub('a', 'project', 0, 0), hub('b', 'project', 300, 100)]
  const frame = { width: 800, height: 500 }
  const insets = { left: 200, right: 60, top: 16, bottom: 16 }
  const view = fitView(nodes, radii, measure, frame, insets)
  const screenX = (x) => (x - view.x) * view.zoom + frame.width / 2
  assert.ok(Math.abs(screenX(-50) - insets.left) < 0.01)
  assert.ok(screenX(350) <= frame.width - insets.right + 0.01)
})

test('no positions, no fit', () => {
  assert.equal(fitView([{ type: 'item' }], radii, measure, { width: 800, height: 500 }, { left: 0, right: 0, top: 0, bottom: 0 }), null)
})
