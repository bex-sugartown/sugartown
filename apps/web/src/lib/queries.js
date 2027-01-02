// GROQ queries for fetching Sanity content
//
// All queries for Sugartown CMS: site settings, pages, nodes, articles, case studies, taxonomy.
// Site-wide config (header, footer, nav, preheader) comes from siteSettingsQuery.
// Page content uses composable sections fetched via pageBySlugQuery.
//
// SEO: detail queries embed SEO_FRAGMENT from src/lib/seo.js.
// Use resolveSeo() in page components to merge doc overrides with site defaults.

// Explicit .js extensions and no import of sanity.js, direct or transitive: plain Node
// loads this file for validate-filters.js (#245). AI_PROVENANCE_PROJECTION comes from
// shareImage.js, not provenance.js, because provenance.js imports sanity.js, which reads
// import.meta.env and fails under Node.
import { SEO_FRAGMENT, SITE_SEO_FRAGMENT } from './seo.js'
import { AI_PROVENANCE_PROJECTION } from './shareImage.js'
import { JSONLD_PRIMARY_PERSON_SELECT } from './jsonLdQueries.js'
import { MOVED_ARCHIVE_PATHS, TYPE_NAMESPACES, TAXONOMY_NAMESPACES, SEARCH_TYPES, SITEMAP_TYPES, TAXONOMY_REFS, SERIES_PARTS } from './contentTypes.js'
import { INDEXABILITY_FIELDS } from './indexability.js'

// ---- TAXONOMY FRAGMENTS (centralized — use in every query that expands categories/projects) ----
// Stage 4: PERSON_FRAGMENT and TAG_FRAGMENT added alongside existing fragments.
// All five taxonomy primitives (person, project, category, tag, tool) have canonical fragments.

/**
 * PERSON_FRAGMENT
 * Expand a single person (author) reference or an array item.
 * Usage in GROQ: authors[]->{${PERSON_FRAGMENT}}
 */
const PERSON_FRAGMENT = `
  _id,
  name,
  shortName,
  "slug": slug.current,
  titles,
  "primaryTitle": titles[0],
  image{
    asset->{_id, url},
    alt
  },
  links[]{
    label,
    url,
    kind
  }
`

/**
 * CATEGORY_FRAGMENT
 * Expand a single category reference or an array item.
 * category stores colorHex as a @sanity/color-input object; projected as .hex string.
 * parent-> is projected to support optional groupByParent in buildFilterModel().
 * Usage in GROQ: categories[]->{${CATEGORY_FRAGMENT}}
 */
const CATEGORY_FRAGMENT = `
  _id,
  name,
  "slug": slug.current,
  "colorHex": colorHex.hex,
  "parent": parent->{ _id, name, "slug": slug.current }
`

/**
 * TAG_FRAGMENT
 * Expand a single tag reference or an array item.
 * Usage in GROQ: tags[]->{${TAG_FRAGMENT}}
 */
const TAG_FRAGMENT = `
  _id,
  name,
  "slug": slug.current
`

/**
 * TOOL_FRAGMENT
 * Expand a single tool reference or an array item.
 * Usage in GROQ: tools[]->{${TOOL_FRAGMENT}}
 */
const TOOL_FRAGMENT = `
  _id,
  name,
  "slug": slug.current
`

/**
 * PROJECT_FRAGMENT
 * Expand a single project reference or an array item.
 * project stores colorHex as a @sanity/color-input object; projected as .hex string.
 * Usage in GROQ: projects[]->{${PROJECT_FRAGMENT}}
 */
const PROJECT_FRAGMENT = `
  _id,
  projectId,
  name,
  "slug": slug.current,
  status,
  "colorHex": colorHex.hex
`

/**
 * GLOSSARY_TERM_FRAGMENT
 * Compact projection for glossary term references in popovers and Ledger chips.
 * Usage: relatedTerms[]->{${GLOSSARY_TERM_FRAGMENT}}
 */
const GLOSSARY_TERM_FRAGMENT = `
  _id,
  term,
  abbreviation,
  "slug": slug.current,
  "definitionPreview": definition[0..0]
`

/**
 * INLINE_TERMS_PROJECTION
 * Every glossary term linked inline anywhere in a document's sections, for the Ledger
 * TERMS chips. Reads each place a section holds Portable Text: `content` (text sections),
 * `body` (callouts) and `items[].content` (accordions). A chip is derived from a link, never
 * maintained by hand. Add a path here when a new section type carries rich text.
 * Usage: "inlineTerms": ${INLINE_TERMS_PROJECTION}
 */
const INLINE_TERMS_PROJECTION = `
    coalesce(sections[].content[].markDefs[_type == "glossaryTermRef"].term->{${GLOSSARY_TERM_FRAGMENT}}, [])
    + coalesce(sections[].body[].markDefs[_type == "glossaryTermRef"].term->{${GLOSSARY_TERM_FRAGMENT}}, [])
    + coalesce(sections[].items[].content[].markDefs[_type == "glossaryTermRef"].term->{${GLOSSARY_TERM_FRAGMENT}}, [])
    + coalesce(tldr[].markDefs[_type == "glossaryTermRef"].term->{${GLOSSARY_TERM_FRAGMENT}}, [])
`

