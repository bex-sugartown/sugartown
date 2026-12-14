#!/usr/bin/env node
/**
 * vqa-screenshots.mjs — light and dark PNGs of built pages, for the design-reviewer (#156).
 *
 * The design-reviewer subagent has no browser. It can mark a row about how a page looks as
 * Match only from a screenshot it opens (.claude/agents/design-reviewer.md), and the browser
 * pane's screenshots are never written to disk. This writes them, one per page per theme.
 *
 * Usage (a dev or preview server must already be running):
 *   pnpm vqa:screenshots --out docs/drafts/ST-147 http://localhost:5173/releases http://localhost:5173/releases/v0-36-0
 *   pnpm vqa:screenshots --out docs/drafts/ST-147 --width 375 http://localhost:5173/releases
 *
 * Writes <out>/<path-slug>[-<width>]-light.png and -dark.png, full page, and prints each path.
 * The theme is set the way the smoke tests set it (tests/smoke/helpers/theme.ts): the site reads
 * localStorage['st-theme'] before first paint and ignores prefers-color-scheme.
 */
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { CONSENT_VERSION } from '../apps/web/src/lib/consent.js'

const THEMES = { light: 'light-pink-moon', dark: 'dark-pink-moon' }

function parseArgs(argv) {
  const args = { out: null, width: 1280, urls: [] }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') args.out = argv[++i]
    else if (argv[i] === '--width') args.width = Number(argv[++i])
    else args.urls.push(argv[i])
  }
  return args
}

function slugFor(url) {
  const { pathname, search } = new URL(url)
  const path = `${pathname.replace(/^\/+|\/+$/g, '')}${search}`
  return path ? path.replace(/[^a-z0-9]+/gi, '-').replace(/-+$/, '').toLowerCase() : 'home'
}

const { out, width, urls } = parseArgs(process.argv.slice(2))
if (!out || urls.length === 0 || !Number.isFinite(width) || width <= 0) {
  console.error('Usage: pnpm vqa:screenshots --out <dir> [--width <px>] <url> [<url> ...]')
  process.exit(2)
}
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
let failed = 0
try {
  for (const url of urls) {
    for (const [theme, value] of Object.entries(THEMES)) {
      const page = await browser.newPage({ viewport: { width, height: 900 } })
      // Theme, plus a stored analytics choice so the cookie banner does not cover the page
      // (v is consent.js's CONSENT_VERSION, read from the file so the two cannot drift).
      await page.addInitScript(({ theme, consentVersion }) => {
        localStorage.setItem('st-theme', theme)
        localStorage.setItem('st-consent', JSON.stringify({ analytics: 'denied', v: consentVersion }))
      }, { theme: value, consentVersion: CONSENT_VERSION })
      try {
        await page.goto(url, { waitUntil: 'networkidle' })
        const applied = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
        if (applied !== value) throw new Error(`theme did not apply: data-theme is "${applied}"`)
        const suffix = width === 1280 ? '' : `-${width}`
        const file = resolve(out, `${slugFor(url)}${suffix}-${theme}.png`)
        await page.screenshot({ path: file, fullPage: true })
        console.log(file)
      } catch (err) {
        failed++
        console.error(`✖ ${url} (${theme}): ${err.message}`)
      } finally {
        await page.close()
      }
    }
  }
} finally {
  await browser.close()
}
process.exit(failed ? 1 : 0)
