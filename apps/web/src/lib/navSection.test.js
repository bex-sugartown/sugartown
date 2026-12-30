import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getActiveNavIndex, navAriaCurrent } from './navSection.js'

const link = (url) => ({ link: { url } })
const items = [
  { ...link('/platform'), children: [link('/platform/cms')] },
  { ...link('/case-studies'), children: [link('/case-studies')] },
  { ...link('/library'), children: [link('/knowledge-graph'), link('/articles'), link('/case-studies')] },
]

test('marks the menu that lists the page or its section', () => {
  assert.equal(getActiveNavIndex(items, '/knowledge-graph'), 2)
  assert.equal(getActiveNavIndex(items, '/articles'), 2)
  assert.equal(getActiveNavIndex(items, '/articles/some-article'), 2)
  assert.equal(getActiveNavIndex(items, '/platform/cms'), 0)
})

test('a page in two menus marks the first one only', () => {
  assert.equal(getActiveNavIndex(items, '/case-studies'), 1)
  assert.equal(getActiveNavIndex(items, '/case-studies/acme/'), 1)
})

test('a page in no menu marks nothing', () => {
  assert.equal(getActiveNavIndex(items, '/'), -1)
  assert.equal(getActiveNavIndex(items, '/articles-old'), -1)
})

test('aria-current tells the exact page from the section', () => {
  assert.equal(navAriaCurrent('/library', '/library', true), 'page')
  assert.equal(navAriaCurrent('/library', '/articles', true), 'true')
  assert.equal(navAriaCurrent('/library', '/about', false), undefined)
})
