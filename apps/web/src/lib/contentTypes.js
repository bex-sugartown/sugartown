/**
 * contentTypes.js — the one registry of routed document types (#335).
 *
 * routes.js, the GROQ link and sitemap filters, the filter model, the cards and the page labels
 * all read this. Add a type here, not in a list of its own. No imports: plain Node scripts load it.
 *
 *   label      singular name shown to readers
 *   plural     group heading on /sitemap
 *   namespace  first URL segment of a detail page; none means the page sits at /:slug
 *   archive    true when /<namespace> is an archivePage listing of this type
 *   archiveSlug  the archivePage's slug, when it is not the namespace (#613)
 *   taxonomy   true for the five taxonomy types
 *   sitemap    false keeps the type out of /sitemap and sitemap.xml (a series with no parts is left out too)
 *
 * The order is the group order on /sitemap.
 */
/** @type {Record<string, { label: string, plural: string, namespace?: string, archive?: boolean, taxonomy?: boolean, sitemap?: boolean, archiveSlug?: string }>} */
export const CONTENT_TYPES = {
  article:      { label: 'Article',      plural: 'Articles',        namespace: 'articles',     archive: true },
  caseStudy:    { label: 'Case Study',   plural: 'Case Studies',    namespace: 'case-studies', archive: true },
  releaseNote:  { label: 'Release Note', plural: 'Release Notes',   namespace: 'platform/releases', archive: true, archiveSlug: 'releases' },
  node:         { label: 'Node',         plural: 'Knowledge Graph', namespace: 'nodes',        archive: true },
  glossaryTerm: { label: 'Term',         plural: 'Glossary',        namespace: 'glossary' },
  series:       { label: 'Series',       plural: 'Series',          namespace: 'series' },
  page:         { label: 'Page',         plural: 'Pages' },
  archivePage:  { label: 'Archive Page', plural: 'Archive Pages' },
  project:      { label: 'Project',      plural: 'Projects',        namespace: 'projects',     taxonomy: true },
  category:     { label: 'Category',     plural: 'Categories',      namespace: 'categories',   taxonomy: true },
  tag:          { label: 'Tag',          plural: 'Tags',            namespace: 'tags',         taxonomy: true },
  person:       { label: 'Person',       plural: 'People',          namespace: 'people',       taxonomy: true },
  tool:         { label: 'Tool',         plural: 'Tools',           namespace: 'tools',        taxonomy: true },
}

const entries = Object.entries(CONTENT_TYPES)

/**
 * { _type: value } for the types that pass `keep`.
 * @param {(t: any) => any} pick
 * @param {(t: any) => boolean} [keep]
 */
const mapTypes = (pick, keep = () => true) =>
  Object.fromEntries(entries.filter(([, t]) => keep(t)).map(([type, t]) => [type, pick(t)]))

/** Singular reader-facing label per type. */
export const TYPE_LABELS = mapTypes((t) => t.label)

/** Maps a content _type to its URL namespace prefix. "page" has none: it resolves at /:slug. */
export const TYPE_NAMESPACES = mapTypes((t) => t.namespace, (t) => Boolean(t.namespace) && !t.taxonomy)

/** Maps a taxonomy _type to its URL namespace prefix. */
export const TAXONOMY_NAMESPACES = mapTypes((t) => t.namespace, (t) => Boolean(t.taxonomy))

/** Archive landing path per content type. */
export const TYPE_ARCHIVE_PATHS = mapTypes((t) => `/${t.namespace}`, (t) => Boolean(t.archive))

/** { archivePage slug: its path }, for the archives whose path is not /<slug>. */
export const MOVED_ARCHIVE_PATHS = Object.fromEntries(
  entries.filter(([, t]) => t.archive && t.archiveSlug).map(([, t]) => [t.archiveSlug, `/${t.namespace}`]),
)

/** Types listed on /sitemap and in sitemap.xml, in group order. */
export const SITEMAP_TYPES = entries.filter(([, t]) => t.sitemap !== false).map(([type]) => type)

/** Types site search covers (#39): the sitemap's, without the archive listings. */
export const SEARCH_TYPES = SITEMAP_TYPES.filter((type) => type !== 'archivePage')

/**
 * GROQ: the taxonomy docs filed on the current document. Count a taxonomy page's items with
 * `^._id in ${TAXONOMY_REFS}`, never `references(^._id)`: that also counts a link in the text (#244).
 */
export const TAXONOMY_REFS = '[...authors[]._ref, ...categories[]._ref, ...tags[]._ref, ...projects[]._ref, ...tools[]._ref]'

/** GROQ: the parts of the current series doc. Only the part side stores the link (#243). */
export const SERIES_PARTS = '*[_type in ["article", "node", "caseStudy", "page"] && series._ref == ^._id && defined(slug.current)]'
