import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'

globalThis.document = { body: { style: { overflow: '' } } }
const { lockBodyScroll, unlockBodyScroll } = await import('./useBodyScrollLock.js')

beforeEach(() => { document.body.style.overflow = '' })

test('one lock sets hidden and its unlock restores the previous value', () => {
  document.body.style.overflow = 'auto'
  lockBodyScroll()
  assert.equal(document.body.style.overflow, 'hidden')
  unlockBodyScroll()
  assert.equal(document.body.style.overflow, 'auto')
})

test('drawer closing first leaves the page locked under an open lightbox (#338)', () => {
  lockBodyScroll() // lightbox
  lockBodyScroll() // drawer
  unlockBodyScroll() // drawer closes or unmounts
  assert.equal(document.body.style.overflow, 'hidden')
  unlockBodyScroll() // lightbox closes
  assert.equal(document.body.style.overflow, '')
})

test('an extra unlock does nothing', () => {
  unlockBodyScroll()
  document.body.style.overflow = 'scroll'
  unlockBodyScroll()
  assert.equal(document.body.style.overflow, 'scroll')
})
