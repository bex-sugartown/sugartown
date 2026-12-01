// Run: pnpm --filter web test:unit (node's built-in runner; no extra dependency).
// ST-293 Phase 1: landing-page campaign parameters reach GA when consent comes on a later page.
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { campaignQuery, pageLocationWithCampaign } = await import('./consent.js')

test('campaignQuery keeps only campaign parameters', () => {
  assert.equal(
    campaignQuery('?utm_source=linkedin&utm_campaign=launch&ref=x&gclid=abc'),
    'utm_source=linkedin&utm_campaign=launch',
  )
})

test('campaignQuery is empty when the URL has no campaign', () => {
  assert.equal(campaignQuery('?ref=x'), '')
  assert.equal(campaignQuery(''), '')
})

test('accept on a later page: the landing campaign is added', () => {
  assert.equal(
    pageLocationWithCampaign('https://sugartown.io/articles/x', 'utm_source=linkedin&utm_campaign=launch'),
    'https://sugartown.io/articles/x?utm_source=linkedin&utm_campaign=launch',
  )
})

test('existing query parameters are kept', () => {
  assert.equal(
    pageLocationWithCampaign('https://sugartown.io/library?tag=cms', 'utm_source=medium'),
    'https://sugartown.io/library?tag=cms&utm_source=medium',
  )
})

test('accept on the landing page: the URL is unchanged', () => {
  const href = 'https://sugartown.io/?utm_source=linkedin'
  assert.equal(pageLocationWithCampaign(href, 'utm_source=linkedin'), href)
})

test('a newer campaign in the current URL wins over the landing one', () => {
  const href = 'https://sugartown.io/?utm_source=email'
  assert.equal(pageLocationWithCampaign(href, 'utm_source=linkedin'), href)
})

test('no landing campaign: the URL is unchanged', () => {
  assert.equal(pageLocationWithCampaign('https://sugartown.io/about', ''), 'https://sugartown.io/about')
})
