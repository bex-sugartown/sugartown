/**
 * urls-rules.js — the judging half of validate-urls.js (SUG-269, #93).
 *
 * Pure: takes the fetched Sanity data, returns findings. No client, no env, no
 * process.exit, no console output. validate-urls.js fetches and prints; the
 * liveness probe (scripts/validate-liveness-probes.js) feeds this same function
 * a deliberately broken fixture.
 *
 * Route facts come from the app's own registry, src/lib/routes.js, and are not copied here
 * (#354: a hand-kept copy had drifted and reported real routes as broken). An ES module for
 * that import, as filters-rules.js is (#216).
 */
import {
  ARCHIVE_PATHS,
  RESERVED_ROOT_SEGMENTS,
  archiveSlugForPath,
  getCanonicalPath as routesCanonicalPath,
  validateNavItem,
} from '../../src/lib/routes.js'

// Reserved namespace slugs that page documents must never use: a page with one of these slugs
// would be shadowed by the canonical archive, namespace or taxonomy route.
export const RESERVED_PAGE_SLUGS = RESERVED_ROOT_SEGMENTS

/** routes.js getCanonicalPath, but null for a missing slug (it returns "/" and warns). */
function getCanonicalPath({ docType, slug }) {
  if (!slug || !slug.replace(/^\/+|\/+$/g, '').trim()) return null
  return routesCanonicalPath({ docType, slug })
}

/**
 * One nav link: validity (routes.js validateNavItem, the same check NavigationItem runs in dev),
 * plus the "archive route with no published archivePage" warning.
 */
function judgeNavLink(link, publishedArchiveSlugs) {
  const { valid, reason } = validateNavItem(link.url)
  let archiveWarning = null
  if (valid && link.url) {
    const path = `/${link.url.replace(/^\/|\/$/g, '')}`
    const stripped = archiveSlugForPath(path)
    if (ARCHIVE_PATHS.includes(path) && !publishedArchiveSlugs.has(stripped)) {
      archiveWarning = `no published archivePage doc with slug "${stripped}" — route will 404`
    }
  }
  const warnings = []
  if (!valid) warnings.push({ label: link.label, url: link.url, reason })
  if (archiveWarning) warnings.push({ label: link.label, url: link.url, reason: archiveWarning })
  return { label: link.label, url: link.url, ok: valid && !archiveWarning, warnings }
}

/**
 * Judge the data validate-urls.js fetches.
 *
 * Errors (exit 1): duplicate canonical URLs, reserved-namespace collisions.
 * Warnings (exit 0): published docs missing a slug, nav problems.
 */
export function judgeUrls(data) {
  const { pages, articles, caseStudies, nodes, releaseNotes, archivePages } = data
  const missingSlug = [
    ...data.pagesNoSlug,
    ...data.articlesNoSlug,
    ...data.caseStudiesNoSlug,
    ...data.nodesNoSlug,
    ...data.releaseNotesNoSlug,
  ]

  const publishedArchiveSlugs = new Set(archivePages.map((a) => a.slug))

  const urlMap = new Map() // canonical path → doc info
  const duplicates = []
  const allDocs = [
    ...pages.map((d) => ({ ...d, docType: 'page' })),
    ...articles.map((d) => ({ ...d, docType: 'article' })),
    ...caseStudies.map((d) => ({ ...d, docType: 'caseStudy' })),
    ...nodes.map((d) => ({ ...d, docType: 'node' })),
    ...releaseNotes.map((d) => ({ ...d, docType: 'releaseNote' })),
  ]
  for (const doc of allDocs) {
    const path = getCanonicalPath({ docType: doc.docType, slug: doc.slug })
    if (!path) continue
    if (urlMap.has(path)) duplicates.push({ path, docs: [urlMap.get(path), doc] })
    else urlMap.set(path, doc)
  }

  const reservedCollisions = pages.filter((p) => RESERVED_PAGE_SLUGS.includes(p.slug))

  // Nav items arrive already resolved to { label, url, children } (validate-urls.js runs the live resolver).
  const navWarnings = []
  const navReport = []
  for (const nav of data.navItems ?? []) {
    if (!nav.items?.length) continue
    const items = nav.items.map((item) => {
      const judged = judgeNavLink(item, publishedArchiveSlugs)
      navWarnings.push(...judged.warnings)
      const children = (item.children ?? []).map((child) => {
        const c = judgeNavLink(child, publishedArchiveSlugs)
        navWarnings.push(...c.warnings)
        return c
      })
      return { ...judged, children }
    })
    navReport.push({ title: nav.title, items })
  }

  return {
    totalDocs: allDocs.length,
    duplicates,
    missingSlug,
    reservedCollisions,
    navReport,
    navWarnings,
    errors: duplicates.length + reservedCollisions.length,
    warnings: missingSlug.length + navWarnings.length,
  }
}

