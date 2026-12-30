import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { TYPE_NAMESPACES, TAXONOMY_NAMESPACES, SITEMAP_TYPES, SERIES_PARTS } from './contentTypes.js'
import { getArchivePath, getCanonicalPath, archiveSlugForPath, RESERVED_ROOT_SEGMENTS } from './routes.js'
import { sitemapQuery, linkItemUrlExpr } from './queries.js'

// The published URLs. A change here breaks live links, so it needs a redirect.
test('namespaces are the published URL prefixes', () => {
  assert.deepEqual(TYPE_NAMESPACES, {
    article: 'articles', caseStudy: 'case-studies', releaseNote: 'platform/releases', node: 'nodes',
    glossaryTerm: 'glossary', series: 'series',
  })
  assert.deepEqual(TAXONOMY_NAMESPACES, {
    project: 'projects', category: 'categories', tag: 'tags', person: 'people', tool: 'tools',
  })
})

test('only archived types have an archive path', () => {
  assert.equal(getArchivePath('releaseNote'), '/platform/releases')
  for (const type of ['page', 'series', 'glossaryTerm', 'tag', 'nope']) assert.equal(getArchivePath(type), null, type)
})

test('the sitemap lists glossary terms and series, but no series without parts', () => {
  assert.ok(SITEMAP_TYPES.includes('glossaryTerm'))
  assert.ok(SITEMAP_TYPES.includes('series'))
  assert.ok(sitemapQuery.includes(`_type != "series" || count(${SERIES_PARTS}) > 0`))
  assert.ok(sitemapQuery.includes(JSON.stringify(SITEMAP_TYPES)))
})

// Studio is TypeScript in another package, so read the list as text.
const studioTargets = [
  ...readFileSync(new URL('../../../studio/schemas/objects/internalLinkTargets.ts', import.meta.url), 'utf8')
    .matchAll(/\{type: '(\w+)'\}/g),
].map((m) => m[1])

test('every type a Studio link can pick resolves in GROQ to the path the app builds', () => {
  for (const type of ['series', 'tag', 'category', 'person', 'tool', 'project']) assert.ok(studioTargets.includes(type), type)
  const expr = linkItemUrlExpr('link.')
  for (const type of studioTargets) {
    const inGroq = expr.match(new RegExp(`_type == "${type}" => "([^"]+)"`))?.[1] ?? ''
    assert.equal(`/${inGroq}x`, getCanonicalPath({ docType: type, slug: 'x' }), type)
  }
})

test('release notes live under /platform, and their archive page keeps the slug "releases" (#613)', () => {
  assert.equal(getCanonicalPath({ docType: 'releaseNote', slug: 'v1' }), '/platform/releases/v1')
  assert.equal(getCanonicalPath({ docType: 'archivePage', slug: 'releases' }), '/platform/releases')
  assert.equal(getCanonicalPath({ docType: 'archivePage', slug: 'articles' }), '/articles')
  assert.equal(archiveSlugForPath('/platform/releases'), 'releases')
  assert.ok(RESERVED_ROOT_SEGMENTS.includes('releases'))
  assert.ok(!RESERVED_ROOT_SEGMENTS.includes('platform'))
})
