#!/usr/bin/env node
/**
 * prerender-content.mjs — SUG-183
 *
 * Generates static HTML snapshots for article, node, case-study and release-note routes,
 * plus page, person, glossary-term and series routes (#82), and project and tool routes (#212).
 * Runs after `vite build` so bots and importers (Medium, Googlebot, social
 * card scrapers) receive real content instead of the empty SPA shell.
 *
 * Each route gets dist/<prefix>/<slug>.html containing:
 *   - Full <head> with title, description, canonical, and OG tags
 *   - JSON-LD from src/lib/jsonLd.js (the one source; SeoHead drops this block on mount)
 *   - Article body as serialised HTML inside <div id="root">
 *   - The Vite bundle <script>/<link> tags so React loads and re-renders
 *
 * React uses createRoot (not hydrateRoot) so the pre-rendered content is
 * replaced by the full React app on client load — no hydration mismatch.
 *
 * Usage: node scripts/prerender-content.mjs
 * Called automatically from the `build` script in package.json.
 *
 * Env vars (same as build-sitemap.js):
 *   VITE_SANITY_PROJECT_ID
 *   VITE_SANITY_DATASET
 *   VITE_SANITY_API_VERSION
 *   SANITY_AUTH_TOKEN   (optional — only needed for private datasets)
 *   VITE_SITE_URL       (optional — defaults to https://sugartown.io)
 */

import { createClient } from '@sanity/client'
import { createImageUrlBuilder } from '@sanity/image-url'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { generateJsonLd, generateDefinedTermJsonLd } from '../src/lib/jsonLd.js'
import { JSONLD_PERSON_PROJECTION, JSONLD_PRIMARY_PERSON_SELECT, JSONLD_SITE_SETTINGS_QUERY } from '../src/lib/jsonLdQueries.js'
import { getCanonicalPath, ARCHIVE_PATHS, TAXONOMY_BASE_PATHS, SERIES_ROUTES } from '../src/lib/routes.js'
import { SERIES_LEDE } from '../src/lib/seriesRows.js'
import { TAXONOMY_REFS, SERIES_PARTS } from '../src/lib/contentTypes.js'
import { SHARE_IMAGE_FIELDS, HERO_SHARE_IMAGE_PROJECTION, resolveShareImage, shareImageTags } from '../src/lib/shareImage.js'
import { MIN_INDEXABLE_ITEMS } from '../src/lib/indexability.js'
import { withTldr } from '../src/lib/tldr.js'
import { parseEmbed } from '../src/lib/embed.js'
import { buildSeoTitle } from '../src/lib/seoTitle.js'
import { toPlainText, truncateOnWord } from '../src/lib/plainText.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DIST = resolve(__dirname, '../dist')

// ─── Load env ────────────────────────────────────────────────────────────────

function loadEnv() {
  const envPath = resolve(__dirname, '../.env')
  try {
    const raw = readFileSync(envPath, 'utf8')
    for (const line of raw.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIdx = trimmed.indexOf('=')
      if (eqIdx === -1) continue
      const key = trimmed.slice(0, eqIdx).trim()
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '')
      if (key && !(key in process.env)) process.env[key] = val
    }
  } catch {
    // .env not found — rely on process.env (CI/CD)
  }
}

loadEnv()

const projectId  = process.env.VITE_SANITY_PROJECT_ID
const dataset    = process.env.VITE_SANITY_DATASET
const apiVersion = process.env.VITE_SANITY_API_VERSION ?? '2024-01-01'
const token      = process.env.SANITY_AUTH_TOKEN
const SITE_URL   = (process.env.VITE_SITE_URL || 'https://sugartown.io').replace(/\/+$/, '')

if (!projectId || !dataset) {
  console.error('[prerender] Missing VITE_SANITY_PROJECT_ID or VITE_SANITY_DATASET')
  process.exit(1)
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  perspective: 'published',
  ...(token ? { token } : {}),
})

