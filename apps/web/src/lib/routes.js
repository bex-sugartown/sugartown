/**
 * Route Registry — Canonical URL Authority
 *
 * Single source of truth for all URL patterns, canonical path building,
 * and route classification. Every URL in the app must be produced by
 * this module. No path strings should be hard-coded elsewhere.
 *
 * URL namespace scheme (industry standard multi-type CMS):
 *   /                         → homepage (singleton)
 *   /:slug                    → page type (root pages: /about, /contact, etc.)
 *   /articles/:slug           → article type
 *   /case-studies/:slug       → caseStudy type
 *   /platform/releases/:slug  → releaseNote type (moved from /releases, #613)
 *   /nodes/:slug              → node type (knowledge graph)
 *   /series/:slug             → series type
 *   /series                   → series index (code-routed)
 *   /articles                 → article archive landing
 *   /case-studies             → caseStudy archive landing
 *   /nodes                    → Agentic Caucus Nodes archive landing
 *   /knowledge-graph          → site-wide cross-type graph (SiteGraphPage — Phase 3)
 *   /tags/:slug               → tag taxonomy detail
 *   /categories/:slug         → category taxonomy detail
 *   /projects/:slug           → project taxonomy detail
 *   /people/:slug             → person taxonomy detail
 *   /tools/:slug              → tool taxonomy detail
 */

import { MOVED_ARCHIVE_PATHS, TYPE_LABELS, TYPE_NAMESPACES, TAXONOMY_NAMESPACES, TYPE_ARCHIVE_PATHS } from './contentTypes.js'

// ─── Namespace prefixes ──────────────────────────────────────────────────────
// Derived from the registry in contentTypes.js; add or change a type there.

export { TYPE_LABELS, TYPE_NAMESPACES, TAXONOMY_NAMESPACES }

/**
 * GLOSSARY_ROUTES — canonical paths for the /glossary section.
 * All glossary links must be built from these constants or getCanonicalPath().
 */
export const GLOSSARY_ROUTES = {
  root: '/glossary',
}

/** SERIES_ROUTES: the series index. A series page comes from getCanonicalPath(). */
export const SERIES_ROUTES = {
  root: '/series',
}

/** The library (every content type), its breadcrumb, and the site-wide graph. */
export const LIBRARY_PATH = '/library'
export const LIBRARY_CRUMB = { label: 'Library', href: LIBRARY_PATH }
export const PLATFORM_CRUMB = { label: 'Platform', href: '/platform' }

/** Site search (#39). The query goes in ?q=. */
export const SEARCH_PATH = '/search'

/** The page that lists every page. */
export const SITEMAP_PATH = '/sitemap'

