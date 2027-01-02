import { test, expect, type Page } from '@playwright/test'
import { settle } from './helpers/settle'

// #672: the phone header keeps its theme switch, and the menu lists each page once.
for (const width of [320, 375, 767]) {
  test(`header at ${width}px has search, theme and menu buttons beside the logo`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.goto('/')
    await settle(page)
    const header = page.locator('header').first()
    await expect(header.getByRole('button', { name: /^Switch to/ })).toBeVisible()
    await expect(header.getByRole('button', { name: 'Open menu' })).toBeVisible()
    const logo = await header.getByRole('img').first().boundingBox()
    const search = await header.getByRole('link', { name: 'Search' }).boundingBox()
    expect(search!.x).toBeGreaterThan(logo!.x + logo!.width)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })
}

test('the links at the foot of the menu do not repeat its main items', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await settle(page)
  await page.getByRole('button', { name: 'Open menu' }).click()
  const hrefs = (name: string) =>
    page.locator(`[role="dialog"] a[class*="${name}"]`).evaluateAll((els) => els.map((el) => el.getAttribute('href')))
  const main = await hrefs('_navItem_')
  const foot = await hrefs('_footerLink_')
  expect(main.length).toBeGreaterThan(0)
  expect(foot.length).toBeGreaterThan(0)
  expect(foot.filter((href) => main.includes(href))).toEqual([])
})

// #673: the knowledge graph on a phone.
const openGraph = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: 812 })
  await page.goto('/knowledge-graph')
  await settle(page)
  await expect(page.locator('canvas').first()).toBeVisible()
}

test('on a phone the graph panel scrolls with the page, not on its own', async ({ page }) => {
  await openGraph(page, 375)
  // The longest list, so a height limit would show
  await page.getByRole('button', { name: /^Nodes/ }).last().click()
  const scrollers = await page.locator('#graph-find').evaluate((el) => {
    const found: string[] = []
    for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(box).overflowY)) found.push(box.className)
    }
    return found
  })
  expect(scrollers).toEqual([])
})

test('enlarged on a phone, the graph is full width and its panel is a drawer', async ({ page }) => {
  await openGraph(page, 375)
  await page.getByRole('button', { name: 'Fullscreen' }).click()
  const full = page.getByRole('dialog', { name: 'Knowledge graph fullscreen' })
  await expect.poll(async () => (await full.locator('canvas').boundingBox())?.width).toBe(375)
  // At 600px the filter row is one line, so a button row held in place from above would cover the graph
  await page.setViewportSize({ width: 600, height: 812 })
  await expect.poll(async () => (await full.locator('canvas').boundingBox())?.width).toBe(600)
  const button = await full.getByRole('button', { name: 'Find in graph' }).boundingBox()
  expect(button!.y + button!.height).toBeLessThan((await full.locator('canvas').boundingBox())!.y)
  await page.setViewportSize({ width: 375, height: 812 })

  const drawer = page.getByRole('dialog', { name: 'Graph details' })
  await expect(drawer).toBeHidden()
  await full.getByRole('button', { name: 'Find in graph' }).click()
  await expect(drawer).toBeVisible()
  await drawer.locator('li button').first().click()
  await expect(drawer.getByRole('link', { name: /^View project/ })).toBeVisible()

  // The first Escape closes the drawer, the second the enlarged graph
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(full).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(full).toBeHidden()
})

test('choosing a dot on the enlarged phone graph opens its details', async ({ page }) => {
  await openGraph(page, 375)
  await page.getByRole('button', { name: 'Fullscreen' }).click()
  const canvas = page.getByRole('dialog', { name: 'Knowledge graph fullscreen' }).locator('canvas')
  await expect(canvas).toBeVisible()
  type Dot = { id: string; x: number; y: number }
  /** Where a project dot is on the screen (the one with `id`, or any); null if something covers it. */
  const findDot = (id?: string) =>
    canvas.evaluate((el, wanted): Dot | null => {
      let holder: any = el
      while (holder && !holder.__graphData) holder = holder.parentElement
      if (!holder?.__graphFitted) return null
      const box = el.getBoundingClientRect()
      for (const node of holder.__graphData.nodes) {
        if (node.type !== 'project' || node.x == null || (wanted && node.id !== wanted)) continue
        const at = holder.__forceGraph.graph2ScreenCoords(node.x, node.y)
        const x = Math.round(box.left + at.x)
        const y = Math.round(box.top + at.y)
        if (document.elementFromPoint(x, y) === el) return { id: node.id, x, y }
      }
      return null
    }, id)
  /** Click the dot once it is still. The graph fits itself to the frame when its layout stops, so look each time. */
  const clickDot = async (id?: string) => {
    let dot: Dot | null = null
    await expect
      .poll(async () => {
        const before = await findDot(id)
        await page.waitForTimeout(600)
        dot = await findDot(id)
        return dot !== null && JSON.stringify(dot) === JSON.stringify(before)
      }, { timeout: 20_000, message: 'graph layout never settled' })
      .toBe(true)
    await page.mouse.click(dot!.x, dot!.y)
    return dot!.id
  }

  const drawer = page.getByRole('dialog', { name: 'Graph details' })
  const id = await clickDot()
  await expect(drawer).toBeVisible()

  // The same dot again brings its details back
  await drawer.getByRole('button', { name: 'Close' }).click()
  await expect(drawer).toBeHidden()
  await clickDot(id)
  await expect(drawer.getByRole('link', { name: /^View project/ })).toBeVisible()
})

test('on a wide screen the enlarged graph keeps its side panel', async ({ page }) => {
  await openGraph(page, 1280)
  await page.getByRole('button', { name: 'Fullscreen' }).click()
  await expect(page.locator('#graph-find-fullscreen')).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Graph details' })).toHaveCount(0)
})