/**
 * TAXONOMY_FRAGMENT
 * Composite canonical taxonomy projection for all top-level content types.
 * Bundles all five taxonomy primitives into a single reusable spread.
 * Usage in GROQ: spread at document level — ${TAXONOMY_FRAGMENT}
 */
const TAXONOMY_FRAGMENT = `
  "authors": authors[]->{${PERSON_FRAGMENT}},
  "categories": categories[]->{${CATEGORY_FRAGMENT}},
  "tags": tags[]->{${TAG_FRAGMENT}},
  "projects": projects[]->{${PROJECT_FRAGMENT}},
  "tools": tools[]->{${TOOL_FRAGMENT}}
`

// ---- LINK ITEM RESOLUTION ----
// Resolves a linkItem object to the flat { url, label, openInNewTab } shape
// that web components expect. Handles both internal refs and external URLs.
// Usage: "url": ${LINKITEM_URL}, or spread the full fragment.
//
// For internal refs the URL is built from the referenced doc's _type + slug, with the prefixes
// getCanonicalPath() uses (contentTypes.js). page and archivePage have none: they sit at /:slug.

/** GROQ inside the referenced doc: its canonical path. Null when the doc has no slug. */
const CANONICAL_PATH_EXPR = `"/" + select(${Object.entries({ ...TYPE_NAMESPACES, ...TAXONOMY_NAMESPACES })
  .map(([type, ns]) => `_type == "${type}" => "${ns}/"`)
  .join(', ')}, ${Object.entries(MOVED_ARCHIVE_PATHS)
  .map(([slug, path]) => `_type == "archivePage" && slug.current == "${slug}" => "${path.slice(1, -slug.length)}", `)
  .join('')}"") + slug.current`

/** The select() that turns a linkItem into a URL. `at` is the path to the linkItem, '' inside it. */
export const linkItemUrlExpr = (at) => `select(
  ${at}type == "internal" => ${at}internalRef->{"path": ${CANONICAL_PATH_EXPR}}.path,
  ${at}type == "external" => ${at}externalUrl
)`

const LINKITEM_URL_EXPR = linkItemUrlExpr('link.')

/** For use inside a `link { ... }` sub-projection, where the linkItem fields have no prefix. */
const LINKITEM_URL_EXPR_BARE = linkItemUrlExpr('')

/**
 * LINKITEM_FRAGMENT — resolves linkItem to flat shape for web components.
 * Use inside a ctaButtonDoc or any doc that has a `link` field of type linkItem.
 * Produces: { url, label, openInNewTab }
 */
const LINKITEM_FRAGMENT = `
  "url": ${LINKITEM_URL_EXPR},
  "label": link.label,
  "openInNewTab": link.openInNewTab
`

// ---- PORTABLE TEXT INTERNAL LINK RESOLUTION ----
// When PortableText content contains link marks with type === 'internal',
// the markDefs need dereferencing to resolve internalRef → _type + slug.
// This projection is spread inside content[] array projections.

// ST-178: stamped copies of AI-generated images; the fragment lives in provenance.js (ST-181).

const PT_CONTENT_PROJECTION = `[] {
  ...,
  // Project richImage asset metadata dimensions so InlineImage can render
  // width/height attrs on <img> for CLS prevention (SUG-63 Phase 1b).
  // richImage.asset is an image object with its own asset ref — dereference
  // the inner ref (asset.asset->) per MEMORY.md nested image rule.
  _type == "richImage" => {
    ...,
    "dimensions": asset.asset->metadata.dimensions,
    ${AI_PROVENANCE_PROJECTION}
  },
  markDefs[] {
    ...,
    _type == "link" => {
      ...,
      "internalType": internalRef->_type,
      "internalSlug": internalRef->slug.current
    },
    _type == "glossaryTermRef" => {
      ...,
      "term": term->{
        _id,
        term,
        abbreviation,
        "slug": slug.current,
        "definitionPreview": definition[0..0]
      }
    }
  }
}`

// ---- SITE SETTINGS (header, footer, nav, preheader, branding) ----
export const siteSettingsQuery = `
  *[_type == "siteSettings"][0]{
    siteTitle,
    tagline,
    siteLogo{
      asset,
      alt,
      hotspot,
      crop
    },
    favicon{
      asset
    },
    footerLogo{
      asset,
      alt,
      hotspot,
      crop
    },
    primaryNav->{
      title,
      items[]{
        label,
        linkType,
        "internalPage": internalPage->{ _type, "slug": slug.current },
        "archiveRef": archiveRef->{ _type, "slug": slug.current },
        externalUrl,
        openInNewTab,
        link{ url, openInNewTab },
        children[]{
          label,
          linkType,
          "internalPage": internalPage->{ _type, "slug": slug.current },
          "archiveRef": archiveRef->{ _type, "slug": slug.current },
          externalUrl,
          openInNewTab,
          link{ url, openInNewTab }
        }
      }
    },
    headerCta->{
      _id,
      internalTitle,
      ${LINKITEM_FRAGMENT},
      style
    },
    preheader->{
      _id,
      title,
      message,
      ${LINKITEM_FRAGMENT},
      backgroundColor,
      publishAt,
      unpublishAt,
      timezone
    },
    footerColumns[]->{
      title,
      header,
      items[]{
        label,
        linkType,
        "internalPage": internalPage->{ _type, "slug": slug.current },
        "archiveRef": archiveRef->{ _type, "slug": slug.current },
        externalUrl,
        openInNewTab,
        link{ url, openInNewTab }
      }
    },
    socialLinks[]{
      platform,
      url,
      label,
      "icon": platform
    },
    copyrightText,
    footerToolchain[]->{ _id, name, "slug": slug.current },
    licenseLabel,
    licenseUrl,
    // SEO defaults (used by resolveSeo() as fallback for all pages)
    ${SITE_SEO_FRAGMENT}
  }
`

