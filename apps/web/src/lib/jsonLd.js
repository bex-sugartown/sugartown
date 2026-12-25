/**
 * jsonLd.js — schema.org JSON-LD generation utilities (SUG-58)
 *
 * Usage:
 *   import { generateJsonLd } from '../lib/jsonLd'
 *   const jsonLd = generateJsonLd(doc, siteSettings)
 *   return <SeoHead seo={seo} jsonLd={jsonLd} />
 *
 * generateJsonLd() returns a JSON-LD @graph containing:
 *   - Organization (always, site-wide)
 *   - WebSite (always, site-wide)
 *   - Article | Person | WebPage | ProfilePage (per doc._type, if doc provided)
 *
 * Pass doc=null for pages without a Sanity document (e.g. archive pages).
 */
import { getCanonicalPath, GLOSSARY_ROUTES } from './routes.js' // .js: scripts/prerender-content.mjs imports this file in plain Node

// ─── helpers ──────────────────────────────────────────────────────────────────

function siteBase(siteSettings) {
  return (siteSettings?.siteUrl || 'https://sugartown.io').replace(/\/$/, '')
}

function resolveSlug(slug) {
  if (!slug) return null
  return typeof slug === 'string' ? slug : (slug.current ?? null)
}

// ─── site-level schemas ───────────────────────────────────────────────────────

function buildOrganization(siteSettings, base) {
  const logoUrl = siteSettings?.defaultOgImage?.asset?.url ?? null
  return {
    '@type': 'Organization',
    '@id': `${base}/#organization`,
    name: siteSettings?.siteTitle || 'Sugartown',
    url: base,
    ...(siteSettings?.tagline ? { description: siteSettings.tagline } : {}),
    ...(logoUrl ? { logo: { '@type': 'ImageObject', url: logoUrl } } : {}),
  }
}

function buildWebSite(siteSettings, base) {
  return {
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    url: base,
    name: siteSettings?.siteTitle || 'Sugartown',
    publisher: { '@id': `${base}/#organization` },
  }
}

// ─── page-level schemas ───────────────────────────────────────────────────────

function buildAuthorRef(person, base) {
  const slug = resolveSlug(person.slug)
  const path = slug ? getCanonicalPath({ docType: 'person', slug }) : null
  return {
    '@type': 'Person',
    name: person.name,
    ...(path ? { url: `${base}${path}` } : {}),
  }
}

function buildArticle(doc, base, imageUrl) {
  const slug = resolveSlug(doc.slug)
  const path = slug ? getCanonicalPath({ docType: doc._type, slug }) : null
  const authors = (doc.authors || []).map(a => buildAuthorRef(a, base))
  return {
    '@type': 'Article',
    headline: doc.title,
    ...(imageUrl ? { image: imageUrl } : {}),
    ...(doc.excerpt ? { description: doc.excerpt } : {}),
    ...(path ? { url: `${base}${path}` } : {}),
    ...(doc.publishedAt ? { datePublished: doc.publishedAt } : {}),
    ...(doc.updatedAt ? { dateModified: doc.updatedAt } : {}),
    ...(authors.length === 1 ? { author: authors[0] } : {}),
    ...(authors.length > 1 ? { author: authors } : {}),
    publisher: { '@id': `${base}/#organization` },
    isPartOf: { '@id': `${base}/#website` },
  }
}

/**
 * Other names the person is found under: the short name (Bex) and first name plus surname when the
 * full name has a middle name (Becky Alice Head gives Becky Head). `name` stays the name the page
 * shows, so structured data matches the visible text.
 */
export function personAlternateNames(doc) {
  const full = (doc.name || '').trim()
  const parts = full.split(/\s+/).filter(Boolean)
  const firstLast = parts.length > 2 ? `${parts[0]} ${parts[parts.length - 1]}` : null
  return [...new Set([doc.shortName, firstLast].map(v => (v || '').trim()).filter(v => v && v !== full))]
}

