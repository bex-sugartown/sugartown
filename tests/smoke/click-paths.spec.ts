import { test, expect, type Page } from '@playwright/test'
import { discoverFirstDetail } from './helpers/discover'
import { settle } from './helpers/settle'

// Click-path specs (ST-321 S4). Each one follows a reader's click from taxonomy, graph, nav or
// content to its destination and checks the state that should arrive with it. Slugs are found at
// run time, never hardcoded, so an unpublished item fails the spec's premise loudly instead of
// silently skipping it. Manual counterpart: docs/backlog/ST-321-*.md §Human QA Walkthrough.

type HubType = 'category' | 'project'

/** Click the most isolated connected hub of one type on the rendered graph; returns its slug. */
async function clickHub(page: Page, type: HubType): Promise<{ slug: string; label: string }> {
  const canvas = page.locator('canvas').first()
  await expect(canvas).toBeVisible()
  // The force layout needs to settle: wait until node positions stop moving.
  await expect
    .poll(
      async () => {
        const read = () =>
          page.evaluate(() => {
            let el: any = document.querySelector('canvas')
            while (el && !el.__graphData) el = el.parentElement
            if (!el?.__graphFitted) return ''
            const nodes = el?.__graphData?.nodes ?? []
            // Screen coordinates, so the zoom-to-fit that runs after the layout stops is settled too.
            return nodes
              .map((n: any) => {
                const c = el.__forceGraph.graph2ScreenCoords(n.x, n.y)
                return Math.round(c.x) + ',' + Math.round(c.y)
              })
              .join('|')
          })
        const a = await read()
        await page.waitForTimeout(800)
        return a !== '' && !a.includes('NaN') && a === (await read())
      },
      { timeout: 20_000, message: 'graph layout never settled' },
    )
    .toBe(true)

  await canvas.scrollIntoViewIfNeeded()
  const target = await page.evaluate((hubType) => {
    let el: any = document.querySelector('canvas')
    while (el && !el.__graphData) el = el.parentElement
    const fg = el.__forceGraph
    const { nodes, links } = el.__graphData
    // The most isolated hub of this type (largest distance to its nearest neighbour), so the click
    // cannot land on an item drawn on top of it. Hubs with no connections are not clickable targets.
    const linked = new Set<string>()
    for (const l of links) {
      if (l.kind !== 'membership') continue
      linked.add(typeof l.source === 'object' ? l.source.id : l.source)
      linked.add(typeof l.target === 'object' ? l.target.id : l.target)
    }
    const nearest = (h: any) =>
      Math.min(...nodes.filter((n: any) => n !== h).map((n: any) => Math.hypot(n.x - h.x, n.y - h.y)))
    const hubs = nodes.filter((n: any) => n.type === hubType && linked.has(n.id))
    hubs.sort((a: any, b: any) => nearest(b) - nearest(a))
    // Skip a hub drawn under the legend or the zoom buttons: the click would hit them, not the canvas.
    const canvasEl = document.querySelector('canvas')!
    const r = canvasEl.getBoundingClientRect()
    for (const hub of hubs) {
      const c = fg.graph2ScreenCoords(hub.x, hub.y)
      const x = r.left + c.x
      const y = r.top + c.y
      if (document.elementFromPoint(x, y) === canvasEl) {
        return { id: hub.id as string, label: hub.label as string, x, y }
      }
    }
    throw new Error(`no clickable ${hubType} hub on the graph`)
  }, type)

  await page.mouse.click(target.x, target.y)
  // The rail's "View <hub> →" link proves the click selected this hub (the label alone also matches nav items).
  const slug = target.id.slice(type.length + 1)
  const base = type === 'category' ? 'categories' : 'projects'
  await expect(page.locator(`a[href="/${base}/${slug}"]`).filter({ hasText: /^View/ })).toBeVisible()
  return { slug, label: target.label }
}

const itemCount = async (page: Page) => {
  const text = await page.getByText(/^\d+ ITEMS?$/).first().innerText()
  return Number(text.match(/\d+/)![0])
}

const activeView = (page: Page) =>
  page.locator('[aria-label="View"] [aria-pressed="true"], [aria-label="View"] [aria-checked="true"], [aria-label="View"] [aria-current]')