// ---- SECTIONS ----
// Every type that renders `sections` reads this one projection (#147, #335).
const SECTION_FIELDS = `
  _type,
  _key,
  _type in ["heroSection", "hero"] => {
    heading,
    subheading,
    eyebrow,
    imageTreatment,
    imageWidth,
    backgroundImage {
      asset->,
      alt,
      crop,
      hotspot,
      aiGenerated,
      aiTool,
      ${AI_PROVENANCE_PROJECTION}
    },
    "ctas": ctas[]{ "label": coalesce(link.label, link.internalRef->title, link.internalRef->name, text), "url": ${LINKITEM_URL_EXPR}, "openInNewTab": link.openInNewTab, style },
    showStatRail,
    showMetaFinePrint
  },
  _type == "textSection" => {
    heading,
    "content": content${PT_CONTENT_PROJECTION}
  },
  _type == "imageGallery" => {
    heading,
    layout,
    treatment,
    images[] {
      "asset": asset.asset->,
      "hotspot": asset.hotspot,
      "crop": asset.crop,
      alt,
      caption,
      credit,
      aiGenerated,
      aiTool,
      ${AI_PROVENANCE_PROJECTION},
      "link": link {
        type,
        "url": ${LINKITEM_URL_EXPR_BARE},
        label,
        openInNewTab
      },
      "legacyLinkUrl": linkUrl
    }
  },
  _type == "ctaSection" => {
    heading,
    description,
    buttons[] { "text": coalesce(link.label, text), "url": ${LINKITEM_URL_EXPR}, "openInNewTab": link.openInNewTab, style }
  },
  _type == "htmlSection" => {
    html,
    label
  },
  _type == "cardBuilderSection" => {
    heading,
    layout,
    cards[]{
      title,
      titleLink {
        type,
        "internalUrl": internalRef->slug.current,
        "internalType": internalRef->_type,
        externalUrl
      },
      image { asset->, alt, crop, hotspot, aiGenerated, aiTool, ${AI_PROVENANCE_PROJECTION} },
      overlay,
      eyebrow,
      subtitle,
      body${PT_CONTENT_PROJECTION},
      citations[]{
        text,
        link {
          type,
          "internalUrl": internalRef->slug.current,
          "internalType": internalRef->_type,
          "internalTitle": coalesce(internalRef->title, internalRef->name),
          externalUrl
        },
        linkLabel
      },
      tools[]->{ _id, "title": name, "slug": slug.current },
      tags[]->{ _id, "title": name, "slug": slug.current }
    }
  },
  _type == "calloutSection" => {
    variant,
    number,
    title,
    "body": body${PT_CONTENT_PROJECTION}
  },
  _type == "mermaidSection" => {
    code,
    caption,
    width
  },
  _type == "embedSection" => {
    url,
    title,
    caption,
    ratio,
    stillImage { asset->, crop, hotspot }
  },
  _type == "accordionSection" => {
    heading,
    semantic,
    multi,
    numbered,
    numberPrefix,
    items[] {
      _key,
      title,
      "content": content${PT_CONTENT_PROJECTION}
    }
  },
  _type == "trustReportSection" => {
    heading,
    reports,
    defaultFormFactor,
    cwvUrl,
    "reportType": reportType
  },
  _type == "citedBlock" => {
    heading,
    "body": body${PT_CONTENT_PROJECTION},
    references[]->{_id, _type, title, "slug": slug.current}
  },
  _type == "cardSection" => {
    number,
    name,
    title,
    kicker,
    items[] {
      _key,
      metric,
      valueAfter,
      valueBefore,
      impactStatement,
      evidenceType
    }
  }
`

const SECTIONS_PROJECTION = `sections[]{${SECTION_FIELDS}},`

// ---- KNOWLEDGE GRAPH NODES ----

