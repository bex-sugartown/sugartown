// content.js — what an answer may be built from (#196): the published text a reader can see.
//
// Only fields a page renders are read. Left out on purpose: legacySource (old WordPress copies),
// seo, aeoSummary, geoSummary, insight and actionItem, which no page shows.
import MiniSearch from 'minisearch'
import { CONTENT_TYPES, SEARCH_TYPES } from '../../../src/lib/contentTypes.js'
import { INDEXABILITY_FIELDS, isIndexable } from '../../../src/lib/indexability.js'
import { getCanonicalPath } from '../../../src/lib/routes.js'
import { plain, queryWords, TYPE_WEIGHT } from '../../../src/lib/siteSearch.js'
import { toPlainText } from '../../../src/lib/plainText.js'

export const CONTENT_QUERY = `
  *[_type in ${JSON.stringify(SEARCH_TYPES)} && defined(slug.current)
    && !(_id in path("drafts.**")) && !(_id in path("versions.**"))
    && !(_type == "page" && slug.current == "home")] {
    _id,
    _type,
    "title": coalesce(title, term, name),
    "slug": slug.current,
    abbreviation,
    "summary": coalesce(excerpt, summary, description, headline),
    "facts": {
      "Client": client, "Role": role, "Employer": employer, "Titles": titles,
      "Projects": projects[]->name, "Categories": categories[]->name,
      "Tools": tools[]->name, "Tags": tags[]->name
    },
    definition, extendedDefinition, bio, tldr, challenge, sections,
    "citations": citations[].text,${INDEXABILITY_FIELDS}
  }
`

// The dataset is public. No token is sent, so the API cannot return a draft whatever the query asks.
const API = 'https://poalmzla.apicdn.sanity.io/v2025-02-19/data/query/production'

export async function fetchDocs(fetchFn = fetch) {
  const url = `${API}?${new URLSearchParams({ query: CONTENT_QUERY, perspective: 'published' })}`
  const response = await fetchFn(url, { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error(`Sanity answered ${response.status}`)
  return (await response.json()).result
}

/** Keys inside a section whose text the page shows. Anything else, such as image alt text, is skipped. */
const SHOWN = new Set(
  ('heading subheading title name description content body items cards rows cells caption html code ' +
    'metric valueBefore valueAfter impactStatement').split(' '),
)

const stripHtml = (html) =>
  html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')

/** The shown text of a field, as a list of paragraphs. */
export function paragraphs(value) {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(paragraphs)
  if (!value || typeof value !== 'object') return []
  if (value._type === 'block') return [toPlainText([value])]
  if (Array.isArray(value.cells)) return [value.cells.map((cell) => paragraphs(cell).join(' ')).join(' | ')]
  return Object.entries(value).flatMap(([key, child]) => {
    if (!SHOWN.has(key) || (key === 'code' && value._type === 'mermaidSection')) return []
    return key === 'html' && typeof child === 'string' ? [stripHtml(child)] : paragraphs(child)
  })
}

const PASSAGE_LENGTH = 900

/** Splits one document into passages of about 900 characters. Each carries its page's title and type. */
export function toPassages(doc) {
  const facts = Object.entries(doc.facts ?? {})
    .map(([label, value]) => [label, [value].flat().filter(Boolean).join(', ')])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
  const all = [
    doc.summary, facts, doc.definition, doc.extendedDefinition, doc.bio, doc.tldr, doc.challenge, doc.sections, doc.citations,
  ]
    .flatMap(paragraphs)
    .map((text) => text.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .flatMap((text) => text.match(new RegExp(`.{1,${PASSAGE_LENGTH}}(?:\\s|$)|.{1,${PASSAGE_LENGTH}}`, 'g')))

  const texts = []
  for (const text of all) {
    const last = texts.at(-1)
    if (last !== undefined && last.length + text.length < PASSAGE_LENGTH) texts[texts.length - 1] = `${last}\n${text.trim()}`
    else texts.push(text.trim())
  }
  return texts.map((text, i) => ({ id: `${doc._id}#${i}`, docId: doc._id, title: doc.title, type: CONTENT_TYPES[doc._type].label, text }))
}

export const toSource = (doc) => ({
  title: doc.title,
  type: CONTENT_TYPES[doc._type].label,
  href: getCanonicalPath({ docType: doc._type, slug: doc.slug }),
})

/** Published docs in, everything the answer layer reads out. */
export function buildIndex(docs) {
  const listed = docs.filter((doc) => doc.title && isIndexable(doc))
  const byId = new Map(listed.map((doc) => [doc._id, doc]))
  const passages = new Map(listed.flatMap(toPassages).map((passage) => [passage.id, passage]))
  const index = new MiniSearch({ fields: ['title', 'text'], processTerm: plain })
  index.addAll([...passages.values()])

  /** The passages that best match a question: 8, as the #194 test found. */
  const retrieve = (question, limit = 8) =>
    index
      .search(queryWords(question), {
        boost: { title: 6 },
        fuzzy: (term) => (term.length > 4 ? 0.2 : false),
        boostDocument: (id) => TYPE_WEIGHT[byId.get(passages.get(id).docId)._type] ?? 1,
      })
      .slice(0, limit)
      .map(({ id }) => passages.get(id))

  return { docs: listed, byId, passages, retrieve }
}

const MAX_AGE = 10 * 60 * 1000
let cached

/** The index, rebuilt at most every 10 minutes so new content is answered from soon after publishing. */
export async function getIndex(now = Date.now()) {
  if (!cached || now - cached.at > MAX_AGE) cached = { at: now, index: buildIndex(await fetchDocs()) }
  return cached.index
}