test('graph category hub, then List view: archive opens in list layout with the category filtered', async ({ page }) => {
  await page.goto('/library')
  await settle(page)
  const total = await itemCount(page)

  await page.goto('/knowledge-graph')
  const { slug } = await clickHub(page, 'category')
  const list = page.getByRole('link', { name: 'List view' })
  await expect(list).toHaveAttribute('href', `/library?category=${slug}&layout=list`)
  await list.click()

  await expect(page).toHaveURL(new RegExp(`/library\\?category=${slug}&layout=list`))
  await expect(page.locator(`input[type="checkbox"][name="category"][value="${slug}"]`).first()).toBeChecked()
  await expect(activeView(page).first()).toHaveAttribute('aria-label', 'List view')
  const filtered = await itemCount(page)
  expect(filtered).toBeGreaterThan(0)
  expect(filtered, 'the filter did not narrow the archive').toBeLessThan(total)
})

test('graph project hub, then Grid view: archive opens in grid layout with the project filtered', async ({ page }) => {
  await page.goto('/knowledge-graph')
  const { slug } = await clickHub(page, 'project')
  const grid = page.getByRole('link', { name: 'Grid view' })
  await expect(grid).toHaveAttribute('href', `/library?project=${slug}&layout=grid`)
  await grid.click()

  await expect(page).toHaveURL(new RegExp(`/library\\?project=${slug}&layout=grid`))
  await expect(page.locator(`input[type="checkbox"][name="project"][value="${slug}"]`).first()).toBeChecked()
  await expect(activeView(page).first()).toHaveAttribute('aria-label', 'Grid view')
  expect(await itemCount(page)).toBeGreaterThan(0)
})

test('an old ?view=graph archive link opens the knowledge graph page (#590)', async ({ page }) => {
  await page.goto('/library?view=graph')
  await expect(page).toHaveURL(/\/knowledge-graph$/)
  await page.goto('/nodes?view=graph')
  await expect(page).toHaveURL(/\/knowledge-graph\?type=node$/)
})

for (const [view, stored] of [['list', 'grid'], ['grid', 'list']]) {
  const name = view === 'list' ? 'List view' : 'Grid view'
  test(`graph view toggle with no node selected: ${name} opens in ${view} layout when ${stored} is stored (#383)`, async ({ page }) => {
    await page.goto('/knowledge-graph')
    await page.evaluate((layout) => sessionStorage.setItem('archive-layout-library', layout), stored)
    const link = page.getByRole('link', { name })
    await expect(link).toHaveAttribute('href', `/library?layout=${view}`)
    await link.click()

    await expect(page).toHaveURL(new RegExp(`/library\\?layout=${view}$`))
    await expect(activeView(page).first()).toHaveAttribute('aria-label', name)
    await settle(page)
    // Only the grid container carries data-layout; list renders a table instead.
    await expect(page.locator('[data-layout="grid"]')).toHaveCount(view === 'grid' ? 1 : 0)
  })
}

test('taxonomy chip on a detail page opens that taxonomy page with content on it', async ({ page }) => {
  const detail = await discoverFirstDetail(page, '/nodes', /^\/nodes\/[^/]+$/)
  await page.goto(detail)
  const chip = page.locator('main a[href^="/categories/"], main a[href^="/tags/"], main a[href^="/projects/"]').first()
  await expect(chip, `no taxonomy chip on ${detail}`).toBeVisible()
  const href = await chip.getAttribute('href')
  await chip.click()

  await expect(page).toHaveURL(new RegExp(`${href}$`))
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  await expect(page.getByText(/No content associated with this/i)).toHaveCount(0)
})

test('primary nav item opens its route', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('banner').getByRole('link', { name: 'Library', exact: true }).first().click()
  await expect(page).toHaveURL(/\/library$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
})

test('glossary term link opens the term page', async ({ page }) => {
  const term = await discoverFirstDetail(page, '/glossary', /^\/glossary\/[^/]+$/)
  await page.locator(`a[href="${term}"]`).first().click()
  await expect(page).toHaveURL(new RegExp(`${term}$`))
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
})