export const nodeBySlugQuery = `
  *[_type == "node" && slug.current == $slug][0] {
    _id,

    _type,
    title,
    "slug": slug.current,
    "content": content${PT_CONTENT_PROJECTION},
    excerpt,
    // ST-292: the TL;DR, rendered by the Inset summary variant
    "tldr": tldr${PT_CONTENT_PROJECTION},
    ${SECTIONS_PROJECTION}
    aiTool,
    conversationType,
    "tools": tools[]->{${TOOL_FRAGMENT}},
    status,
    publishedAt,
    updatedAt,
    conversationLink,
    aiDisclosure,
    authors[]->{${PERSON_FRAGMENT}},
    categories[]->{${CATEGORY_FRAGMENT}},
    tags[]->{${TAG_FRAGMENT}},
    "inlineTerms": ${INLINE_TERMS_PROJECTION},
    projects[]->{${PROJECT_FRAGMENT}},
    related[]->{_id, _type, title, "slug": slug.current},
    readingTime,
    series->{_id, title, "slug": slug.current},
    partNumber,
    citations[],
    "prev": *[_type == "node" && defined(slug.current) && publishedAt < ^.publishedAt] | order(publishedAt desc)[0] {
      title, "slug": slug.current
    },
    "next": *[_type == "node" && defined(slug.current) && publishedAt > ^.publishedAt] | order(publishedAt asc)[0] {
      title, "slug": slug.current
    },
    ${SEO_FRAGMENT}
  }
`

// ---- ARTICLES ----

export const articleBySlugQuery = `
  *[_type == "article" && slug.current == $slug][0] {
    _id,

    _type,
    title,
    "slug": slug.current,
    "content": content${PT_CONTENT_PROJECTION},
    excerpt,
    // ST-292: the TL;DR, rendered by the Inset summary variant
    "tldr": tldr${PT_CONTENT_PROJECTION},
    ${SECTIONS_PROJECTION}
    author,
    aiDisclosure,
    authors[]->{${PERSON_FRAGMENT}},
    status,
    "tools": tools[]->{${TOOL_FRAGMENT}},
    publishedAt,
    updatedAt,
    categories[]->{${CATEGORY_FRAGMENT}},
    tags[]->{${TAG_FRAGMENT}},
    "inlineTerms": coalesce(content[].markDefs[_type == "glossaryTermRef"].term->{${GLOSSARY_TERM_FRAGMENT}}, [])
      + ${INLINE_TERMS_PROJECTION},
    projects[]->{${PROJECT_FRAGMENT}},
    related[]->{_id, _type, title, "slug": slug.current},
    readingTime,
    series->{_id, title, "slug": slug.current},
    partNumber,
    citations[],
    "prev": *[_type == "article" && defined(slug.current) && publishedAt < ^.publishedAt] | order(publishedAt desc)[0] {
      title, "slug": slug.current
    },
    "next": *[_type == "article" && defined(slug.current) && publishedAt > ^.publishedAt] | order(publishedAt asc)[0] {
      title, "slug": slug.current
    },
    ${SEO_FRAGMENT}
  }
`

// ---- RELEASE NOTES (#147) ----
// `releasedAt` is the canonical date. It is aliased to `publishedAt` so the shared
// components (Ledger, JSON-LD, archive sort and filters) read it unchanged.

export const releaseNoteBySlugQuery = `
  *[_type == "releaseNote" && slug.current == $slug][0] {
    _id,
    _type,
    title,
    "slug": slug.current,
    version,
    releasedAt,
    // Noon UTC so a date-only value renders as the same day in every timezone.
    "publishedAt": releasedAt + "T12:00:00Z",
    "excerpt": summary,
    summary,
    ${SECTIONS_PROJECTION}
    aiDisclosure,
    authors[]->{${PERSON_FRAGMENT}},
    citations[],
    "prev": *[_type == "releaseNote" && defined(slug.current) && releasedAt < ^.releasedAt] | order(releasedAt desc)[0] {
      title, version, "slug": slug.current
    },
    "next": *[_type == "releaseNote" && defined(slug.current) && releasedAt > ^.releasedAt] | order(releasedAt asc)[0] {
      title, version, "slug": slug.current
    },
    ${SEO_FRAGMENT}
  }
`

// Homepage "Recently shipped" tile: link to the note for a version when one exists.
export const releaseNoteByVersionQuery = `
  *[_type == "releaseNote" && version == $version && defined(slug.current)][0] {
    "slug": slug.current
  }
`

/** Published release notes keyed by version, for linking release tables to /platform/releases/<slug>. */
export const releaseNoteSlugsQuery = `
  *[_type == "releaseNote" && defined(slug.current) && defined(version)] {
    version,
    "slug": slug.current
  }
`

// ---- PAGES ----

export const pageBySlugQuery = `
  *[_type == "page" && slug.current == $slug][0] {
    _id,
    _type,
    title,
    "slug": slug.current,
    template,
    // ST-292: the TL;DR, rendered by the Inset summary variant
    "tldr": tldr${PT_CONTENT_PROJECTION},
    ${SECTIONS_PROJECTION}
    publishedAt,
    updatedAt,
    authors[]->{${PERSON_FRAGMENT}},
    aiDisclosure,
    "tools": tools[]->{${TOOL_FRAGMENT}},
    series->{_id, title, "slug": slug.current},
    partNumber,
    citations[]{ _key, text, url, label },
    ${SEO_FRAGMENT},
    "primaryPerson": ${JSONLD_PRIMARY_PERSON_SELECT}
  }
`

/** Only the lead section of /platform: its hero is the backdrop of every platform subpage (#335). */
export const platformHeroQuery = `
  *[_type == "page" && slug.current == "platform"][0] {
    "sections": sections[0...1]{${SECTION_FIELDS}}
  }
`

