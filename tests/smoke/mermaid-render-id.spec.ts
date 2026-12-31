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

  // Two theme changes in a row queue two renders. Read the diagram only once both
  // have been put on the page: a blank second render replaces a good first one.
  const nodes = await page.evaluate(async () => {
    const container = document.querySelector('section [role="img"]') as HTMLElement
    const root = document.documentElement
    const theme = root.getAttribute('data-theme') ?? ''
    const bothRendered = new Promise<void>((resolve) => {
      let inserted = 0
      new MutationObserver((records) => {
        inserted += records.filter((r) => r.addedNodes.length > 0).length
        if (inserted >= 2) resolve()
      }).observe(container, { childList: true })
    })
    root.setAttribute('data-theme', `${theme}-probe`)
    await new Promise((resolve) => setTimeout(resolve, 0))
    root.setAttribute('data-theme', theme)
    await bothRendered
    return container.querySelectorAll('g.node').length
  })

  expect(nodes).toBeGreaterThan(0)
})

/**
 * #671: the reduced-motion rule in globals.css once gave every element a 0.01ms transition, so Mermaid
 * measured its boxes before they resized: a blank diagram 16,000 units wide.
 */
test('a diagram is the same size with reduced motion on', async ({ browser }) => {
  const viewBoxes = await Promise.all((['reduce', 'no-preference'] as const).map(async (reducedMotion) => {
    const page = await browser.newPage({ reducedMotion })
    await page.goto('/platform/monorepo')
    const svg = page.locator('section [role="img"] svg')
    await svg.waitFor()
    const viewBox = await svg.getAttribute('viewBox')
    await page.close()
    return viewBox
  }))
  expect(viewBoxes[0]).toBe(viewBoxes[1])
})
