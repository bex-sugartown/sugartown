import { test, expect } from '@playwright/test'

// #351: a route chunk that fails to load shows the error fallback inside the page shell,
// not a blank root. The #350 reload-once flag is pre-set so the page does not reload first,
// which is the state the boundary exists for (the guard has already been spent).
test('a failed route chunk shows the fallback with the header, footer and a Home action', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('st-chunk-reload', '1'))
  // Every lazy page chunk fails; the homepage is in the entry bundle and still loads.
  await page.route(/\/assets\/(?!HomePage)[A-Za-z]+Page-[^/]*\.js$/, (route) => route.abort())

  await page.goto('/')
  await page.getByRole('banner').getByRole('link', { name: 'Library' }).click()

  await expect(page.getByRole('heading', { name: "This page didn't load" })).toBeVisible()
  await expect(page.getByRole('banner')).toBeVisible()
  await expect(page.getByRole('contentinfo')).toBeVisible()
  await expect(page.getByRole('main')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible()

  await page.getByRole('link', { name: 'Home', exact: true }).click()
  await expect(page.getByRole('heading', { name: "This page didn't load" })).toHaveCount(0)
})
