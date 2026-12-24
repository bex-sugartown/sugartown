import { test, expect } from '@playwright/test'

// #482: SeoHead renders nothing, so it has no story; this is its check. The served HTML already
// carries a title and description (prerender-index-routes.spec.ts), so a page load proves nothing
// about SeoHead. A client-side navigation does: only SeoHead changes the head then.
test('SeoHead writes the title and description on a client-side navigation', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  const description = () => page.locator('meta[name="description"]').first().getAttribute('content')
  const homeTitle = await page.title()
  const homeDescription = await description()

  // A reload would clear this marker and make the test pass on the prerendered head.
  await page.evaluate(() => { (window as any).__sameDocument = true })
  // The footer link: the header's two copies sit in closed menus.
  await page.locator('footer a[href="/articles"]').click()
  await expect(page).toHaveURL(/\/articles$/)

  await expect.poll(() => page.title(), { message: 'title' }).not.toBe(homeTitle)
  await expect(page).toHaveTitle(/articles/i)
  // A changed, non-empty description: the cleanup on leaving a page blanks the old one.
  await expect
    .poll(async () => {
      const d = (await description()) ?? ''
      return d.length > 20 && d !== homeDescription
    }, { message: 'description changed and is not empty' })
    .toBe(true)
  expect(await page.evaluate(() => (window as any).__sameDocument)).toBe(true)
})
