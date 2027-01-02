import { test, expect } from '@playwright/test'
import { PAGE_TYPES, discoverFirstDetail } from './helpers/discover'

// #44: a video or board loads from the other site only when the reader presses its button.
// The section is added to a real page's content here, so the test does not depend on which
// pages have one.
const EMBED = {
  _type: 'embedSection',
  _key: 'embed-test',
  url: 'https://vimeo.com/797158317/274b24852f',
  title: 'Embed test video',
  caption: 'Embed test caption',
  ratio: '16/9',
}

test('an embed asks the other site for nothing until its button is pressed', async ({ page }) => {
  const type = PAGE_TYPES.find((t) => t.archive.includes('case-studies')) ?? PAGE_TYPES[0]
  const path = await discoverFirstDetail(page, type.archive, type.pattern)

  await page.route(/\.sanity\.io\/.*\/data\/query\//, async (route) => {
    const response = await route.fetch()
    const body = await response.json()
    if (Array.isArray(body.result?.sections)) body.result.sections.push(EMBED)
    await route.fulfill({ response, json: body })
  })
  const asked: string[] = []
  await page.route(/vimeo/, (route) => {
    asked.push(route.request().url())
    return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>player</title>' })
  })

  await page.goto(path)
  const button = page.getByRole('button', { name: 'Play video from Vimeo: Embed test video' })
  await button.scrollIntoViewIfNeeded()
  await expect(page.getByText('Embed test caption')).toBeVisible()
  expect(asked.filter((url) => url.includes('797158317')), 'the player loaded before the click').toEqual([])

  await button.press('Enter')
  const frame = page.locator('iframe[title="Embed test video"]')
  await expect(frame).toBeFocused()
  await expect(frame).toHaveAttribute('src', 'https://player.vimeo.com/video/797158317?h=274b24852f&autoplay=1&dnt=1')
  await expect.poll(() => asked.some((url) => url.includes('797158317'))).toBe(true)
})
