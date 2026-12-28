import { test, expect } from '@playwright/test'

// #157: the governance roadmap is a short preview with a way out to the full list,
// not the whole board in a scrolling box.
test('governance roadmap previews at most five issues and links to the full list', async ({ page }) => {
  await page.goto('/platform/governance#roadmap')
  const roadmap = page.locator('#roadmap')
  await expect(roadmap.getByRole('link', { name: /See all \d+ open issues on GitHub/ })).toHaveAttribute(
    'href',
    /\/sugartown\/issues\?q=is%3Aopen$/,
  )
  const rows = roadmap.locator('ul a')
  const count = await rows.count()
  // An empty queue is a valid state: the page says so instead of drawing rows.
  if (count === 0) await expect(roadmap.getByText('Nothing in progress or on deck')).toBeVisible()
  expect(count).toBeLessThanOrEqual(5)
  for (const row of await rows.all()) await expect(row).toHaveAttribute('href', /\/sugartown\/issues\/\d+$/)
})
