import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseRegistryMd, componentSections } from './registryParser.js'
import { REGISTRY_STORY } from './registryStory.js'

const raw = readFileSync(new URL('../../../../docs/conventions/component-registry.md', import.meta.url), 'utf8')

test('every registry section has a line in the story, in the same order', () => {
  const headings = componentSections(parseRegistryMd(raw)).map((s) => s.heading)
  assert.deepEqual(headings, Object.keys(REGISTRY_STORY))
})

test('retired rows are left out of the live count, and ids are link-safe', () => {
  const md = '# R\n\n## Two words\n\n| Component | Notes |\n|---|---|\n| A | x |\n| ~~B~~ | y |\n| C | z |\n\n## Token files\n\n| File | Role |\n|---|---|\n| a | b |\n'
  const [section, ...rest] = componentSections(parseRegistryMd(md))
  assert.equal(rest.length, 0)
  assert.equal(section.id, 'two-words')
  assert.equal(section.liveCount, 2)
  assert.equal(section.retiredCount, 1)
})
