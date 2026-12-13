// validateNavItem is the one nav URL check: NavigationItem runs it in dev and
// `pnpm validate:urls` runs it on every nav doc (#354).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateNavItem, RESERVED_ROOT_SEGMENTS } from './routes.js'

test('code-routed sections pass: glossary index and exact platform routes', () => {
  for (const url of ['/glossary', '/platform', '/platform/governance', '/platform/design-system/registry']) {
    assert.equal(validateNavItem(url).valid, true, url)
  }
})

test('an unknown /platform path is not a route', () => {
  assert.equal(validateNavItem('/platform/no-such-page').valid, false)
})

test('archives, root pages, namespaced details and external links pass', () => {
  for (const url of ['/', '/articles', '/library', '/about', '/articles/x', '/glossary/x', '/tags/x', 'https://example.com']) {
    assert.equal(validateNavItem(url).valid, true, url)
  }
})

test('empty, trailing-slash and unknown two-segment URLs are reported', () => {
  assert.equal(validateNavItem(null).valid, false)
  assert.match(validateNavItem('/articles/').reason, /trailing slash/)
  assert.equal(validateNavItem('/not-a-namespace/x').valid, false)
})

test('reserved root segments cover namespaces, archives and taxonomy, but not page slugs', () => {
  for (const seg of ['articles', 'glossary', 'library', 'knowledge-graph', 'tags', 'series']) {
    assert.ok(RESERVED_ROOT_SEGMENTS.includes(seg), seg)
  }
  for (const seg of ['platform', 'about']) assert.ok(!RESERVED_ROOT_SEGMENTS.includes(seg), seg)
})