/** The archivePage slug behind an archive path: '/platform/releases' → 'releases'. */
export function archiveSlugForPath(path) {
  const moved = Object.entries(MOVED_ARCHIVE_PATHS).find(([, p]) => p === path)
  return moved ? moved[0] : path.replace(/^\//, '')
}
export const KNOWLEDGE_GRAPH_PATH = '/knowledge-graph'

// ⚠️  PLURALIZATION WARNING: taxonomy prefixes are irregular (category → categories, person →
// people). Never build a URL segment by adding 's' to a _type; read TAXONOMY_NAMESPACES.

// ─── Platform routes ─────────────────────────────────────────────────────────

/**
 * PLATFORM_ROUTES — canonical paths for the /platform/ section.
 *
 * All /platform/* links must be built from these constants.
 * Never hard-code /platform path strings in components.
 */
export const PLATFORM_ROUTES = {
  root:           '/platform',
  governance:     '/platform/governance',
  monorepo:       '/platform/monorepo',
  cms:            '/platform/cms',
  designSystem:   '/platform/design-system',

  dsRegistry:     '/platform/design-system/registry',
  dsSections:     '/platform/design-system/sections',

  cmsContentModels: '/platform/cms/content-models',
}

/**
 * FIGJAM_URLS — canonical embed URLs for FigJam boards used in the platform section.
 *
 * Render as <iframe src={FIGJAM_URLS.x} width="100%" height="450" loading="lazy" allowFullScreen />.
 * Never hard-code these URLs in page components.
 * `footer=false` hides Figma's strip, whose edit date stayed at "8 months ago" after an edit (#576).
 */
export const FIGJAM_URLS = {
  cmsContentModel: 'https://embed.figma.com/board/7nrFmcTSfHpETfnHQUnz0R/Sugartown-Sanity.io-Content-Model?node-id=0-1&embed-host=share',
  dsArchitecture:  'https://embed.figma.com/board/W8TpyE6jZbDgLW8B3jDPBA/Sugartown-Design-System-Architecture--Vertical-?node-id=0-1&embed-host=share&footer=false',
}

// ─── External trust links ────────────────────────────────────────────────────

const REPO_URL = 'https://github.com/bex-sugartown/sugartown'

/** GitHub address of a file on `main`, e.g. repoFileUrl('docs/epic-template.md'). */
export const repoFileUrl = (path) => `${REPO_URL}/blob/main/${path}`

/** GitHub address of one issue. */
export const issueUrl = (number) => `${REPO_URL}/issues/${number}`

/**
 * TRUST_LINKS — canonical external URLs for trust/transparency surfaces.
 *
 * Version badge, stat rail, and colophon version link all point here.
 * Never hard-code these URLs in components — import from here.
 */
export const TRUST_LINKS = {
  changelog:  repoFileUrl('CHANGELOG.md'),
  security:   `${REPO_URL}/security`,
  commits:    `${REPO_URL}/commits/main`,
  // The project board is private (404 for visitors, #168); open issues are public.
  issues:     `${REPO_URL}/issues?q=is%3Aopen`,
  ciRuns:     `${REPO_URL}/actions/workflows/ci.yml`,
  storybook:  'https://pinkmoon.sugartown.io/',
}

// ─── Footer utility links ─────────────────────────────────────────────────────

/**
 * FOOTER_UTILITY_LINKS — canonical legal/utility row in the site footer.
 *
 * These are root-level page slugs (/:slug) that don't belong in primary nav
 * but must be reachable from every page. Import from here — never define
 * path strings inline in Footer.jsx or any other component.
 */
export const PRIVACY_PATH = '/privacy-and-terms'
export const AI_ETHICS_PATH = '/ai-ethics'

export const FOOTER_UTILITY_LINKS = [
  { label: 'AI Ethics',            path: AI_ETHICS_PATH },
  { label: 'Privacy & Terms of Use', path: PRIVACY_PATH },
  { label: 'Sitemap',              path: SITEMAP_PATH },
  { label: 'Contact',              path: '/contact' },
]

// ─── Archive paths ───────────────────────────────────────────────────────────

/**
 * Canonical archive (listing) paths.
 * These resolve to landing pages that do not require a Sanity doc lookup.
 * Used by the router and nav validation.
 */
export const ARCHIVE_PATHS = [
  ...Object.values(TYPE_ARCHIVE_PATHS),
  LIBRARY_PATH,
  KNOWLEDGE_GRAPH_PATH, // site-wide graph (SiteGraphPage)
]

// ─── Taxonomy base paths ─────────────────────────────────────────────────────

/**
 * Reserved taxonomy namespace prefixes (placeholder routes).
 * No live content required — rendered as "coming soon" until Stage 4.
 */
export const TAXONOMY_BASE_PATHS = Object.values(TAXONOMY_NAMESPACES).map((ns) => `/${ns}`)

// ─── Reserved root segments ──────────────────────────────────────────────────

/**
 * First URL segments that belong to a namespace, archive or taxonomy route, so a page doc
 * (/:slug) must never use one as its slug: the route would shadow it. Read by validateNavItem
 * below and by `pnpm validate:urls` (#354).
 */
export const RESERVED_ROOT_SEGMENTS = [
  ...new Set([
    ...Object.values(TYPE_NAMESPACES),
    ...ARCHIVE_PATHS.map((p) => p.replace(/^\//, '')),
    ...TAXONOMY_BASE_PATHS.map((p) => p.replace(/^\//, '')),
    ...Object.keys(MOVED_ARCHIVE_PATHS), // the old addresses still redirect
    SEARCH_PATH.slice(1),
  ]),
// A path under /platform is not a root segment: "platform" itself is a page doc.
].filter((segment) => !segment.includes('/'))

// ─── Slug normalization ───────────────────────────────────────────────────────

/**
 * normalizeSlug(input) → string
 *
 * Strips leading/trailing slashes and whitespace.
 * Returns empty string if input is null/undefined/empty.
 * Does NOT force lower-case — Sanity slug fields already enforce it.
 */
export function normalizeSlug(input) {
  if (!input || typeof input !== 'string') return ''
  return input.replace(/^\/+|\/+$/g, '').trim()
}

// ─── Canonical path builder ───────────────────────────────────────────────────

/**
 * getCanonicalPath({ docType, slug }) → string
 *
 * Returns the canonical URL path for a given Sanity document.
 * This is the ONLY place URLs are constructed from doc type + slug.
 *
 * @param {object} params
 * @param {string} params.docType  – Sanity _type (e.g. "article", "page", "node")
 * @param {string} params.slug     – slug.current value
 * @returns {string} Canonical path (always starts with /)
 *
 * Examples:
 *   getCanonicalPath({ docType: 'article', slug: 'my-article' }) → '/articles/my-article'
 *   getCanonicalPath({ docType: 'caseStudy', slug: 'acme' })   → '/case-studies/acme'
 *   getCanonicalPath({ docType: 'node', slug: 'gpt-4' })       → '/nodes/gpt-4'
 *   getCanonicalPath({ docType: 'page', slug: 'about' })       → '/about'
 */
export function getCanonicalPath({ docType, slug }) {
  const s = normalizeSlug(slug)
  if (!s) {
    console.warn(`[routes] getCanonicalPath: empty slug for docType="${docType}"`)
    return '/'
  }

  if (docType === 'archivePage' && MOVED_ARCHIVE_PATHS[s]) return MOVED_ARCHIVE_PATHS[s]

  if (docType === 'page' || docType === 'archivePage') {
    return `/${s}`
  }

  // Check content type namespaces first
  const contentPrefix = TYPE_NAMESPACES[docType]
  if (contentPrefix) {
    return `/${contentPrefix}/${s}`
  }

  // Check taxonomy namespaces
  const taxonomyPrefix = TAXONOMY_NAMESPACES[docType]
  if (taxonomyPrefix) {
    return `/${taxonomyPrefix}/${s}`
  }

  console.warn(`[routes] getCanonicalPath: unknown docType="${docType}", slug="${s}"`)
  return `/${s}`
}

// ─── Archive path for a doc type ─────────────────────────────────────────────

/**
 * getArchivePath(docType) → string | null
 *
 * Returns the canonical archive path for a content type.
 */
export function getArchivePath(docType) {
  return TYPE_ARCHIVE_PATHS[docType] ?? null
}

/**
 * getTypeEyebrow(docType, typed) → { label, href } | null
 *
 * An empty typed eyebrow, or one that is just the type's own label, is the automatic
 * case: label plus archive link. Any other typed text is a custom override: no link.
 */
export function getTypeEyebrow(docType, typed) {
  const label = TYPE_LABELS[docType]
  const href = getArchivePath(docType)
  if (!label || !href) return null
  const text = (typed ?? '').trim()
  // The plural also counts as automatic: release notes carry "Release Notes" today.
  const norm = (v) => v.toLowerCase().replace(/ies$/, 'y').replace(/s$/, '')
  if (text && norm(text) !== norm(label)) return null
  return { label, href }
}

/**
 * getSeriesEyebrow(series, partNumber) → { label, href } | null
 *
 * The linked half of "Series · Career Engineering, Part 2", which replaces the type label on a
 * piece in a series (#396). No part number: the series title alone.
 */
export function getSeriesEyebrow(series, partNumber) {
  if (!series?.title || !series.slug) return null
  return {
    label: partNumber ? `${series.title}, Part ${partNumber}` : series.title,
    href: getCanonicalPath({ docType: 'series', slug: series.slug }),
  }
}

// ─── Route classification helpers ────────────────────────────────────────────

/**
 * isArchivePath(pathname) → boolean
 * Returns true if the pathname is a known archive landing page.
 */
export function isArchivePath(pathname) {
  return ARCHIVE_PATHS.includes(pathname)
}

/**
 * isTaxonomyPath(pathname) → boolean
 * Returns true if the pathname starts with a reserved taxonomy base path.
 */
export function isTaxonomyPath(pathname) {
  return TAXONOMY_BASE_PATHS.some((base) => pathname === base || pathname.startsWith(base + '/'))
}

// ─── Navigation validation (dev-only) ────────────────────────────────────────

/**
 * validateNavItem(url) → { valid: boolean, reason?: string }
 *
 * Warns if a nav item URL is not a recognised canonical path. The one nav check: NavigationItem
 * runs it in dev, and `pnpm validate:urls` runs it on every nav doc (#354).
 * External URLs (http/https) are always considered valid and skipped.
 */
export function validateNavItem(rawUrl) {
  if (!rawUrl) return { valid: false, reason: 'url is empty/null' }

  // External links are out of scope
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    return { valid: true }
  }

  // Normalise trailing slash (except root "/")
  const url = rawUrl.length > 1 ? rawUrl.replace(/\/+$/, '') : rawUrl

  if (url !== rawUrl) {
    // Trailing slash — check if the normalised path is valid, report either way
    const inner = validateNavItem(url)
    if (inner.valid) {
      return {
        valid: false,
        reason: `trailing slash — canonical path is "${url}" (update in Sanity nav)`,
      }
    }
  }

  // Root (homepage)
  if (url === '/') return { valid: true }

  // Known archive paths
  if (isArchivePath(url)) return { valid: true }

  // Code-routed sections: the glossary and series indexes, search and the platform pages (exact paths only)
  if ([GLOSSARY_ROUTES.root, SERIES_ROUTES.root, SEARCH_PATH].includes(url)) return { valid: true }
  if (Object.values(PLATFORM_ROUTES).includes(url)) return { valid: true }

  // Reserved taxonomy paths
  if (isTaxonomyPath(url)) return { valid: true }

  // Namespaced content paths: /articles/*, /case-studies/*, /nodes/*
  const namespacePrefixes = Object.values(TYPE_NAMESPACES).map((p) => `/${p}/`)
  if (namespacePrefixes.some((prefix) => url.startsWith(prefix))) {
    return { valid: true }
  }

  // Root page: /:slug (single segment, no reserved prefix).
  // Multi-segment paths and single segments that ARE reserved prefixes (e.g. /articles alone)
  // are rejected below.
  //
  // Non-canonical content paths like /articles-no-prefix/my-article (2 segments, no known
  // namespace prefix) fall through all checks above and are caught by the final `return false`.
  // A bare content slug /my-article (1 segment) resolves as a /:slug root page — this is
  // intentional: the router hands it to RootPage, which 404s if no page doc is found.
  const segments = url.replace(/^\//, '').split('/')
  // Single-segment paths that are NOT reserved segments are valid root page candidates.
  // Single-segment paths that ARE reserved (e.g. /articles, /nodes) are already
  // caught by isArchivePath() above — so they won't reach this branch.
  if (segments.length === 1 && !RESERVED_ROOT_SEGMENTS.includes(segments[0])) {
    return { valid: true }
  }

  // All other paths — including multi-segment paths with unrecognised prefixes — are invalid.
  return {
    valid: false,
    reason: `"${url}" does not match any canonical route pattern`,
  }
}
