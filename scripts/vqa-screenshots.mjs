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
 *   pnpm vqa:flow docs/flows/knowledge-graph.json [--out <dir>]     a click path, not one page (#387)
 *
 * Writes <out>/<path-slug>[-<width>]-light.png and -dark.png, full page, and prints each path.
 * The theme is set the way the smoke tests set it (tests/smoke/helpers/theme.ts): the site reads
 * localStorage['st-theme'] before first paint and ignores prefers-color-scheme.
 *
 * Flow file (JSON):
 *   start         URL of the first screen (required)
 *   steps         [{ "text": "Nodes" } | { "role": "button", "name": "Nodes" } | { "selector": ".x" },
 *                 plus optional "waitFor" (a CSS selector) and "label" (used in the file name)].
 *                 Each step is one click. Text and name match exactly. Nothing else is followed.
 *   viewport      1280 (default) or another width; a list runs the whole path once per width
 *   themes        ["light"] (default), ["dark"] or both
 *   scrollSlices  most slices per screen, default 4; a slice is one viewport high
 *   maxCaptures   hard cap on PNGs for the whole run, default 20
 * Writes NN-<label>-sMM-<theme>.png, manifest.json and review.md to --out, by default
 * docs/drafts/flow-<flow file name>/. Exits non-zero only for a tool fault: a server that does not
 * answer, or a step that matches nothing.
 */
import { chromium } from '@playwright/test'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import { CONSENT_VERSION } from '../apps/web/src/lib/consent.js'

const THEMES = { light: 'light-pink-moon', dark: 'dark-pink-moon' }
const HEIGHT = 900

function parseArgs(argv) {
  const args = { out: null, width: 1280, flow: null, urls: [] }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') args.out = argv[++i]
    else if (argv[i] === '--width') args.width = Number(argv[++i])
    else if (argv[i] === '--flow') args.flow = argv[++i] ?? ''
    else args.urls.push(argv[i])
  }
  return args
}

function slugFor(url) {
  const { pathname, search } = new URL(url)
  const path = `${pathname.replace(/^\/+|\/+$/g, '')}${search}`
  return path ? path.replace(/[^a-z0-9]+/gi, '-').replace(/-+$/, '').toLowerCase() : 'home'
}

const kebab = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)

/** A page in one theme, with an analytics choice stored so the cookie banner does not cover it. */
async function openPage(browser, { width, theme }) {
  const page = await browser.newPage({ viewport: { width, height: HEIGHT } })
  // v is consent.js's CONSENT_VERSION, read from the file so the two cannot drift.
  await page.addInitScript(({ theme, consentVersion }) => {
    localStorage.setItem('st-theme', theme)
    localStorage.setItem('st-consent', JSON.stringify({ analytics: 'denied', v: consentVersion }))
  }, { theme: THEMES[theme], consentVersion: CONSENT_VERSION })
  return page
}

async function load(page, url, theme) {
  await page.goto(url, { waitUntil: 'networkidle' })
  const applied = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
  if (applied !== THEMES[theme]) throw new Error(`theme did not apply: data-theme is "${applied}"`)
}

