import { test, expect } from '@playwright/test'

// Site search (#39). "monorepo" is a published glossary term.

test('the header button opens search, which finds a known term and shares it in the URL', async ({ page }) => {
  await page.goto('/about')
  await page.getByRole('link', { name: 'Search', exact: true }).click()
  const box = page.getByRole('searchbox', { name: 'Search this site' })
  await expect(box).toBeFocused()

  await page.keyboard.type('monorepo')
  await expect(page.getByRole('heading', { level: 2, name: 'Glossary' })).toBeVisible()
  await expect(page.locator('main a[href="/glossary/monorepo"]')).toBeVisible()
  await expect(page.getByRole('status')).toHaveText(/^\d+ results? for “monorepo”$/)
  await expect(page).toHaveURL(/\/search\?q=monorepo$/)

  // Back leaves search in one step
  await page.goBack()
  await expect(page).toHaveURL(/\/about$/)
})

test('a nonsense term shows the no-results state, and Escape empties the box', async ({ page }) => {
  await page.goto('/search?q=zzzzqq')
  await expect(page.getByText('Nothing matches “zzzzqq”. Try fewer words')).toBeVisible()
  await page.getByRole('searchbox').press('Escape')
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await expect(page).toHaveURL(/\/search$/)
})

test('a failed index request says so', async ({ page }) => {
  await page.route(/\/data\/query\/.*glossaryTerm.*headline/, (route) => route.abort())
  await page.goto('/search?q=monorepo')
  await expect(page.getByText("Search didn't load. Try again")).toBeVisible()
})

test('/search is served with noindex, and no other page asks for the index', async ({ page, request }) => {
  const html = await (await request.get('/search')).text()
  expect(html).toContain('<meta name="robots" content="noindex, follow"')

  const requests: string[] = []
  page.on('request', (r) => requests.push(decodeURIComponent(r.url())))
  await page.goto('/about')
  await page.waitForLoadState('networkidle')
  expect(requests.filter((u) => u.includes('headline)'))).toEqual([])
})
