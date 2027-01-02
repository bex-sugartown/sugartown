import { test, expect } from '@playwright/test'

// #256: the homepage and the archive index pages must carry title, description, canonical and an
// H1 in the HTML itself. `request.get` never runs the page's scripts, so these read the served file.

const ROUTES = ['/', '/articles', '/case-studies', '/platform/releases', '/nodes', '/library', '/knowledge-graph'] as const

for (const route of ROUTES) {
  test(`${route} serves title, description, canonical and H1 without client JS`, async ({ request }) => {
    const response = await request.get(route)
    expect(response.status()).toBe(200)
    const html = await response.text()
    expect(html).toMatch(/<title>[^<]{3,}<\/title>/)
    expect(html).toMatch(/<meta name="description" content="[^"]{20,}"/)
    expect(html).toMatch(/<link rel="canonical" href="https:\/\/[^"]+"/)
    expect(html).toMatch(/<h1[^>]*>[^<]+<\/h1>/)
    expect((html.match(/<meta name="description"/g) ?? []).length, 'one description tag').toBe(1)
    expect((html.match(/<link rel="canonical"/g) ?? []).length, 'one canonical tag').toBe(1)
  })
}

// #679: the homepage paints before its scripts run, so the page itself must be in the HTML.
test('/ serves the page inside #root', async ({ request }) => {
  const html = await (await request.get('/')).text()
  const root = html.slice(html.indexOf('<div id="root">'))
  expect(root).toMatch(/^<div id="root">[\s\S]*<header[\s\S]*<h1[^>]*>[^<]+<\/h1>[\s\S]*<footer/)
  expect(html, 'the hero picture is set for both screen sizes').toContain('--st-hero-bg-image:url(')
})

// #679: a Google Fonts stylesheet outside <noscript> must not hold up the first paint.
for (const route of ['/', '/about']) {
  test(`${route} loads its fonts without blocking`, async ({ request }) => {
    const html = await (await request.get(route)).text()
    // Comments and <noscript> are matched whole, so a <link> inside one is not counted.
    const tags = html.match(/<noscript>[\s\S]*?<\/noscript>|<!--[\s\S]*?-->|<link[^>]+>/g) ?? []
    const fonts = tags.filter((t) => t.startsWith('<link') && t.includes('fonts.googleapis.com/css2'))
    expect(fonts).toHaveLength(1)
    expect(fonts[0]).toContain('media="print"')
  })
}