async function shootPages(browser, { out, width, urls }) {
  let failed = 0
  for (const url of urls) {
    for (const theme of Object.keys(THEMES)) {
      const page = await openPage(browser, { width, theme })
      try {
        await load(page, url, theme)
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
  return failed
}

function readFlow(file) {
  const flow = { steps: [], viewport: 1280, themes: ['light'], scrollSlices: 4, maxCaptures: 20, ...JSON.parse(readFileSync(file, 'utf8')) }
  flow.widths = [flow.viewport].flat()
  const wrong = [
    typeof flow.start !== 'string' && '"start" must be a URL',
    !Array.isArray(flow.steps) && '"steps" must be a list',
    flow.widths.some((w) => !Number.isInteger(w) || w <= 0) && '"viewport" must be a width in pixels',
    (!Array.isArray(flow.themes) || !flow.themes.length || flow.themes.some((t) => !THEMES[t])) && '"themes" must list light, dark or both',
    ...['scrollSlices', 'maxCaptures'].map((k) => (!Number.isInteger(flow[k]) || flow[k] < 1) && `"${k}" must be 1 or more`),
    ...[flow.steps].flat().map((s, i) => !(s?.text || s?.selector || (s?.role && s?.name)) && `step ${i + 1} needs "text", "selector", or "role" and "name"`),
  ].filter(Boolean)
  if (wrong.length) throw new Error(`${file}: ${wrong.join('; ')}`)
  return flow
}

const describe = (s) => (s.text ? `text "${s.text}"` : s.selector ? `selector "${s.selector}"` : `${s.role} "${s.name}"`)

async function click(page, step, n) {
  const target = step.text ? page.getByText(step.text, { exact: true })
    : step.selector ? page.locator(step.selector)
      : page.getByRole(step.role, { name: step.name, exact: true })
  const visible = target.filter({ visible: true }).first()
  try {
    await visible.waitFor({ timeout: 5000 })
  } catch {
    throw new Error(`step ${n} (${describe(step)}) matches nothing on ${page.url()}`)
  }
  try {
    await visible.click({ timeout: 5000 })
    if (step.waitFor) await page.locator(step.waitFor).first().waitFor({ timeout: 10000 })
    await page.waitForLoadState('networkidle')
  } catch (err) {
    throw new Error(`step ${n} (${describe(step)}) failed on ${page.url()}: ${err.message.split('\n')[0]}`)
  }
  await page.waitForTimeout(400) // transitions
}

/** Scrolls to the end and back, so images that load on scroll are there, and returns the page height. */
async function settle(page) {
  return page.evaluate(async (step) => {
    const root = document.documentElement
    for (let y = 0; y < root.scrollHeight; y += step) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) }
    scrollTo(0, 0)
    await new Promise((r) => setTimeout(r, 100))
    return root.scrollHeight
  }, HEIGHT)
}

/** Walks one flow. Captures so far are kept when a step fails, and the failure is returned. */
async function walk(browser, flow, out) {
  const captures = []
  const fault = await (async () => {
    for (const width of flow.widths) {
      for (const theme of flow.themes) {
        const page = await openPage(browser, { width, theme })
        try {
          for (let n = 0; n <= flow.steps.length; n++) {
            const step = flow.steps[n - 1]
            if (step) await click(page, step, n)
            else await load(page, flow.start, theme)
            const label = kebab(step?.label ?? step?.text ?? step?.name ?? step?.selector ?? flow.label ?? 'start') || `step-${n}`
            const pageHeight = await settle(page)
            const needed = Math.ceil(pageHeight / HEIGHT)
            for (let s = 0; s < Math.min(needed, flow.scrollSlices); s++) {
              if (captures.length === flow.maxCaptures) return { truncated: true }
              const top = s * HEIGHT
              const clip = { x: 0, y: top, width, height: Math.min(HEIGHT, pageHeight - top) }
              const suffix = flow.widths.length > 1 ? `-${width}` : ''
              const file = `${String(n).padStart(2, '0')}-${label}-s${String(s + 1).padStart(2, '0')}${suffix}-${theme}.png`
              await page.screenshot({ path: join(out, file), fullPage: true, clip })
              captures.push({ step: n, action: step ? `click ${describe(step)}` : 'open', url: page.url(), slice: s + 1, slicesNeeded: needed, top, height: clip.height, pageHeight, file, theme, viewport: width })
              console.log(join(out, file))
            }
          }
        } finally {
          await page.close()
        }
      }
    }
    return {}
  })().catch((err) => ({ error: err.message.split('\n')[0] }))
  return { captures, ...fault }
}

function reviewSheet(flow, { captures, truncated }) {
  const cell = (s) => String(s).replaceAll('|', '\\|')
  const cut = captures.filter((c) => c.slice === flow.scrollSlices && c.slicesNeeded > flow.scrollSlices)
  return [
    `# Funnel review: ${flow.name}`,
    '',
    `Generated by \`pnpm vqa:flow\` from \`manifest.json\`. ${captures.length} captures, starting at ${flow.start}.`,
    ...(truncated ? ['', `**TRUNCATED at ${captures.length}:** the capture cap was reached, so later screens are missing.`] : []),
    ...cut.map((c) => `\n**Page cut:** ${c.file} is slice ${c.slice} of ${c.slicesNeeded}; the rest of the page was not captured.`),
    '',
    'Agent comment and Type are filled by the session after opening each PNG; a row it could not see is Unverified. Type is journey, UX, question or a11y. Human comment and Decision (issue, ignore or later) are for Bex.',
    '',
    '| # | Screen | Agent comment | Type | Human comment | Decision |',
    '|---|---|---|---|---|---|',
    ...captures.map((c, i) => `| ${i + 1} | [${cell(c.file)}](${c.file})<br>${cell(c.action)} | | | | |`),
    '',
  ].join('\n')
}

async function runFlow(browser, file, outArg) {
  const flow = { name: basename(file, '.json'), ...readFlow(file) }
  const out = outArg ?? join('docs/drafts', `flow-${flow.name}`)
  // review.md holds hand-written comments, so a second run never writes over the first.
  if (existsSync(join(out, 'review.md'))) throw new Error(`${out} already holds a review.md. Pass --out with a new folder.`)
  mkdirSync(out, { recursive: true })
  // A run that stopped on a fault left captures and a manifest but no review.md: clear its files.
  const manifest = join(out, 'manifest.json')
  if (existsSync(manifest)) for (const c of JSON.parse(readFileSync(manifest, 'utf8')).captures) rmSync(join(out, basename(c.file)), { force: true })
  const result = await walk(browser, flow, out)
  const { captures, truncated = false, error } = result
  writeFileSync(manifest, `${JSON.stringify({ flow: relative(process.cwd(), resolve(file)), start: flow.start, sliceHeight: HEIGHT, scrollSlices: flow.scrollSlices, maxCaptures: flow.maxCaptures, truncated, ...(error ? { error } : {}), captures }, null, 2)}\n`)
  if (error) throw new Error(error)
  writeFileSync(join(out, 'review.md'), reviewSheet(flow, result))
  if (truncated) console.log(`TRUNCATED at ${captures.length}`)
  console.log(`${captures.length} captures. Review sheet: ${join(out, 'review.md')}`)
}

const { out, width, flow, urls } = parseArgs(process.argv.slice(2))
if (flow === null && (!out || urls.length === 0 || !Number.isFinite(width) || width <= 0)) {
  console.error('Usage: pnpm vqa:screenshots --out <dir> [--width <px>] <url> [<url> ...]')
  process.exit(2)
}
if (flow === '') {
  console.error('Usage: pnpm vqa:flow <flow.json> [--out <dir>]')
  process.exit(2)
}

const browser = await chromium.launch()
let failed = 0
try {
  if (flow !== null) await runFlow(browser, flow, out)
  else {
    mkdirSync(out, { recursive: true })
    failed = await shootPages(browser, { out, width, urls })
  }
} catch (err) {
  failed = 1
  console.error(`✖ ${err.message}`)
} finally {
  await browser.close()
}
process.exit(failed ? 1 : 0)
