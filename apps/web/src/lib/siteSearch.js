/**
 * siteSearch.js — the search behind /search (#39): MiniSearch over names and summaries.
 *
 * Method and settings were chosen by the #194 test (23 of 25 searches put the right page in the
 * top 5). Import it only from the lazy search page, so MiniSearch stays out of the entry bundle.
 */
import MiniSearch from 'minisearch'
import { CONTENT_TYPES } from './contentTypes.js'
import { formatDate } from './formatDate.js'
import { isIndexable } from './indexability.js'
import { truncateOnWord } from './plainText.js'
import { getCanonicalPath } from './routes.js'

/** Searching starts at this many characters. */
export const MIN_QUERY_LENGTH = 2

const SUMMARY_LENGTH = 190

export const STOP_WORDS = new Set(
  ('what which who when where why how did does do is are was were the a an and or of to in on for it that this ' +
    'with by at as from many much long each about has have had be ' +
    's t').split(' '), // the ends of "what's" and "don't": words split at the apostrophe
)

/** Longer pieces rank above a release note with the same match. */
export const TYPE_WEIGHT = { article: 1.3, caseStudy: 1.3, node: 1.1, page: 1.2, project: 1.2, releaseNote: 0.4 }

export const plain = (term) => term.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase()

/** Drops small words from a query, unless it has no others: "about" must still find the About page. */
export function queryWords(query) {
  const words = query.split(/[\s\p{P}]+/u) // where MiniSearch splits them
  const rest = words.filter((word) => word && !STOP_WORDS.has(plain(word)))
  return (rest.length ? rest : words).join(' ')
}

const groupLabel = (type) => (type === 'node' ? 'Nodes' : CONTENT_TYPES[type].plural)

function toRow({ _id, _type, title, slug, summary, label, date }) {
  const text = (summary ?? '').replace(/\s+/g, ' ').trim()
  const short = truncateOnWord(text, SUMMARY_LENGTH)
  return {
    key: _id,
    tag: label || CONTENT_TYPES[_type].label,
    title,
    summary: short.length < text.length ? `${short}…` : short || undefined,
    date: formatDate(date) ?? undefined,
    href: getCanonicalPath({ docType: _type, slug }),
  }
}

/**
 * buildSearch(docs) → search(query) → { total, groups: [{ type, label, rows }] }
 *
 * `docs` is the siteSearchQuery result. Groups come in order of their best match, and `rows` are
 * List items, best match first.
 */
export function buildSearch(docs) {
  const listed = new Map(docs.filter((doc) => doc.title && isIndexable(doc)).map((doc) => [doc._id, doc]))
  const index = new MiniSearch({ idField: '_id', fields: ['title', 'summary'], processTerm: plain })
  index.addAll([...listed.values()])

  return function search(query) {
    const hits = index.search(queryWords(query), {
      boost: { title: 6, summary: 2 },
      prefix: (term) => term.length > 2,
      fuzzy: (term) => (term.length > 4 ? 0.2 : false),
      boostDocument: (id) => TYPE_WEIGHT[listed.get(id)._type] ?? 1,
    })
    const groups = new Map()
    for (const { id } of hits) {
      const doc = listed.get(id)
      if (!groups.has(doc._type)) groups.set(doc._type, { type: doc._type, label: groupLabel(doc._type), rows: [] })
      groups.get(doc._type).rows.push(toRow(doc))
    }
    return { total: hits.length, groups: [...groups.values()] }
  }
}