// ---- SERIES ----

/** The /series index. A series with no published part is left out. */
export const allSeriesQuery = `
  *[_type == "series" && defined(slug.current)] {
    _id,
    title,
    "slug": slug.current,
    "partCount": count(${SERIES_PARTS}),
    "latest": (${SERIES_PARTS}[defined(publishedAt)] | order(publishedAt desc))[0].publishedAt
  }[partCount > 0] | order(lower(title) asc)
`

export const seriesBySlugQuery = `
  *[_type == "series" && slug.current == $slug][0] {
    _id,
    _type,
    title,
    "slug": slug.current,
    description,
    "parts": ${SERIES_PARTS} | order(partNumber asc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      partNumber,
      publishedAt,
      excerpt
    }
  }
`

// ---- CASE STUDIES ----

export const caseStudyBySlugQuery = `
  *[_type == "caseStudy" && slug.current == $slug][0] {
    _id,

    _type,
    title,
    "slug": slug.current,
    series->{_id, title, "slug": slug.current},
    partNumber,
    client,
    role,
    employer,
    contractType,
    industry,
    companySize,
    region,
    excerpt,
    // ST-292: the TL;DR, rendered by the Inset summary variant
    "tldr": tldr${PT_CONTENT_PROJECTION},
    dateRange,
    publishedAt,
    updatedAt,
    ${SECTIONS_PROJECTION}
    aeoSummary,
    geoSummary,
    aiDisclosure,
    authors[]->{${PERSON_FRAGMENT}},
    status,
    "tools": tools[]->{${TOOL_FRAGMENT}},
    categories[]->{${CATEGORY_FRAGMENT}},
    tags[]->{${TAG_FRAGMENT}},
    "inlineTerms": ${INLINE_TERMS_PROJECTION},
    projects[]->{${PROJECT_FRAGMENT}},
    related[]->{_id, _type, title, "slug": slug.current},
    readingTime,
    citations[],
    "prev": *[_type == "caseStudy" && defined(slug.current) && publishedAt < ^.publishedAt] | order(publishedAt desc)[0] {
      title, "slug": slug.current
    },
    "next": *[_type == "caseStudy" && defined(slug.current) && publishedAt > ^.publishedAt] | order(publishedAt asc)[0] {
      title, "slug": slug.current
    },
    ${SEO_FRAGMENT}
  }
`

// ---- ARCHIVE PAGES ----

/** The hero image an archive card shows as its thumbnail (#40). */
export const CARD_HERO_PROJECTION = `"heroImage": sections[_type in ["heroSection", "hero"]][0].backgroundImage {
  asset, hotspot, crop, alt, aiGenerated, aiTool, ${AI_PROVENANCE_PROJECTION}
}`

/**
 * archivePageBySlugQuery
 * Fetches an archivePage doc by its slug (no slashes).
 * Used by ArchivePage to drive heading, description, SEO, and contentTypes.
 * Returns null if unpublished → frontend renders 404.
 */
export const archivePageBySlugQuery = `
  *[_type == "archivePage" && slug.current == $slug][0] {
    _id,
    _type,
    title,
    eyebrow,
    "slug": slug.current,
    description,
    contentTypes,
    displayStyle,
    sortBy,
    itemsPerPage,
    hero {
      heading,
      subheading
    },
    filterConfig {
      facets[] {
        facet,
        label,
        enabled,
        order,
        selection,
        defaultSelectedSlugs
      }
    },
    cardOptions {
      showExcerpt,
      showHeroImage,
      imageOverride { asset-> }
    },
    ${SEO_FRAGMENT}
  }
`

// ---- TAXONOMY ----

// ---- PEOPLE ----

export const allPersonsQuery = `
  *[_type == "person" && defined(slug.current)] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    image{ asset->{ _id, url }, alt },
    "count": count(*[_type in ["article","node","caseStudy"] && ^._id in ${TAXONOMY_REFS}]),
    "latest": (*[_type in ["article","node","caseStudy"] && ^._id in ${TAXONOMY_REFS} && defined(publishedAt)] | order(publishedAt desc))[0].publishedAt
  }
`

/**
 * personProfileQuery
 * Fetches a full person profile by slug, including all Stage 7 fields and
 * backreferences to articles, nodes, and caseStudies that reference this person.
 *
 * Backreferences read TAXONOMY_REFS, so any content type that stores
 * authors[] as reference[] to person will be picked up.
 *
 * Usage: client.fetch(personProfileQuery, { slug })
 */
