#!/usr/bin/env node
/**
 * build-page-snapshots.mjs — #235, #236
 *
 * Makes first render independent of the Sanity queries it used to wait on:
 *   1. Copies the plain SPA shell dist/index.html to dist/app.html. Every route except `/`
 *      falls back to app.html (public/_redirects, written by build-redirects.js).
 *   2. Writes site settings into both index.html and app.html, so the header and pre-header paint
 *      with the page instead of pushing it down when they arrive (#236).
 *   3. Writes the homepage's Sanity document into index.html only, plus <link rel="preload"> tags
 *      for the hero background so the image starts before the JS runs (#235).
 *   4. Writes the homepage itself into index.html's #root, so it paints before the JS runs (#679).
 * src/lib/buildSnapshot.js reads them; the app still refetches live data.
 *
 * Runs last in `pnpm build`, after prerender-content.mjs, which copies index.html's <link> tags
 * into every prerendered page and must not pick up the homepage preload.
 *
 * Queries, client and image URLs come from the app's own modules, compiled by
 * `vite build --ssr src/ssr/pageSnapshots.entry.js` into dist-ssr/, so they cannot drift.
 *
 * A failed or empty fetch skips that snapshot and the build continues: the page then loads as it
 * did before the snapshot existed.
 */
import { execFileSync } from 'child_process'
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const WEB = resolve(__dirname, '..')
const DIST = resolve(WEB, 'dist')
const SSR_OUT = resolve(WEB, 'dist-ssr')
const INDEX = resolve(DIST, 'index.html')
const APP = resolve(DIST, 'app.html')

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')

// '<' escaped so no value can close the <script> element.
const dataTag = (id, data) =>
  `<script type="application/json" id="${id}">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

function addAfterRoot(file, tag) {
  const html = readFileSync(file, 'utf-8')
  writeFileSync(file, html.replace('<div id="root"></div>', `<div id="root"></div>\n    ${tag}`), 'utf-8')
}

async function fetchOrSkip(label, fn) {
  try {
    const data = await fn()
    if (data) return data
    console.warn(`    ⚠️  ${label}: query returned nothing, snapshot skipped`)
  } catch (err) {
    console.warn(`    ⚠️  ${label}: fetch failed, snapshot skipped: ${err.message}`)
  }
  return null
}

/**
 * A <style> with the css of any lazy section in `body`, as index.html links only the main stylesheet.
 * Every css file repeats some shared classes, so a file counts only for a class the main one lacks.
 */
function chunkStyles(body, html) {
  const classesIn = (css) => [...css.matchAll(/\.(_[\w-]+)/g)].map((m) => m[1])
  const files = readdirSync(resolve(DIST, 'assets'))
    .filter((file) => file.endsWith('.css'))
    .map((file) => ({ linked: html.includes(file), css: readFileSync(resolve(DIST, 'assets', file), 'utf-8') }))
  const missing = new Set([...body.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)))
  for (const { css } of files.filter((f) => f.linked)) classesIn(css).forEach((c) => missing.delete(c))
  const css = files.filter((f) => !f.linked && classesIn(f.css).some((c) => missing.has(c))).map((f) => f.css.trim())
  return css.length ? `    <style>${css.join('\n')}</style>\n` : ''
}

async function run() {
  console.log('\n📸  Page snapshots (#235, #236)')
  copyFileSync(INDEX, APP)
  console.log('    dist/app.html written (SPA shell for every route but /)')

  execFileSync('npx', ['vite', 'build', '--ssr', 'src/ssr/pageSnapshots.entry.js', '--outDir', SSR_OUT, '--emptyOutDir', '--logLevel', 'warn'], {
    cwd: WEB,
    stdio: 'inherit',
  })
  // React picks its build from this: the development one writes file paths into the HTML.
  process.env.NODE_ENV = 'production'
  const { client, pageBySlugQuery, siteSettingsQuery, heroImageUrls, HERO_PHONE_MEDIA, SNAPSHOT_ELEMENT_IDS, renderHome } =
    await import(pathToFileURL(resolve(SSR_OUT, 'pageSnapshots.entry.js')).href)

  const settings = await fetchOrSkip('site settings', () => client.fetch(siteSettingsQuery))
  if (settings) {
    const tag = dataTag(SNAPSHOT_ELEMENT_IDS.siteSettings, settings)
    addAfterRoot(INDEX, tag)
    addAfterRoot(APP, tag)
    console.log(`    site settings: ${(tag.length / 1024).toFixed(1)} KB into index.html and app.html`)
  }

  const page = await fetchOrSkip('homepage', () => client.fetch(pageBySlugQuery, { slug: 'home' }))
  if (!page) return
  const tag = dataTag(SNAPSHOT_ELEMENT_IDS.home, page)
  addAfterRoot(INDEX, tag)

  // Preload the first hero's background at the size HeroSection will ask for.
  const hero = (page.sections ?? []).find((s) => s?._type === 'heroSection' && s.backgroundImage?.asset)
  if (hero) {
    const urls = heroImageUrls(hero.backgroundImage)
    const preloadTags = [
      `<link rel="preload" as="image" fetchpriority="high" href="${escAttr(urls.phone)}" media="${HERO_PHONE_MEDIA}">`,
      `<link rel="preload" as="image" fetchpriority="high" href="${escAttr(urls.wide)}" media="not all and ${HERO_PHONE_MEDIA}">`,
      // #679: the background for the prebuilt hero; HeroSection sets its own once the app runs.
      `<style>:root{--st-hero-bg-image:url("${urls.wide}")}@media ${HERO_PHONE_MEDIA}{:root{--st-hero-bg-image:url("${urls.phone}")}}</style>`,
    ].join('\n    ')
    const html = readFileSync(INDEX, 'utf-8')
    writeFileSync(INDEX, html.replace('</head>', `    ${preloadTags}\n  </head>`), 'utf-8')
  }

  // An announcement bar that starts or ends after this build would be wrong in the prebuilt page,
  // and the page would jump when the app corrected it.
  const barChanges = [settings?.preheader?.publishAt, settings?.preheader?.unpublishAt].some((d) => d && new Date(d) > new Date())
  if (barChanges) console.warn('    ⚠️  homepage HTML: the announcement bar has a date still to come, #root left empty')

  // Without site settings the header would be missing and the page would jump when it arrives.
  if (settings && !barChanges) {
    try {
      // React asks for the logo early; the hero image matters more, and the logo's <img> is in the HTML.
      const body = (await renderHome(page, settings)).replace(/<link rel="preload"[^>]*>/g, '')
      const html = readFileSync(INDEX, 'utf-8')
      writeFileSync(
        INDEX,
        html
          .replace('</head>', () => `${chunkStyles(body, html)}  </head>`)
          .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`),
        'utf-8',
      )
      console.log(`    homepage HTML: ${(body.length / 1024).toFixed(1)} KB into #root`)
    } catch (err) {
      console.warn(`    ⚠️  homepage HTML: render failed, #root left empty: ${err.message}`)
    }
  }
  console.log(`    homepage: ${(tag.length / 1024).toFixed(1)} KB into index.html, hero preload ${hero ? 'yes' : 'none (no hero image)'}`)
}

run().catch((err) => {
  console.error('[page-snapshots] failed:', err)
  process.exit(1)
})
