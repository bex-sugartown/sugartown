import { test, expect, type Page } from '@playwright/test'
import { settle } from './helpers/settle'

// #507: content in a closed panel must not take keyboard focus. #509: every navigation region has a name.

/** How many of the matched elements accept focus, and how many were matched. */
const focusable = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((els) => ({
    total: els.length,
    took: els.filter((el) => {
      ;(el as HTMLElement).focus()
      return document.activeElement === el
    }).length,
  }))

test('closed menu Drawer and its closed sub-menus take no focus', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await settle(page)
  const controls = '[role="dialog"] a[href], [role="dialog"] button'

  const closed = await focusable(page, controls)
  expect(closed.total).toBeGreaterThan(0)
  expect(closed.took).toBe(0)

  await page.locator('header button[aria-label*="menu" i]').first().click()
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Close' })).toBeFocused()
  const toggles = await focusable(page, '[role="dialog"] button[aria-expanded="false"]')
  expect(toggles.took).toBe(toggles.total)

  const inner = '[role="dialog"] [class*="accordionInner"] a'
  const hidden = await focusable(page, inner)
  expect(hidden.total).toBeGreaterThan(0)
  expect(hidden.took).toBe(0)

  await page.getByRole('dialog').locator('button[aria-expanded="false"]').first().click()
  await expect.poll(async () => (await focusable(page, inner)).took).toBeGreaterThan(0)

  // An expanded sub-menu must not stay reachable once the Drawer around it closes.
  await page.keyboard.press('Escape')
  await expect.poll(async () => (await focusable(page, controls)).took).toBe(0)
})

test('closed Accordion panels take no focus', async ({ page }) => {
  await page.goto('/ai-ethics')
  await settle(page)
  const links = await focusable(page, '[class*="Accordion-module__panelInner"] a')
  expect(links.total).toBeGreaterThan(0)
  expect(links.took).toBe(0)
})

test('every navigation region on a platform page is named and none is nested', async ({ page }) => {
  await page.goto('/platform/governance')
  await settle(page)
  const navs = await page.locator('nav').evaluateAll((els) =>
    els.map((el) => ({ name: el.getAttribute('aria-label'), nested: !!el.parentElement?.closest('nav') })),
  )
  expect(navs.length).toBeGreaterThan(1)
  expect(navs.filter((n) => !n.name || n.nested)).toEqual([])
})

test('a side-menu link to another platform page does not reload the site', async ({ page }) => {
  await page.goto('/platform/governance')
  await settle(page)
  await page.evaluate(() => { (window as any).__sameDocument = true })
  await page.getByRole('navigation', { name: 'Platform' }).getByRole('link', { name: 'Build pipeline' }).click()
  await expect(page).toHaveURL(/\/platform\/monorepo#build-pipeline$/)
  expect(await page.evaluate(() => (window as any).__sameDocument)).toBe(true)

  // The registry page has none of the watched sections, so the menu must not keep the last one marked.
  const menu = page.getByRole('navigation', { name: 'Platform' })
  await expect(menu.locator('[aria-current="location"]')).toHaveCount(1)
  await menu.getByRole('link', { name: 'Component registry' }).click()
  await expect(menu.locator('[aria-current="location"]')).toHaveText('Component registry')
})
