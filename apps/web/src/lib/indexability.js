/**
 * indexability.js — which pages the site lists: the sitemap and site search use one rule.
 *
 * MIN_INDEXABLE_ITEMS is also read by the pages that set robots on the client (ToolDetailPage,
 * TaxonomyDetailPage) and by scripts/prerender-content.mjs, which writes the same robots tag into
 * the static snapshot (#212). Plain Node loads this file, so its one import is import-free too.
 */
import { SERIES_PARTS, TAXONOMY_REFS } from './contentTypes.js'

/** A detail page linking fewer content items than this is noindex, follow. */
export const MIN_INDEXABLE_ITEMS = 3

/** GROQ: the fields isIndexable() reads. Drop into a projection at document level. */
export const INDEXABILITY_FIELDS = `
    "noIndex": coalesce(seo.noIndex, false),
    _type in ["tag", "tool", "category"] => {
      "itemCount": count(*[_type in ["article", "node", "caseStudy"] && defined(slug.current) && !(_id in path("drafts.**")) && ^._id in ${TAXONOMY_REFS}])
    },
    _type == "category" => {
      "termCount": count(*[_type == "glossaryTerm" && !(_id in path("drafts.**")) && ^._id in ${TAXONOMY_REFS}])
    },
    _type == "series" => {
      "partCount": count(${SERIES_PARTS}[!(_id in path("drafts.**"))])
    }`

/**
 * False for a page marked noIndex, a tag, tool or category with fewer than MIN_INDEXABLE_ITEMS
 * items (#257), and a series with no parts (#396): the pages the site itself serves with noindex.
 */
export function isIndexable(doc) {
  if (doc.noIndex) return false
  if (doc._type === 'tag' || doc._type === 'tool') return doc.itemCount >= MIN_INDEXABLE_ITEMS
  if (doc._type === 'category') return doc.itemCount + doc.termCount >= MIN_INDEXABLE_ITEMS
  if (doc._type === 'series') return doc.partCount > 0
  return true
}