function buildPerson(doc, base) {
  const slug = resolveSlug(doc.slug)
  const path = slug ? getCanonicalPath({ docType: 'person', slug }) : null
  // #258: sameAs holds profile URLs only. A mailto: or a bare address is not a profile, and Sanity
  // values can carry stray whitespace.
  const sameAs = [...new Set((doc.socialLinks || [])
    .map(l => (l.url || '').trim())
    .filter(u => /^https?:\/\//i.test(u)))]
  const alternateName = personAlternateNames(doc)
  const imageUrl = doc.image?.asset?.url ?? null
  const id = path ? `${base}${path}/#person` : undefined
  return {
    '@type': 'Person',
    ...(id ? { '@id': id } : {}),
    name: doc.name,
    ...(alternateName.length ? { alternateName } : {}),
    ...(doc.headline ? { description: doc.headline } : {}),
    ...(doc.titles?.[0] ? { jobTitle: doc.titles[0] } : {}),
    ...(path ? { url: `${base}${path}` } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(doc.location ? { address: doc.location } : {}),
    ...(doc.expertise?.length ? { knowsAbout: doc.expertise.map(e => e.name) } : {}),
  }
}

// #258: /services is a WebPage. Only /about is a profile page, because its mainEntity is the person.
const PROFILE_PAGE_SLUGS = new Set(['about'])

function buildCreativeWork(doc, base, imageUrl) {
  const slug = resolveSlug(doc.slug)
  const path = slug ? getCanonicalPath({ docType: doc._type, slug }) : null
  const authors = (doc.authors || []).map(a => buildAuthorRef(a, base))
  return {
    '@type': 'CreativeWork',
    name: doc.title,
    ...(imageUrl ? { image: imageUrl } : {}),
    ...(doc.excerpt ? { description: doc.excerpt } : {}),
    ...(path ? { url: `${base}${path}` } : {}),
    ...(doc.publishedAt ? { datePublished: doc.publishedAt } : {}),
    ...(doc.updatedAt ? { dateModified: doc.updatedAt } : {}),
    ...(authors.length === 1 ? { author: authors[0] } : {}),
    ...(authors.length > 1 ? { author: authors } : {}),
    publisher: { '@id': `${base}/#organization` },
    isPartOf: { '@id': `${base}/#website` },
  }
}

// project: same type as caseStudy. schema.org's Project type is pending and Google reads
// CreativeWork, so the page is a CreativeWork named for the project (#83).
function buildProject(doc, base) {
  const slug = resolveSlug(doc.slug)
  const path = slug ? getCanonicalPath({ docType: 'project', slug }) : null
  return {
    '@type': 'CreativeWork',
    name: doc.name,
    ...(doc.description ? { description: doc.description } : {}),
    ...(path ? { url: `${base}${path}` } : {}),
    publisher: { '@id': `${base}/#organization` },
    isPartOf: { '@id': `${base}/#website` },
  }
}

// tool: the page is a reference page about a third-party tool, not the tool's own download
// or pricing page. SoftwareApplication as the page type invites Google's software rich result,
// which requires offers or ratings this page does not carry. So the page is a WebPage and the
// tool is its `about` (#83). `description` is public reader copy, not an editor note: the
// Studio field says so, and the 3 tools that carried "Tag when…" guidance were cleaned (#211).
function buildTool(doc, base) {
  const slug = resolveSlug(doc.slug)
  const path = slug ? getCanonicalPath({ docType: 'tool', slug }) : null
  const logoUrl = doc.logo?.asset?.url
  return {
    '@type': 'WebPage',
    name: doc.name,
    ...(doc.description ? { description: doc.description } : {}),
    ...(path ? { url: `${base}${path}` } : {}),
    about: {
      '@type': 'SoftwareApplication',
      name: doc.name,
      ...(doc.description ? { description: doc.description } : {}),
      ...(doc.url ? { url: doc.url } : {}),
      ...(logoUrl ? { image: logoUrl } : {}),
    },
    isPartOf: { '@id': `${base}/#website` },
  }
}

function extractPlainText(blocks) {
  if (!Array.isArray(blocks)) return ''
  return blocks
    .filter(b => b._type === 'block')
    .map(b => (b.children || []).map(c => c.text || '').join(''))
    .join(' ')
    .trim()
}

function buildFaqPage(faqItems, doc, base) {
  const slug = resolveSlug(doc.slug)
  const path = slug ? getCanonicalPath({ docType: doc._type, slug }) : null
  return {
    '@type': 'FAQPage',
    ...(path ? { url: `${base}${path}` } : {}),
    mainEntity: faqItems.map(item => ({
      '@type': 'Question',
      name: item.title,
      acceptedAnswer: {
        '@type': 'Answer',
        text: extractPlainText(item.content),
      },
    })),
  }
}

function buildPage(doc, base) {
  const slug = resolveSlug(doc.slug)
  const path = slug ? getCanonicalPath({ docType: 'page', slug }) : null
  const isProfile = slug && PROFILE_PAGE_SLUGS.has(slug)
  return {
    '@type': isProfile ? 'ProfilePage' : 'WebPage',
    name: doc.title,
    ...(path ? { url: `${base}${path}` } : {}),
    isPartOf: { '@id': `${base}/#website` },
    publisher: { '@id': `${base}/#organization` },
  }
}

// ─── glossary term (was inline in GlossaryTermPage; shared with the prerender, #82) ───

function blocksToText(blocks) {
  if (!blocks?.length) return ''
  return blocks.map((b) => b.children?.map((c) => c.text).join('') ?? '').join(' ')
}

/** DefinedTerm JSON-LD for a glossaryTerm doc ({ term, slug, definition }). */
export function generateDefinedTermJsonLd(term, siteSettings) {
  const base = siteBase(siteSettings)
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    name: term.term,
    description: blocksToText(term.definition),
    url: `${base}${getCanonicalPath({ docType: 'glossaryTerm', slug: term.slug })}`,
    inDefinedTermSet: {
      '@type': 'DefinedTermSet',
      name: 'Sugartown Glossary',
      url: `${base}${GLOSSARY_ROUTES.root}`,
    },
  }
}

// ─── main export ──────────────────────────────────────────────────────────────

/**
 * generateJsonLd(doc, siteSettings) → JSON-LD @graph object
 *
 * Returns a single JSON-LD object with @context and @graph.
 * Pass directly as the jsonLd prop on SeoHead.
 * Pass doc=null for pages without a specific content document.
 * `imageUrl` (optional): the page's share image URL, added as `image` on Article and CreativeWork (#258).
 */
const TLDR_TYPES = new Set(['article', 'node', 'caseStudy', 'page'])

export function generateJsonLd(doc, siteSettings, { imageUrl = null } = {}) {
  const base = siteBase(siteSettings)
  /** @type {any[]} */
  const graph = [
    buildOrganization(siteSettings, base),
    buildWebSite(siteSettings, base),
  ]

  if (doc?._type) {
    /** @type {any} */
    let pageSchema = null
    switch (doc._type) {
      case 'article':
      case 'releaseNote':
      case 'node':
        pageSchema = buildArticle(doc, base, imageUrl)
        break
      case 'caseStudy':
        pageSchema = buildCreativeWork(doc, base, imageUrl)
        break
      case 'person':
        pageSchema = buildPerson(doc, base)
        break
      case 'project':
        pageSchema = buildProject(doc, base)
        break
      case 'tool':
        pageSchema = buildTool(doc, base)
        break
      case 'page':
        pageSchema = buildPage(doc, base)
        if (doc.primaryPerson) {
          const personNode = buildPerson(doc.primaryPerson, base)
          graph.push(personNode)
          if (personNode['@id']) {
            pageSchema.mainEntity = { '@id': personNode['@id'] }
          }
        }
        break
    }
    // ST-292: the on-page TL;DR is the abstract; `description` stays on excerpt.
    if (pageSchema && TLDR_TYPES.has(doc._type) && Array.isArray(doc.tldr)) {
      const abstract = blocksToText(doc.tldr)
      if (abstract) pageSchema.abstract = abstract
    }
    if (pageSchema) graph.push(pageSchema)

    // FAQPage — emitted when any section is an accordionSection with semantic: 'faq'
    const faqSection = (doc.sections || []).find(
      s => s._type === 'accordionSection' && s.semantic === 'faq' && s.items?.length
    )
    if (faqSection) {
      graph.push(buildFaqPage(faqSection.items, doc, base))
    }
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}
