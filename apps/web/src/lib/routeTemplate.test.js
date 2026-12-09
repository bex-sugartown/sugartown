import { test } from 'node:test'
import assert from 'node:assert/strict'
import { routeTemplate } from './routeTemplate.js'

test('fixed pages keep their path', () => {
  assert.equal(routeTemplate('/'), '/')
  assert.equal(routeTemplate('/articles'), '/articles')
  assert.equal(routeTemplate('/platform/governance'), '/platform/governance')
  assert.equal(routeTemplate('/platform/governance/'), '/platform/governance')
  assert.equal(routeTemplate('/glossary'), '/glossary')
})

test('detail pages report their namespace, not their slug', () => {
  assert.equal(routeTemplate('/articles/luxury-dot-com'), '/articles/:slug')
  assert.equal(routeTemplate('/people/bhead'), '/people/:slug')
  assert.equal(routeTemplate('/glossary/headless-cms'), '/glossary/:slug')
})

test('root pages and unknown paths never carry their own text', () => {
  assert.equal(routeTemplate('/about'), '/:slug')
  assert.equal(routeTemplate('/someone/typed/this'), '/:other')
  assert.equal(routeTemplate('/not-a-namespace/x'), '/:other')
  assert.equal(routeTemplate(''), '/')
  assert.equal(routeTemplate(undefined), '/')
})