// #239: same builder settings as src/lib/sanity.js urlFor(), which reads import.meta.env and so
// cannot be imported here.
const imageBuilder = createImageUrlBuilder(client)
const urlFor = (source) => imageBuilder.image(source).auto('format')

// ─── Lightweight Portable Text → HTML serialiser ─────────────────────────────
// Produces readable text for crawlers — not a full PT renderer.
// htmlSection SVG/chart blocks are stripped to their text content.

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
}

// Links are written into static HTML, so only web, mail, phone and same-site targets pass (#335).
const isSafeHref = (href) => /^(https?:|mailto:|tel:|\/|#)/i.test(href ?? '')

function spanToHtml(span, markDefs) {
  let text = escHtml(span.text || '')
  if (!text) return ''

  // Resolve annotation marks (links, citationRefs)
  for (const markKey of (span.marks || [])) {
    const def = markDefs?.find(d => d._key === markKey)
    if (def?._type === 'link' && isSafeHref(def.href)) {
      text = `<a href="${escAttr(def.href)}">${text}</a>`
    }
    // citationRef — just keep the text, skip the footnote mark
  }

  // Inline style marks
  if (span.marks?.includes('strong')) text = `<strong>${text}</strong>`
  if (span.marks?.includes('em')) text = `<em>${text}</em>`
  if (span.marks?.includes('code')) text = `<code>${text}</code>`

  return text
}

function ptBlocksToHtml(blocks) {
  if (!blocks?.length) return ''
  const lines = []
  let inUl = false
  let inOl = false

  for (const block of blocks) {
    if (block._type !== 'block') continue

    const isBullet = block.listItem === 'bullet'
    const isNumber = block.listItem === 'number'
    const markDefs = block.markDefs || []
    const inner = (block.children || []).map(c => spanToHtml(c, markDefs)).join('')

    if (!isBullet && inUl) { lines.push('</ul>'); inUl = false }
    if (!isNumber && inOl) { lines.push('</ol>'); inOl = false }
    if (isBullet  && !inUl) { lines.push('<ul>');  inUl = true }
    if (isNumber  && !inOl) { lines.push('<ol>');  inOl = true }

    if (isBullet || isNumber) {
      lines.push(`<li>${inner}</li>`)
      continue
    }

    switch (block.style) {
      case 'h1': lines.push(`<h1>${inner}</h1>`); break
      case 'h2': lines.push(`<h2>${inner}</h2>`); break
      case 'h3': lines.push(`<h3>${inner}</h3>`); break
      case 'h4': lines.push(`<h4>${inner}</h4>`); break
      case 'blockquote': lines.push(`<blockquote>${inner}</blockquote>`); break
      default: if (inner) lines.push(`<p>${inner}</p>`)
    }
  }

  if (inUl) lines.push('</ul>')
  if (inOl) lines.push('</ol>')
  return lines.join('\n')
}

function sectionToHtml(section) {
  switch (section._type) {
    case 'heroSection':
      return [
        section.heading   ? `<h1>${escHtml(section.heading)}</h1>` : '',
        section.subheading ? `<p><em>${escHtml(section.subheading)}</em></p>` : '',
      ].filter(Boolean).join('\n')

    case 'textSection': {
      const heading = section.heading ? `<h2>${escHtml(section.heading)}</h2>` : ''
      // Filter out richImage blocks before serialising (they have no text)
      const textBlocks = (section.content || []).filter(b => b._type === 'block')
      return [heading, ptBlocksToHtml(textBlocks)].filter(Boolean).join('\n')
    }

    case 'calloutSection': {
      const label = [section.number, section.title].filter(Boolean).join(' — ')
      const labelHtml = label ? `<p><strong>${escHtml(label)}</strong></p>` : ''
      return `<blockquote>${labelHtml}${ptBlocksToHtml(section.body || [])}</blockquote>`
    }

    case 'accordionSection': {
      const heading = section.heading ? `<h2>${escHtml(section.heading)}</h2>` : ''
      const items = (section.items || []).map((item, i) => {
        const prefix = section.numbered
          ? `${section.numberPrefix || ''}${i + 1}: `
          : ''
        return `<h3>${escHtml(prefix + item.title)}</h3>\n${ptBlocksToHtml(item.content || [])}`
      }).join('\n')
      return [heading, items].filter(Boolean).join('\n')
    }

    case 'cardSection': {
      const name = section.name ? `<h3>${escHtml(section.name)}</h3>` : ''
      const items = (section.items || []).map(item =>
        `<p><strong>${escHtml(item.metric)}:</strong> ${escHtml(item.valueAfter || '')}</p>`
      ).join('\n')
      return [name, items].filter(Boolean).join('\n')
    }

    case 'tldr':
      // ST-292: the TL;DR field, placed by withTldr(); same label and region as the live Inset
      return `<section aria-label="TL;DR">\n<p><strong>TL;DR</strong></p>\n${ptBlocksToHtml(section.body || [])}\n</section>`

    case 'htmlSection':
      // Strip all tags — keep only text nodes for crawlers
      return `<p>${(section.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}</p>`

    case 'embedSection': {
      // #44: with no scripts there is no player, so the page links to the original
      const embed = parseEmbed(section.url)
      if (!embed) return ''
      const caption = section.caption ? `<figcaption>${escHtml(section.caption)}</figcaption>` : ''
      return `<figure><a href="${escAttr(embed.href)}">${escHtml(section.title || embed.action)}</a>${caption}</figure>`
    }

    case 'richImage':
      return section.alt ? `<figure><figcaption>${escHtml(section.alt)}</figcaption></figure>` : ''

    default:
      return ''
  }
}

function sectionsToHtml(sections) {
  return (sections || []).map(sectionToHtml).filter(Boolean).join('\n')
}

// ─── Vite asset injection ─────────────────────────────────────────────────────
// Read the built dist/index.html and extract <link> and <script> tags so the
// React app loads and re-renders on the client after the static HTML is served.

function getViteAssets() {
  try {
    // Comments are cut out first, so a tag named inside one is never copied.
    const indexHtml = readFileSync(resolve(DIST, 'index.html'), 'utf-8')
      .split('<!--').map((part, i) => (i ? part.slice(part.indexOf('-->') + 3) : part)).join('')
    // #679: a <noscript> is copied whole. Its font <link> on its own would block first paint.
    const links   = [...indexHtml.matchAll(/<noscript>[\s\S]*?<\/noscript>|<link[^>]+>/g)].map(m => m[0]).join('\n    ')
    const scripts = [...indexHtml.matchAll(/<script[^>]+><\/script>/g)].map(m => m[0]).join('\n    ')
    return { links, scripts }
  } catch {
    console.warn('[prerender] dist/index.html not found — asset injection skipped')
    return { links: '', scripts: '' }
  }
}

// ─── HTML template ────────────────────────────────────────────────────────────

// JSON-LD goes in a <script>, so '<' is escaped to stop a value closing the tag.
function jsonLdScript(jsonLd) {
  if (!jsonLd) return ''
  const json = JSON.stringify(jsonLd).replace(/</g, '\\u003c')
  return `\n  <script type="application/ld+json" data-prerendered>${json}</script>`
}

function shareImageMeta(share) {
  if (!share) return ''
  return [
    `<meta property="og:image" content="${escAttr(share.url)}" />`,
    share.width ? `<meta property="og:image:width" content="${share.width}" />` : '',
    share.height ? `<meta property="og:image:height" content="${share.height}" />` : '',
    share.alt ? `<meta property="og:image:alt" content="${escAttr(share.alt)}" />` : '',
  ].filter(Boolean).map((tag) => `\n  ${tag}`).join('')
}

function buildHtml({ title, description, canonicalUrl, share, bodyHtml, assets, jsonLd = null, ogType = 'article', robots = null, exactTitle = null }) {
  const safeTitle = escHtml(title)
  const safeDesc  = escAttr(description || '')
  const safeUrl   = escAttr(canonicalUrl)
  const ogImg     = shareImageMeta(share)
  // Same twitter tags SeoHead.jsx sets; X reads og:image when twitter:image is absent.
  const twitter   = `\n  <meta name="twitter:card" content="summary_large_image" />` +
    `\n  <meta name="twitter:title" content="${escAttr(title)}" />` +
    `\n  <meta name="twitter:description" content="${safeDesc}" />`

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(exactTitle || buildSeoTitle(title) || 'Sugartown Digital')}</title>
  <meta name="description" content="${safeDesc}" />${robots ? `\n  <meta name="robots" content="${escAttr(robots)}" />` : ''}
  <link rel="canonical" href="${safeUrl}" />
  <meta property="og:type" content="${ogType}" />
  <meta property="og:title" content="${escAttr(title)}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:url" content="${safeUrl}" />${ogImg}${twitter}${jsonLdScript(jsonLd)}
  ${assets.links}
</head>
<body>
  <div id="root"><article>
${bodyHtml}
  </article></div>
  <script>(function(){var t=localStorage.getItem('st-theme');var valid=['light-pink-moon','dark-pink-moon'];document.documentElement.setAttribute('data-theme',valid.indexOf(t)!==-1?t:'light-pink-moon');})()</script>
  ${assets.scripts}
</body>
</html>`
}

// ─── File writer ──────────────────────────────────────────────────────────────

// Writes <prefix>/<slug>.html, not <prefix>/<slug>/index.html. Netlify serves
// a folder's index.html at the trailing-slash path and 301s the bare path to it,
// which contradicts the canonical (no trailing slash). With Pretty URLs on (the
// default), <slug>.html answers the bare path with 200. #127
function writeRouteHtml(urlPath, html) {
  const segments = urlPath.split('/').filter(Boolean)
  const file = segments.pop() + '.html'
  const dir = resolve(DIST, ...segments)
  mkdirSync(dir, { recursive: true })
  writeFileSync(resolve(dir, file), html, 'utf-8')
}

// ─── Sanity queries ───────────────────────────────────────────────────────────

const CONTENT_QUERY = (type) => `*[
  _type == "${type}" &&
  defined(slug.current) &&
  !(_id in path("drafts.**"))
]{
  _id,
  _type,
  title,
  "slug": slug.current,
  excerpt,
  tldr,
  publishedAt,
  updatedAt,
  "authors": authors[]->{ name, "slug": slug.current },
  "description": coalesce(excerpt, summary, seo.description, ""),
  sections[],
  seo { openGraph { image { ${SHARE_IMAGE_FIELDS} } } },
  ${HERO_SHARE_IMAGE_PROJECTION}
}`

// Reserved first segments: a page doc with one of these slugs would shadow a real route.
const RESERVED_PAGE_SLUGS = new Set([
  'home', 'sitemap', 'glossary', 'series', 'dev',
  ...ARCHIVE_PATHS.map(p => p.slice(1)),
  ...TAXONOMY_BASE_PATHS.map(p => p.slice(1)),
])

const PAGE_QUERY = `*[
  _type == "page" && defined(slug.current) && !(_id in path("drafts.**"))
]{
  _id,
  _type,
  title,
  "slug": slug.current,
  "description": coalesce(seo.description, ""),
  tldr,
  sections[],
  seo { openGraph { image { ${SHARE_IMAGE_FIELDS} } } },
  ${HERO_SHARE_IMAGE_PROJECTION},
  "primaryPerson": ${JSONLD_PRIMARY_PERSON_SELECT}
}`

const PERSON_QUERY = `*[
  _type == "person" && defined(slug.current) && !(_id in path("drafts.**"))
]{ _type, seo { autoGenerate, title, description }, ${JSONLD_PERSON_PROJECTION} }`

const GLOSSARY_QUERY = `*[
  _type == "glossaryTerm" && defined(slug.current) && !(_id in path("drafts.**"))
]{ _type, term, "slug": slug.current, definition }`

const SERIES_QUERY = `*[
  _type == "series" && defined(slug.current) && !(_id in path("drafts.**"))
]{ _type, title, "slug": slug.current, description, "partCount": count(${SERIES_PARTS}[!(_id in path("drafts.**"))]) }`

// #212: the fields generateJsonLd's buildProject and buildTool read, plus what the pages'
// SEO builders use for title and description (ProjectDetailPage buildProjectSeo, ToolDetailPage
// buildToolSeo). itemCount mirrors ToolDetailPage's totalItems for the noindex rule.
const PROJECT_QUERY = `*[
  _type == "project" && defined(slug.current) && !(_id in path("drafts.**"))
]{
  _id, _type, name, "slug": slug.current, description,
  seo { autoGenerate, title, description, openGraph { image { ${SHARE_IMAGE_FIELDS} } } }
}`

const TOOL_QUERY = `*[
  _type == "tool" && defined(slug.current) && !(_id in path("drafts.**"))
]{
  _id, _type, name, "slug": slug.current, description, url,
  "logo": logo { asset->{ _id, url }, alt },
  "itemCount": count(*[_type in ["article", "node", "caseStudy"] && ^._id in ${TAXONOMY_REFS}])
}`

// #257: tag pages. Real content in the HTML for tags with MIN_INDEXABLE_ITEMS or more items;
// thinner tags are written with noindex, the same verdict TaxonomyDetailPage gives on the client.
const TAG_QUERY = `*[
  _type == "tag" && defined(slug.current) && !(_id in path("drafts.**"))
]{
  _id, _type, name, "slug": slug.current, description,
  "items": *[_type in ["article", "node", "caseStudy"] && defined(slug.current) && ^._id in ${TAXONOMY_REFS}]
    | order(coalesce(publishedAt, _createdAt) desc){ _type, title, "slug": slug.current }
}`

// #239: the site-wide fallback share image, with the fields resolveShareImage() reads.
const SITE_SHARE_IMAGE_QUERY = `*[_type == "siteSettings"][0]{ defaultOgImage { ${SHARE_IMAGE_FIELDS} } }`

// ─── Main ─────────────────────────────────────────────────────────────────────

async function run() {
  if (!existsSync(DIST)) {
    console.error('[prerender] dist/ not found — run vite build first')
    process.exit(1)
  }

  console.log('[prerender] Fetching published content from Sanity...')
  const assets = getViteAssets()

  const [articles, nodes, caseStudies, releaseNotes, pagesAll, people, terms, seriesAll, projects, tools, siteSettings, siteShare, tags] =
    await Promise.all([
      client.fetch(CONTENT_QUERY('article')),
      client.fetch(CONTENT_QUERY('node')),
      client.fetch(CONTENT_QUERY('caseStudy')),
      client.fetch(CONTENT_QUERY('releaseNote')),
      client.fetch(PAGE_QUERY),
      client.fetch(PERSON_QUERY),
      client.fetch(GLOSSARY_QUERY),
      client.fetch(SERIES_QUERY),
      client.fetch(PROJECT_QUERY),
      client.fetch(TOOL_QUERY),
      client.fetch(JSONLD_SITE_SETTINGS_QUERY),
      client.fetch(SITE_SHARE_IMAGE_QUERY),
      client.fetch(TAG_QUERY),
    ])

  // siteUrl on the siteSettings doc wins in generateJsonLd; fall back to the build's SITE_URL.
  const site = { ...siteSettings, siteUrl: siteSettings?.siteUrl || SITE_URL }
  const pages = pagesAll.filter(d => !RESERVED_PAGE_SLUGS.has(d.slug))

  // #258: the same share image as og:image, as `image` on Article and CreativeWork JSON-LD.
  const imageUrlOf = (doc) => shareImageTags(resolveShareImage(doc, siteShare), urlFor)?.url ?? null

  const contentRoutes = [
    ...articles, ...nodes, ...caseStudies, ...releaseNotes,
  ].map(doc => ({
    doc,
    path: getCanonicalPath({ docType: doc._type, slug: doc.slug }),
    title: doc.title || '',
    description: doc.description || '',
    bodyHtml: sectionsToHtml(withTldr(doc.sections, doc.tldr)),
    jsonLd: generateJsonLd(doc, site, { imageUrl: imageUrlOf(doc) }),
    ogType: 'article',
  }))

  const pageRoutes = pages.map(doc => ({
    doc,
    path: getCanonicalPath({ docType: 'page', slug: doc.slug }),
    title: doc.title || '',
    description: doc.description || '',
    bodyHtml: sectionsToHtml(withTldr(doc.sections, doc.tldr)),
    jsonLd: generateJsonLd(doc, site),
    ogType: 'website',
  }))

  const personRoutes = people.map(doc => ({
    doc,
    path: getCanonicalPath({ docType: 'person', slug: doc.slug }),
    title: doc.shortName || doc.name || '',
    exactTitle: doc.seo?.autoGenerate === false ? doc.seo?.title : null,
    description: doc.seo?.description || doc.headline || '',
    bodyHtml: [`<h1>${escHtml(doc.name)}</h1>`, doc.headline ? `<p>${escHtml(doc.headline)}</p>` : ''].filter(Boolean).join('\n'),
    jsonLd: generateJsonLd(doc, site),
    ogType: 'profile',
  }))

  const termRoutes = terms.map(doc => {
    const definition = toPlainText(doc.definition)
    return {
      doc,
      path: getCanonicalPath({ docType: 'glossaryTerm', slug: doc.slug }),
      title: doc.term || '',
      description: truncateOnWord(definition, 160),
      bodyHtml: [`<h1>${escHtml(doc.term)}</h1>`, definition ? `<p>${escHtml(definition)}</p>` : ''].filter(Boolean).join('\n'),
      jsonLd: generateDefinedTermJsonLd(doc, site),
      ogType: 'website',
    }
  })

  // The client page sends no JSON-LD for a series, so the snapshot sends none either.
  const seriesRoutes = seriesAll.map(doc => ({
    doc,
    path: getCanonicalPath({ docType: 'series', slug: doc.slug }),
    title: doc.title || '',
    description: doc.description || '',
    bodyHtml: [`<h1>${escHtml(doc.title)}</h1>`, doc.description ? `<p>${escHtml(doc.description)}</p>` : ''].filter(Boolean).join('\n'),
    jsonLd: null,
    ogType: 'website',
    robots: doc.partCount ? null : 'noindex, follow',
  }))

  // #396: /series has no archivePage doc, so prerender-index-routes.mjs does not write it.
  const listedSeries = seriesAll.filter(doc => doc.partCount)
  const seriesIndexRoute = {
    doc: { slug: 'series' },
    path: SERIES_ROUTES.root,
    title: 'Series',
    description: SERIES_LEDE,
    bodyHtml: [
      '<h1>Series</h1>',
      `<p>${escHtml(SERIES_LEDE)}</p>`,
      `<ul>${listedSeries.map(doc => `<li><a href="${getCanonicalPath({ docType: 'series', slug: doc.slug })}">${escHtml(doc.title)}</a></li>`).join('')}</ul>`,
    ].join('\n'),
    jsonLd: null,
    ogType: 'website',
  }

  // #212: the same title, description and JSON-LD as ProjectDetailPage and ToolDetailPage.
  const projectRoutes = projects.map(doc => ({
    doc,
    path: getCanonicalPath({ docType: 'project', slug: doc.slug }),
    title: doc.name || '',
    exactTitle: doc.seo?.autoGenerate === false ? doc.seo?.title : null,
    description: doc.seo?.description || doc.description || '',
    bodyHtml: [`<h1>${escHtml(doc.name)}</h1>`, doc.description ? `<p>${escHtml(doc.description)}</p>` : ''].filter(Boolean).join('\n'),
    jsonLd: generateJsonLd(doc, site),
    ogType: 'website',
  }))

  const toolRoutes = tools.map(doc => ({
    doc,
    path: getCanonicalPath({ docType: 'tool', slug: doc.slug }),
    title: doc.name || '',
    description: doc.description || '',
    bodyHtml: [`<h1>${escHtml(doc.name)}</h1>`, doc.description ? `<p>${escHtml(doc.description)}</p>` : ''].filter(Boolean).join('\n'),
    jsonLd: generateJsonLd(doc, site),
    ogType: 'website',
    robots: (doc.itemCount ?? 0) < MIN_INDEXABLE_ITEMS ? 'noindex, follow' : null,
  }))

  const tagRoutes = tags.map(doc => {
    const description = doc.description || `Articles, nodes and case studies tagged ${doc.name}.`
    const links = (doc.items || []).map(item => {
      const href = getCanonicalPath({ docType: item._type, slug: item.slug })
      return `<li><a href="${escAttr(href)}">${escHtml(item.title)}</a></li>`
    })
    return {
      doc,
      path: getCanonicalPath({ docType: 'tag', slug: doc.slug }),
      title: doc.name || '',
      description,
      bodyHtml: [`<h1>${escHtml(doc.name)}</h1>`, `<p>${escHtml(description)}</p>`, links.length ? `<ul>\n${links.join('\n')}\n</ul>` : ''].filter(Boolean).join('\n'),
      jsonLd: null,
      ogType: 'website',
      robots: (doc.items?.length ?? 0) < MIN_INDEXABLE_ITEMS ? 'noindex, follow' : null,
    }
  })

  const routes = [...contentRoutes, ...pageRoutes, ...personRoutes, ...termRoutes, seriesIndexRoute, ...seriesRoutes, ...projectRoutes, ...toolRoutes, ...tagRoutes]

  console.log(`[prerender] Writing ${routes.length} route snapshots...`)
  let written = 0
  let withImage = 0

  for (const { doc, path, title, exactTitle, description, bodyHtml, jsonLd, ogType, robots } of routes) {
    if (!doc.slug) continue
    const share = shareImageTags(resolveShareImage(doc, siteShare), urlFor)
    if (share) withImage++
    const html = buildHtml({
      title,
      exactTitle,
      description,
      canonicalUrl: `${SITE_URL}${path}`,
      share,
      bodyHtml,
      assets,
      jsonLd,
      ogType,
      robots,
    })
    writeRouteHtml(path, html)
    written++
  }

  console.log(`[prerender] Done — ${written} routes written to dist/ (${withImage} with og:image)`)
  console.log(`[prerender]   articles:     ${articles.length}`)
  console.log(`[prerender]   nodes:        ${nodes.length}`)
  console.log(`[prerender]   case-studies: ${caseStudies.length}`)
  console.log(`[prerender]   releases:     ${releaseNotes.length}`)
  console.log(`[prerender]   pages:        ${pages.length} (skipped ${pagesAll.length - pages.length} reserved)`)
  console.log(`[prerender]   people:       ${people.length}`)
  console.log(`[prerender]   glossary:     ${terms.length}`)
  console.log(`[prerender]   series:       ${seriesAll.length}`)
  console.log(`[prerender]   projects:     ${projects.length}`)
  console.log(`[prerender]   tags:         ${tags.length} (${tagRoutes.filter(r => r.robots).length} noindex, under ${MIN_INDEXABLE_ITEMS} items)`)
  console.log(`[prerender]   tools:        ${tools.length} (${toolRoutes.filter(r => r.robots).length} noindex, under ${MIN_INDEXABLE_ITEMS} items)`)
}

run().catch(err => {
  console.error('[prerender] Fatal error:', err)
  process.exit(1)
})