export const personProfileQuery = `
  *[_type == "person" && slug.current == $slug][0] {
    _id,
    _type,
    name,
    shortName,
    "slug": slug.current,
    headline,
    location,
    pronouns,
    titles,
    "primaryTitle": titles[0],
    bio,
    "expertise": expertise[]->{${CATEGORY_FRAGMENT}},
    featured,
    image {
      asset->{ _id, url },
      alt,
      hotspot,
      crop
    },
    socialLinks[]{
      platform,
      url,
      label
    },
    links[]{ label, url, kind },
    "personCount": count(*[_type == "person" && defined(slug.current)]),
    ${SEO_FRAGMENT},
    "articles": *[_type == "article" && ^._id in ${TAXONOMY_REFS}] | order(publishedAt desc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      status,
      publishedAt,
      "categories": categories[]->{_id, name, "slug": slug.current}
    },
    "nodes": *[_type == "node" && ^._id in ${TAXONOMY_REFS}] | order(publishedAt desc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      status,
      publishedAt,
      "categories": categories[]->{_id, name, "slug": slug.current}
    },
    "caseStudies": *[_type == "caseStudy" && ^._id in ${TAXONOMY_REFS}] | order(publishedAt desc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      status,
      publishedAt,
      "categories": categories[]->{_id, name, "slug": slug.current}
    }
  }
`

/**
 * projectDetailQuery
 * Fetches a full project detail by slug, including all project fields and
 * backreferences to articles, caseStudies, and nodes that reference this project.
 *
 * Usage: client.fetch(projectDetailQuery, { slug })
 */
export const projectDetailQuery = `
  *[_type == "project" && slug.current == $slug][0] {
    _id,
    _type,
    projectId,
    name,
    "slug": slug.current,
    description,
    status,
    priority,
    "colorHex": colorHex.hex,
    kpis,
    categories[]->{${CATEGORY_FRAGMENT}},
    tags[]->{${TAG_FRAGMENT}},
    "tools": tools[]->{${TOOL_FRAGMENT}},
    ${SEO_FRAGMENT},
    "articles": *[_type == "article" && ^._id in ${TAXONOMY_REFS}] | order(publishedAt desc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      status,
      publishedAt,
      "categories": categories[]->{_id, name, "slug": slug.current}
    },
    "caseStudies": *[_type == "caseStudy" && ^._id in ${TAXONOMY_REFS}] | order(publishedAt desc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      status,
      publishedAt,
      "categories": categories[]->{_id, name, "slug": slug.current}
    },
    "nodes": *[_type == "node" && ^._id in ${TAXONOMY_REFS}] | order(publishedAt desc) {
      _id,
      _type,
      title,
      "slug": slug.current,
      status,
      publishedAt,
      "categories": categories[]->{_id, name, "slug": slug.current}
    }
  }
`

// ---- TAXONOMY BROWSING ----

// count includes glossaryTerm (SUG-222) — category is the one taxonomy primitive
// glossaryTerm actually references (via its own categories[] field), so
// TAXONOMY_REFS picks it up correctly. Tag/tool/project counts intentionally
// left as article/node/caseStudy-only — out of this epic's scope.
export const allCategoriesQuery = `
  *[_type == "category"] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    "colorHex": colorHex.hex,
    description,
    "count": count(*[_type in ["article","node","caseStudy","glossaryTerm"] && ^._id in ${TAXONOMY_REFS}]),
    "latest": (*[_type in ["article","node","caseStudy"] && ^._id in ${TAXONOMY_REFS} && defined(publishedAt)] | order(publishedAt desc))[0].publishedAt
  }
`

export const allTagsQuery = `
  *[_type == "tag"] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    description,
    "count": count(*[_type in ["article","node","caseStudy"] && ^._id in ${TAXONOMY_REFS}])
  }
`

export const tagBySlugQuery = `
  *[_type == "tag" && slug.current == $slug][0] {
    _id,
    name,
    "slug": slug.current,
    description
  }
`

export const categoryBySlugQuery = `
  *[_type == "category" && slug.current == $slug][0] {
    _id,
    name,
    "slug": slug.current,
    description,
    "colorHex": colorHex.hex
  }
`

/**
 * glossaryTermsByCategoryQuery (SUG-222)
 * Glossary terms referencing a given category, by category _id.
 *
 * Deliberately separate from contentByTaxonomyQuery: that query is shared
 * across all five taxonomy types via explicit field-name matching
 * (categories[]/tags[]/tools[]/projects[]/authors[]) and its results feed
 * ContentList, whose row adapter assumes title/publishedAt/node-only status —
 * none of which glossaryTerm has. Category pages render this as its own
 * "Glossary Terms" section instead (Phase 0 decision, SUG-222).
 */
export const glossaryTermsByCategoryQuery = `
  *[_type == "glossaryTerm" && $taxonomyId in categories[]._ref] | order(lower(term) asc) {
    _id,
    term,
    abbreviation,
    "slug": slug.current,
    "definitionPreview": definition[0..0]
  }
`

// ---- TOOLS ----

export const allToolsQuery = `
  *[_type == "tool"] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    description,
    "count": count(*[_type in ["article","node","caseStudy"] && ^._id in ${TAXONOMY_REFS}]),
    "latest": (*[_type in ["article","node","caseStudy"] && ^._id in ${TAXONOMY_REFS} && defined(publishedAt)] | order(publishedAt desc))[0].publishedAt
  }
`

