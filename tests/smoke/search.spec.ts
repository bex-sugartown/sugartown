import { test, expect } from '@playwright/test'

// Site search (#39). "monorepo" is a published glossary term.
//
// Answers are on only in a build made with a key. To run the answer tests, any value will do, because
// they reply in the server's place: SITE_ANSWERS_KEY=test pnpm test:smoke search
const ON = Boolean(process.env.SITE_ANSWERS_KEY)

test('the header button opens search, which finds a known term and shares it in the URL', async ({ page }) => {
  await page.goto('/about')
  await page.getByRole('link', { name: 'Search', exact: true }).click()
  const box = page.getByRole('searchbox', { name: ON ? 'Search, or ask a question' : 'Search this site' })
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

test('a query too long to ask is cut, typed or from the URL', async ({ page }) => {
  await page.goto(`/search?q=${'a'.repeat(350)}`)
  await expect(page.getByRole('searchbox')).toHaveValue('a'.repeat(300))
})

test('with answers off there is no Ask button, and Enter sends nothing', async ({ page }) => {
  test.skip(ON, 'this build has answers on')
  const asked: string[] = []
  page.on('request', (r) => { if (r.url().includes('/api/answer')) asked.push(r.url()) })
  await page.goto('/search?q=monorepo')
  await expect(page.getByRole('heading', { level: 2, name: 'Glossary' })).toBeVisible()
  await page.getByRole('searchbox').press('Enter')
  await expect(page.getByRole('button', { name: 'Ask' })).toHaveCount(0)
  await expect(page.getByText('AI answer')).toHaveCount(0)
  expect(asked).toEqual([])
})

test.describe('answers', () => {
  test.skip(!ON, 'this build has answers off')
  const REPLY = {
    covered: true,
    sentences: [{ text: 'It holds many packages.', cites: [1] }],
    sources: [{ title: 'Monorepo', type: 'Glossary Term', href: '/glossary/monorepo' }],
  }

  test('Ask sends the question once, cites its source, and editing removes the answer', async ({ page }) => {
    const asked: unknown[] = []
    await page.route('**/api/answer', (route) => { asked.push(route.request().postDataJSON()); return route.fulfill({ json: REPLY }) })
    await page.goto('/search')
    const box = page.getByRole('searchbox')
    await box.fill('monorepo')
    await expect(page.getByRole('status')).toHaveText(/results? for/)
    expect(asked).toEqual([])
    await page.getByRole('button', { name: 'Ask' }).click()
    await expect(page.getByText('It holds many packages.')).toBeVisible()
    await box.press('Enter')
    expect(asked).toEqual([{ question: 'monorepo' }])

    const panel = page.getByRole('note')
    await expect(panel.getByRole('link', { name: 'Monorepo' })).toHaveAttribute('href', '/glossary/monorepo')
    await panel.locator('a[role="doc-noteref"]').click()
    await expect(page).toHaveURL(/#st-citation-answer-1$/)
    await expect(panel).toBeVisible()
    await expect(box).not.toBeFocused()

    await box.fill('monorepos')
    await expect(panel).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 2, name: 'Glossary' })).toBeVisible()
  })

  test('only an answer a model wrote is called AI', async ({ page }) => {
    let kind = 'definition'
    await page.route('**/api/answer', (route) => route.fulfill({ json: { ...REPLY, kind } }))
    await page.goto('/search?q=monorepo')
    const panel = page.getByRole('note')
    for (const [next, line] of [
      ['definition', "Copied from this site's glossary. No AI wrote it."],
      ['list', 'Counted from the pages published here. No AI wrote it.'],
      ['written', 'Written by AI from the pages listed here.'],
    ]) {
      kind = next
      await page.getByRole('button', { name: 'Ask' }).click()
      await expect(panel).toContainText(line)
      await expect(panel.getByText('AI answer')).toHaveCount(next === 'written' ? 1 : 0)
      await page.getByRole('searchbox').fill(`monorepo ${next}`)
      await expect(panel).toHaveCount(0)
    }
  })

  test('a failed answer says so, keeps the results, and can be asked again', async ({ page }) => {
    let calls = 0
    await page.route('**/api/answer', (route) => (++calls === 1 ? route.fulfill({ status: 502, json: {} }) : route.fulfill({ json: { covered: false } })))
    await page.goto('/search?q=monorepo')
    await page.getByRole('button', { name: 'Ask' }).click()
    await expect(page.getByText("The answer didn't come through.")).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Glossary' })).toBeVisible()
    await page.getByRole('button', { name: 'Ask' }).click()
    await expect(page.getByText("This site doesn't cover that.")).toBeVisible()
  })

  test('an answer to an edited question never appears', async ({ page }) => {
    await page.route('**/api/answer', async (route) => {
      await new Promise((done) => setTimeout(done, 800))
      await route.fulfill({ json: REPLY }).catch(() => {})
    })
    await page.goto('/search?q=monorepo')
    await page.getByRole('button', { name: 'Ask' }).click()
    await expect(page.getByText('Reading the site')).toBeVisible()
    await page.getByRole('searchbox').fill('tokens')
    await page.waitForTimeout(1200)
    await expect(page.getByRole('note')).toHaveCount(0)
  })
})
