// Run: node --test apps/web/netlify/edge-functions/lib/consentRegion.test.mjs  (ST-293 Phase 2)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CONSENT_REQUIRED_COUNTRIES, regionFor, injectRegionMeta } from './consentRegion.js'

test('32 consent-required countries: EU 27, EEA 3, UK, Switzerland', () => {
  assert.equal(CONSENT_REQUIRED_COUNTRIES.size, 32)
})

test('EU, EEA, UK and Switzerland need consent', () => {
  for (const c of ['DE', 'FR', 'IE', 'NO', 'IS', 'LI', 'GB', 'CH']) assert.equal(regionFor(c), 'required', c)
})

test('elsewhere analytics is on by default', () => {
  for (const c of ['US', 'CA', 'AU', 'IN', 'BR', 'JP']) assert.equal(regionFor(c), 'optional', c)
})

test('unknown country fails closed', () => {
  for (const c of [undefined, null, '', '  ']) assert.equal(regionFor(c), 'required', String(c))
})

test('lowercase codes are matched', () => {
  assert.equal(regionFor('de'), 'required')
  assert.equal(regionFor('us'), 'optional')
})

test('meta tag goes before </head>', () => {
  assert.equal(
    injectRegionMeta('<html><head><title>x</title></head><body></body></html>', 'optional'),
    '<html><head><title>x</title><meta name="st-consent-region" content="optional"></head><body></body></html>',
  )
})

test('anything but optional is written as required', () => {
  assert.match(injectRegionMeta('<head></head>', 'nonsense'), /content="required"/)
})

test('HTML without </head> is unchanged', () => {
  assert.equal(injectRegionMeta('<p>fragment</p>', 'optional'), '<p>fragment</p>')
})