export const toolBySlugQuery = `
  *[_type == "tool" && slug.current == $slug][0] {
    _id,
    _type,
    name,
    "slug": slug.current,
    kind,
    toolType,
    description,
    url,
    "logo": logo { asset->{ _id, url }, alt },
    "articles":   *[_type == "article"   && ^._id in ${TAXONOMY_REFS}] | order(publishedAt desc) {
      _id, _type, title, "slug": slug.current, publishedAt, status,
      "categories": categories[]->{_id, "title": name, "slug": slug.current}
    },
    "nodes":       *[_type == "node"      && ^._id in ${TAXONOMY_REFS}] | order(publishedAt desc) {
      _id, _type, title, "slug": slug.current, publishedAt, status,
      "categories": categories[]->{_id, "title": name, "slug": slug.current}
    },
    "caseStudies": *[_type == "caseStudy" && ^._id in ${TAXONOMY_REFS}] | order(publishedAt desc) {
      _id, _type, title, "slug": slug.current, publishedAt, status,
      "categories": categories[]->{_id, "title": name, "slug": slug.current}
    }
  }
`

export const allProjectsQuery = `
  *[_type == "project"] | order(priority asc) {
    _id,
    projectId,
    name,
    "slug": slug.current,
    description,
    status,
    priority,
    "colorHex": colorHex.hex,
    kpis,
    "tools": tools[]->{${TOOL_FRAGMENT}},
    "count": count(*[_type in ["article","node","caseStudy"] && ^._id in ${TAXONOMY_REFS}]),
    "latest": (*[_type in ["article","node","caseStudy"] && ^._id in ${TAXONOMY_REFS} && defined(publishedAt)] | order(publishedAt desc))[0].publishedAt
  }
`

/**
 * contentByTaxonomyQuery
 * Fetches all published content items (article, caseStudy, node) that reference
 * a given taxonomy document by its Sanity _id.
 *
 * Works for any taxonomy type — tag, category, project, person, or tool — because
 * all content types use the same canonical taxonomy fields:
 *   authors[], categories[], tags[], projects[], tools[]
 *
 * Usage:
 *   client.fetch(contentByTaxonomyQuery, { taxonomyId: taxDoc._id })
 *
 * Returns items ordered by publishedAt desc with full taxonomy projections
 * so taxonomy chips can render on each listing card.
 */
export const contentByTaxonomyQuery = `
  *[
    _type in ["article", "caseStudy", "node"] &&
    defined(slug.current) &&
    $taxonomyId in ${TAXONOMY_REFS}
  ] | order(publishedAt desc) {
    _id,
    _type,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    status,
    "authors": authors[]->{_id, name, "slug": slug.current},
    "categories": categories[]->{_id, name, "slug": slug.current, "colorHex": colorHex.hex},
    "tags": tags[]->{_id, name, "slug": slug.current},
    "projects": projects[]->{_id, name, "slug": slug.current, "colorHex": colorHex.hex},
    "tools": tools[]->{_id, name, "slug": slug.current}
  }
`

// ---- DERIVED FACET AGGREGATION (Stage 4: Filter Model) ----
//
// These queries fetch raw taxonomy references from content items of a given type.
// Counts are aggregated in the frontend buildFilterModel() function (see filterModel.js)
// rather than in GROQ, which keeps the queries fast and aggregation logic testable.
//
// Usage: pass contentTypes[] from the archivePage.contentTypes field.
// Each query returns ALL items with their taxonomy arrays expanded.
// buildFilterModel() then derives per-facet option counts from this data.

/**
 * ARCHIVE_FACET_FIELDS
 * What an archive filters on. The listing queries in ArchivePage.jsx spread these, so one fetch feeds
 * the cards, applyFilters() and buildFilterModel(): a facet count and its result cannot disagree (#335).
 */
export const ARCHIVE_FACET_FIELDS = `
  "authors": authors[]->{_id, name, "slug": slug.current},
  "categories": categories[]->{${CATEGORY_FRAGMENT}},
  "tags": tags[]->{${TAG_FRAGMENT}},
  "projects": projects[]->{_id, name, "slug": slug.current, "colorHex": colorHex.hex},
  "tools": tools[]->{${TOOL_FRAGMENT}},
  client,
  status
`

/**
 * facetsRawQuery
 * The same fields for a set of contentTypes, without the card fields. validate-filters.js builds
 * filter models from it.
 */
export const facetsRawQuery = `
  *[_type in $contentTypes && defined(slug.current)] {
    _id,
    _type,
    "slug": slug.current,
    ${ARCHIVE_FACET_FIELDS}
  }
`

/**
 * archivePageWithFilterConfigQuery
 * Fetches an archivePage document with its filterConfig and contentTypes.
 * Used by validate-filters.js and buildFilterModel() entry point.
 */
export const archivePageWithFilterConfigQuery = `
  *[_type == "archivePage" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    contentTypes,
    filterConfig {
      facets[] {
        facet,
        label,
        enabled,
        order,
        selection,
        defaultSelectedSlugs
      }
    }
  }
`

// ─── Sitemap (HTML sitemap page — SUG-15) ────────────────────────────────────

const SITEMAP_FILTER = `_type in ${JSON.stringify(SITEMAP_TYPES)} && defined(slug.current)
  && (_type != "series" || count(${SERIES_PARTS}) > 0)`

