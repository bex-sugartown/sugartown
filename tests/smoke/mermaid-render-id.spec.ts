import { test, expect } from '@playwright/test'

/**
 * #331: Mermaid draws into the first element on the page that has the render's
 * id. When two back-to-back renders of one diagram shared an id, the second drew
 * into the first one's SVG and returned an empty frame. The id used to come from
 * the clock, so freezing the clock makes the collision certain instead of rare.
 * Needs a page with a single diagram: a second one would render in between.
 */
test('a diagram rendered twice in the same millisecond is not blank', async ({ page }) => {
  await page.addInitScript(() => {
    const now = Date.now()
    Date.now = () => now
  })
  await page.goto('/platform/monorepo')

  const diagram = page.locator('section [role="img"]')
  await expect(diagram).toHaveCount(1)
  await expect(diagram.locator('svg')).toBeVisible()

  // Two theme changes in a row queue two renders. Mark the current SVG so the
  // assertion waits for its replacement.
  await page.evaluate(async () => {
    document.querySelector('section [role="img"] svg')?.setAttribute('data-stale', '')
    const root = document.documentElement
    const theme = root.getAttribute('data-theme') ?? ''
    root.setAttribute('data-theme', `${theme}-probe`)
    await new Promise((resolve) => setTimeout(resolve, 0))
    root.setAttribute('data-theme', theme)
  })
  await expect(diagram.locator('svg[data-stale]')).toHaveCount(0)
  await page.waitForTimeout(1000)

  expect(await diagram.locator('g.node').count()).toBeGreaterThan(0)
})
