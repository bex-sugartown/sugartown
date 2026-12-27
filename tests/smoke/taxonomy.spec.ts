import { test, expect, type Page } from '@playwright/test'

/** Answers one Sanity query with a fixed result, so the test does not depend on published content. */
async function stubQuery(page: Page, marker: string, result: unknown) {
  await page.route(/apicdn\.sanity\.io|api\.sanity\.io/, async (route) => {
    const query = new URL(route.request().url()).searchParams.get('query') ?? ''
    if (!query.includes(marker)) return route.fallback()
    await route.fulfill({ json: { result, ms: 1, query: '' }, headers: { 'access-control-allow-origin': '*' } })
  })
}

const PEOPLE_QUERY = '*[_type == "person" && defined(slug.current)] | order(name asc)'
const person = (slug: string, name: string) => ({ _id: slug, slug, name, image: null, count: 2, latest: '2026-11-14' })

// #397: the published person count decides whether /people is a list or goes to the one profile.
test('/people goes to the profile while one person is published, and Back skips /people', async ({ page }) => {
  await stubQuery(page, PEOPLE_QUERY, [person('bex', 'Becky Alice Head')])
  await page.goto('/categories')
  await expect(page.getByRole('heading', { level: 1, name: 'Categories' })).toBeVisible()
  await page.evaluate(() => {
    window.history.pushState({}, '', '/people')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  await expect(page).toHaveURL(/\/people\/bex$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/categories$/)
})

test('/people lists people, under Library, once two are published', async ({ page }) => {
  await stubQuery(page, PEOPLE_QUERY, [person('bex', 'Becky Alice Head'), person('example', 'Example Person')])
  await page.goto('/people')
  const main = page.getByRole('main')
  await expect(main.getByRole('link', { name: /Example Person/ })).toHaveAttribute('href', '/people/example')
  await expect(main.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link')).toHaveText([/Library/])
  await expect(page).toHaveURL(/\/people$/)
})

// Route: /categories/governance (TaxonomyDetailPage). Real category with 18
// associated documents at the time this spec was written — picked by GROQ
// count query, not assumption. Asserts the page does NOT render its
// zero-results empty state, and DOES render a non-zero result count.
test('category detail page filters to a non-empty content set', async ({ page }) => {
  await page.goto('/categories/governance')

  await expect(page.getByText(/No content associated with this/i)).toHaveCount(0)
  await expect(page.getByText(/^\d+ items?$/)).toBeVisible()
})