export const sitemapQuery = `
  {
    "content": *[${SITEMAP_FILTER}] {
      _id,
      _type,
      "title": coalesce(title, term, name),
      "slug": slug.current,
      _updatedAt,
      "noIndex": coalesce(seo.noIndex, false)
    } | order(_type asc, lower(title) asc),
    "stats": {
      "totalPublished": count(*[${SITEMAP_FILTER}]),
      "hiddenFromSearch": count(*[${SITEMAP_FILTER} && seo.noIndex == true])
    }
  }
`

// ── Site search (#39) ───────────────────────────────────────────────────────
// Every page search can return, read once when /search opens. lib/siteSearch.js drops the ones
// the site marks noindex. The homepage is left out: its page doc has no address of its own.
export const siteSearchQuery = `
  *[_type in ${JSON.stringify(SEARCH_TYPES)} && defined(slug.current) && !(_id in path("drafts.**"))
    && !(_type == "page" && slug.current == "home")] {
    _id,
    _type,
    "title": coalesce(title, term, name),
    "slug": slug.current,
    "summary": coalesce(excerpt, summary, pt::text(definition), description, headline),
    "label": coalesce(projects[0]->name, categories[0]->name),
    "date": coalesce(publishedAt, releasedAt),${INDEXABILITY_FIELDS}
  }
`

// ── Recent Content Ticker ───────────────────────────────────────────────────
// Minimal projections — one latest doc per type, used by TrustReportSection.

export const latestArticleQuery = `
  *[_type == "article" && defined(slug.current)] | order(publishedAt desc) [0] {
    _type,
    title,
    "slug": slug.current,
    publishedAt,
    "category": categories[0]->{ "title": name, "slug": slug.current }
  }
`

// Combined query for SiteGraphPage card rail — all three content types indexed by _id
export const allSiteItemsQuery = `
  *[_type in ["article", "caseStudy", "node"] && defined(slug.current)] | order(publishedAt desc) {
    _id,
    _type,
    title,
    "slug": slug.current,
    excerpt,
    "cardImageUrl": cardImage.asset->url,
    "cardImageAlt": cardImage.alt,
    status,
    publishedAt,
    categories[]->{${CATEGORY_FRAGMENT}},
    tags[]->{${TAG_FRAGMENT}},
    projects[]->{${PROJECT_FRAGMENT}}
  }
`

export const latestNodeQuery = `
  *[_type == "node" && defined(slug.current)] | order(publishedAt desc) [0] {
    _type,
    title,
    "slug": slug.current,
    publishedAt,
    "category": categories[0]->{ "title": name, "slug": slug.current }
  }
`

// ─── GLOSSARY QUERIES (SUG-35) ──────────────────────────────────────────────


/**
 * allGlossaryTermsQuery
 * Full archive listing — all terms ordered A-Z with short definition and categories.
 */
// categories[] adds colorHex + description (SUG-222) — feeds the archive's
// category filter chip dotColor and the description reveal strip.
export const allGlossaryTermsQuery = `
  *[_type == "glossaryTerm"] | order(lower(term) asc) {
    _id,
    term,
    "slug": slug.current,
    abbreviation,
    status,
    "definition": definition${PT_CONTENT_PROJECTION},
    "categories": categories[]->{_id, name, "slug": slug.current, "colorHex": colorHex.hex, description}
  }
`

/**
 * glossaryTermBySlugQuery
 * Full term detail — definition, extended definition, related terms/content, back-refs.
 */
export const glossaryTermBySlugQuery = `
  *[_type == "glossaryTerm" && slug.current == $slug][0] {
    _id,
    term,
    "slug": slug.current,
    abbreviation,
    pronunciation,
    "definition": definition${PT_CONTENT_PROJECTION},
    "extendedDefinition": extendedDefinition${PT_CONTENT_PROJECTION},
    "categories": categories[]->{_id, name, "slug": slug.current},
    "relatedTerms": relatedTerms[_type == "glossaryTermRef"]-> {
      _id,
      "label": term,
      abbreviation,
      "slug": slug.current
    },
    "relatedTags": relatedTags[]-> {
      _id, name, "slug": slug.current,
      "itemCount": count(*[
        _type in ["article", "caseStudy", "node"] && defined(slug.current) && ^._id in tags[]._ref
      ])
    },
    "relatedTools": relatedTools[]-> {
      _id, name, "slug": slug.current
    },
    "relatedContent": relatedContent[]-> {
      _id, _type,
      "title": select(
        _type == "glossaryTerm" => term,
        _type in ["tag","category","tool","person","project"] => name,
        title
      ),
      "slug": slug.current
    },
    sources,
    "usedIn": *[
      _type in ["article", "caseStudy", "node", "page"]
      && references(^._id)
    ] | order(coalesce(title, term, name) asc) [0..20] {
      _id, _type,
      "title": coalesce(title, term, name),
      "slug": slug.current
    },
    "prev": *[_type == "glossaryTerm" && lower(term) < lower(^.term)] | order(lower(term) desc)[0]{
      "title": term, "slug": slug.current
    },
    "next": *[_type == "glossaryTerm" && lower(term) > lower(^.term)] | order(lower(term) asc)[0]{
      "title": term, "slug": slug.current
    },
    ${SEO_FRAGMENT}
  }
`