test('back button restores the filtered archive after opening a result', async ({ page }) => {
  const archive = '/library?category=governance&layout=list'
  await page.goto(archive)
  await settle(page)
  const result = page.locator('main a[href^="/articles/"], main a[href^="/nodes/"], main a[href^="/case-studies/"]').first()
  await expect(result).toBeVisible()
  await result.click()
  await expect(page).not.toHaveURL(/\/library/)

  await page.goBack()
  await expect(page).toHaveURL(new RegExp('/library\\?category=governance&layout=list'))
  await expect(page.locator('input[type="checkbox"][name="category"][value="governance"]').first()).toBeChecked()
  await expect(activeView(page).first()).toHaveAttribute('aria-label', 'List view')
})

test('choosing a layout drops a stale ?layout= from the address, so a reload keeps the choice', async ({ page }) => {
  await page.goto('/library?layout=list')
  await settle(page)
  await page.getByRole('button', { name: 'Grid view' }).click()
  await expect(page).not.toHaveURL(/layout=/)
  await page.reload()
  await settle(page)
  await expect(activeView(page).first()).toHaveAttribute('aria-label', 'Grid view')
})

test('glossary term chip on a category page opens a popover, Escape closes it and returns focus (#386)', async ({ page }) => {
  await page.goto('/categories/ai')
  await settle(page)
  const chip = page.locator('section:has-text("Glossary Terms") button[aria-expanded]').first()
  await expect(chip, 'no glossary term chip on /categories/ai').toBeVisible()
  await chip.click()
  const popover = page.getByRole('dialog').filter({ has: page.getByRole('link', { name: /Read full definition/ }) })
  await expect(popover).toBeVisible()
  await expect(popover.getByRole('link', { name: /Read full definition/ })).toBeFocused()
  const box = await popover.boundingBox()
  expect(box!.x, 'popover is cut off at the left edge').toBeGreaterThanOrEqual(0)
  await expect(chip).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(popover).toHaveCount(0)
  await expect(chip).toBeFocused()
  await chip.click()
  await popover.getByRole('link', { name: /Read full definition/ }).click()
  await expect(page).toHaveURL(/\/glossary\/[^/]+$/)
})

test('term popover stays inside a phone-width viewport (#386)', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } })
  const page = await ctx.newPage()
  await page.goto('/categories/ai')
  await settle(page)
  const chip = page.locator('section:has-text("Glossary Terms") button[aria-expanded]').first()
  await chip.click()
  const popover = page.getByRole('dialog').filter({ has: page.getByRole('link', { name: /Read full definition/ }) })
  const box = await popover.boundingBox()
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(375)
  await ctx.close()
})

// #612: the graph's dots are canvas pixels, so the name list is the keyboard route to them.
test('graph name list: a project is found, selected and opened with the keyboard', async ({ page }) => {
  await page.goto('/knowledge-graph')
  await page.getByRole('searchbox', { name: 'Filter by name' }).fill('Sugartown CMS')
  const name = page.getByRole('button', { name: 'Sugartown CMS', exact: true })
  await name.focus()
  await page.keyboard.press('Enter')
  await expect(name).toHaveAttribute('aria-pressed', 'true')
  const selected = page.getByRole('region', { name: 'Selected', exact: true })
  await expect(selected).toBeFocused()
  await expect(selected).toContainText('Sugartown CMS')
  await selected.getByRole('link', { name: /View project/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/projects\//)
})

// #699: the card link once stopped at the title, so the image looked clickable and did nothing.
test("a click on a card's image or its label opens the card's page", async ({ page }) => {
  await page.goto('/case-studies')
  const card = page.locator('article:has([class*="MediaLabel"])').first()
  const href = await card.locator('h3 a').getAttribute('href')
  for (const spot of [card.locator('img').first(), card.locator('[class*="MediaLabel"]').first()]) {
    // Clicked through the card, so Playwright scrolls it clear of the cookie bar first
    const [outer, box] = [(await card.boundingBox())!, (await spot.boundingBox())!]
    await card.click({ position: { x: box.x - outer.x + box.width / 2, y: box.y - outer.y + box.height / 2 } })
    await expect(page).toHaveURL(new RegExp(`${href}$`))
    await page.goBack()
    await expect(spot).toBeVisible()
  }
  const chip = card.locator('li a').first()
  const chipHref = await chip.getAttribute('href')
  await chip.click()
  await expect(page).toHaveURL(new RegExp(`${chipHref}$`))
})
