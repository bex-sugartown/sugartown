import {test} from 'node:test'
import assert from 'node:assert/strict'
import prefixes from './route-prefixes.json' with {type: 'json'}
import {pathFor, planRedirect, redirectDraftId, draftRedirect} from './index.js'
import {getCanonicalPath, TYPE_NAMESPACES, TAXONOMY_NAMESPACES} from '../../../web/src/lib/routes.js'

test('route-prefixes.json agrees with routes.js for every routed type', () => {
  for (const type of Object.keys(prefixes)) {
    assert.equal(pathFor(type, 'x'), getCanonicalPath({docType: type, slug: 'x'}), type)
  }
})

test('every slugged type in routes.js is in route-prefixes.json (project has no slug)', () => {
  const routed = [...Object.keys(TYPE_NAMESPACES), ...Object.keys(TAXONOMY_NAMESPACES)].filter((t) => t !== 'project')
  for (const type of routed) assert.ok(type in prefixes, `${type} is routed but missing from route-prefixes.json`)
})

test('planRedirect drafts a 301 from the old route to the new one', () => {
  const p = planRedirect({_id: 'abc', _type: 'article', oldSlug: 'old-one', newSlug: 'new-one'}, '2026-12-16')
  assert.equal(p._type, 'redirect')
  assert.equal(p.fromPath, '/articles/old-one')
  assert.equal(p.toPath, '/articles/new-one')
  assert.equal(p.statusCode, 301)
  assert.equal(p.isActive, true)
  assert.match(p.notes, /article abc renamed/)
  assert.match(p.notes, /2026-12-16/)
  assert.equal(p._id, 'drafts.redirect-articles-old-one')
})

test('planRedirect handles root pages', () => {
  const p = planRedirect({_id: 'p', _type: 'page', oldSlug: 'about-me', newSlug: 'about'})
  assert.equal(p.fromPath, '/about-me')
  assert.equal(p.toPath, '/about')
})

test('planRedirect returns null for an unrouted type, a first slug, or no change', () => {
  assert.equal(planRedirect({_id: 'a', _type: 'redirect', oldSlug: 'a', newSlug: 'b'}), null)
  assert.equal(planRedirect({_id: 'a', _type: 'article', oldSlug: null, newSlug: 'b'}), null)
  assert.equal(planRedirect({_id: 'a', _type: 'article', oldSlug: 'a', newSlug: ''}), null)
  assert.equal(planRedirect({_id: 'a', _type: 'article', oldSlug: 'a', newSlug: 'a'}), null)
})

test('redirectDraftId is stable for one fromPath', () => {
  assert.equal(redirectDraftId('/articles/old-one'), redirectDraftId('/articles/old-one'))
})

const fakeClient = (count) => {
  const created = []
  return {
    created,
    async fetch() {
      return count
    },
    async createIfNotExists(doc) {
      created.push(doc)
      return doc
    },
  }
}

test('draftRedirect creates one draft, and none when a redirect with that fromPath exists', async () => {
  const change = {_id: 'a', _type: 'article', oldSlug: 'old', newSlug: 'new'}
  const fresh = fakeClient(0)
  assert.equal((await draftRedirect(fresh, change)).created, true)
  assert.equal(fresh.created.length, 1)
  const dup = fakeClient(1)
  assert.equal((await draftRedirect(dup, change)).created, false)
  assert.equal(dup.created.length, 0)
})
