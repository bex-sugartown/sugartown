import type { Page } from '@playwright/test'

// Wait for the page to go quiet, but never let a third party hold the test hostage (#377).
// The Figma embed on /articles/pink-moon-and-ledger keeps a request to
// figma.com/api/livegraph/token open for good, so 'networkidle' never fires there. The load
// event has already fired by the time this runs; 8s is time for our own requests to finish.
export async function settle(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {})
}
