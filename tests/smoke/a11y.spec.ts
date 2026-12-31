import { test } from '@playwright/test'
import { expectNoAxeViolations } from './helpers/axe'
import type { Theme } from './helpers/axe-allowlist'
import { PAGE_TYPES, discoverFirstDetail } from './helpers/discover'
import { applyTheme, assertTheme } from './helpers/theme'

// The five smoke routes (homepage, archive, detail, taxonomy, 404), then one
// discovered detail page for each of case study, node and glossary term below.
// Still a sample, not every page type. /about joined in #165; /platform and /platform/governance in #189; the registry in #307;
// /library in grid and list layouts in #276 (the sort toolbar and the list layout, which /articles does not show).
// Each route waits for the same content its smoke spec asserts, so axe scans
// rendered content and not a loading state.
// `key` names the route in test titles and the allowlist when one path is scanned in two states.
// `act` runs after load and before `ready`, to put the page in that state.
type Page = import('@playwright/test').Page
const ROUTES: { path: string; key?: string; act?: (page: Page) => Promise<void>; ready: (page: Page) => Promise<void> }[] = [
  { path: '/', ready: (p) => p.locator('body').waitFor() },
  { path: '/articles', ready: (p) => p.locator('article').first().waitFor() },
  {
    path: '/library',
    act: (p) => p.getByRole('button', { name: 'Grid view' }).click(),
    ready: (p) => p.locator('[data-layout="grid"] article').first().waitFor(),
  },
  {
    path: '/library',
    key: '/library (list)',
    act: (p) => p.getByRole('button', { name: 'List view' }).click(),
    ready: async (p) => {
      await p.locator('[data-layout="grid"]').waitFor({ state: 'detached' })
      await p.getByRole('main').getByRole('listitem').first().waitFor()
    },
  },
  { path: '/tools/vercel', ready: (p) => p.getByRole('heading', { level: 1 }).waitFor() },
  { path: '/categories/governance', ready: (p) => p.getByText(/^\d+ items?$/).waitFor() },
  { path: '/about', ready: (p) => p.getByRole('heading', { level: 1 }).waitFor() },
  { path: '/platform', ready: (p) => p.getByRole('heading', { level: 1 }).waitFor() },
  { path: '/platform/governance', ready: (p) => p.getByRole('heading', { level: 1 }).waitFor() },
  { path: '/platform/design-system/registry', ready: (p) => p.getByRole('heading', { level: 1 }).waitFor() },
  { path: '/search?q=monorepo', key: '/search', ready: (p) => p.getByRole('heading', { level: 2, name: 'Glossary' }).waitFor() },
  { path: '/search?q=zzzzqq', key: '/search no results', ready: (p) => p.getByText('Nothing matches').waitFor() },
  { path: '/this-route-does-not-exist-smoke-test', ready: (p) => p.getByRole('heading', { level: 1 }).waitFor() },
]

// Both themes run the same routes (ST-186). Light keeps its original test names.
const THEMES: Theme[] = ['light', 'dark']
const label = (theme: Theme) => (theme === 'light' ? 'axe' : `axe (${theme})`)

for (const theme of THEMES) {
  for (const route of ROUTES) {
    const key = route.key ?? route.path
    test(`${label(theme)}: ${key} has no WCAG A/AA violations`, async ({ page }) => {
      await applyTheme(page, theme)
      await page.goto(route.path)
      await route.act?.(page)
      await route.ready(page)
      await page.waitForLoadState('networkidle')
      await assertTheme(page, theme)
      await expectNoAxeViolations(page, key, theme)
    })
  }

  // One real detail page per page type, found from its archive at run time (ST-166).
  // The allowlist key is the page-type key, so entries do not depend on which item is first.
  for (const type of PAGE_TYPES) {
    test(`${label(theme)}: ${type.key} has no WCAG A/AA violations`, async ({ page }) => {
      await applyTheme(page, theme)
      const path = await discoverFirstDetail(page, type.archive, type.pattern)
      await page.goto(path)
      await page.getByRole('heading', { level: 1 }).first().waitFor()
      await page.waitForLoadState('networkidle')
      await assertTheme(page, theme)
      await expectNoAxeViolations(page, type.key, theme)
    })
  }
}
