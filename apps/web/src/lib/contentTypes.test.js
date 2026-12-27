import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TYPE_NAMESPACES, TAXONOMY_NAMESPACES, SITEMAP_TYPES } from './contentTypes.js'
import { getArchivePath, getCanonicalPath } from './routes.js'
import { sitemapQuery, pageBySlugQuery } from './queries.js'

// The published URLs. A change here breaks live links, so it needs a redirect.
test('namespaces are the published URL prefixes', () => {
  assert.deepEqual(TYPE_NAMESPACES, {
    article: 'articles', caseStudy: 'case-studies', releaseNote: 'releases', node: 'nodes',
    glossaryTerm: 'glossary', series: 'series',
  })
  assert.deepEqual(TAXONOMY_NAMESPACES, {
    project: 'projects', category: 'categories', tag: 'tags', person: 'people', tool: 'tools',
  })
})

test('only archived types have an archive path', () => {
  assert.equal(getArchivePath('releaseNote'), '/releases')
  for (const type of ['page', 'series', 'glossaryTerm', 'tag', 'nope']) assert.equal(getArchivePath(type), null, type)
})

test('the sitemap lists glossary terms and leaves out series', () => {
  assert.ok(SITEMAP_TYPES.includes('glossaryTerm'))
  assert.ok(!SITEMAP_TYPES.includes('series'))
  assert.ok(sitemapQuery.includes(JSON.stringify(SITEMAP_TYPES)))
})

test('a link to a node resolves in GROQ to the same path the app builds', () => {
  const prefix = getCanonicalPath({ docType: 'node', slug: 'x' }).replace(/x$/, '')
  assert.ok(pageBySlugQuery.includes(`"node" => "${prefix}"`))
  assert.ok(!pageBySlugQuery.includes('/knowledge-graph/'))
})
