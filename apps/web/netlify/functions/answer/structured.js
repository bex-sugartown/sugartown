// structured.js — questions answered from the data, with no model (#196).
//
// definitionAnswer: a glossary term gets its Sanity definition, word for word (US-003).
// listAnswer: "which case studies use Contentful" is counted from the documents, because a model
//   reading 8 passages returns a partial list that looks complete (#194 finding 3).
import { CONTENT_TYPES, TYPE_ARCHIVE_PATHS } from '../../../src/lib/contentTypes.js'
import { GLOSSARY_ROUTES } from '../../../src/lib/routes.js'
import { plain, STOP_WORDS } from '../../../src/lib/siteSearch.js'
import { toPlainText } from '../../../src/lib/plainText.js'
import { toSource } from './content.js'

/** Lower case, no accents, apostrophes or punctuation: "K'snag?" and "ksnag" are one name. */
const normal = (text) => plain(text).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

/** "The Comedic Contract" and "comedic contract" are one term. */
const bare = (name) => normal(name).replace(/^(?:a|an|the) (?=.)/, '')

const DEFINITION_QUESTION = [
  /^(?:what|who) (?:is|are) (?:(?:a|an|the) )?(.+)$/,
  /^whats (?:(?:a|an|the) )?(.+)$/,
  /^what (?:does|do) (?:(?:a|an|the) )?(.+) mean$/,
  /^(?:define|definition of|meaning of) (?:(?:a|an|the) )?(.+)$/,
]

export function definitionAnswer(question, { docs }) {
  const asked = normal(question)
  const names = [asked, ...DEFINITION_QUESTION.map((pattern) => asked.match(pattern)?.[1])].filter(Boolean).map(bare)
  const term = docs.find(
    (doc) => doc._type === 'glossaryTerm' && [doc.title, doc.abbreviation].some((name) => name && names.includes(bare(name))),
  )
  const definition = toPlainText(term?.definition)
  return definition ? { covered: true, kind: 'definition', sentences: [{ text: definition, cites: [1] }], sources: [toSource(term)] } : null
}

const NOT_COVERED = { covered: false }

/** Plural words a reader uses for a type → the type and how the answer names it. */
const COUNTED = {
  articles: ['article', 'article'],
  posts: ['article', 'article'],
  'case studies': ['caseStudy', 'case study', 'case studies'],
  nodes: ['node', 'node'],
  'release notes': ['releaseNote', 'release note'],
  releases: ['releaseNote', 'release note'],
  'glossary terms': ['glossaryTerm', 'glossary term'],
  terms: ['glossaryTerm', 'glossary term'],
}
const ASKS_FOR_LIST = /^(?:(?:please )?(?:list|show|name|give)(?: me)?(?: all| every)?|which|what are|what|how many)\b/
const ASKS_FOR_ALL = /^(?:please )?(?:list|name (?:all|every)|show me (?:all|every)|give me (?:all|every|a list)|what are all)\b/
/** Words that say nothing about which items are wanted. Any other word left over means we can't answer. */
const FILLER = new Set(
  ('list show name give me please all every there here site sugartown website you your published use uses used using ' +
    'tagged filed under linked').split(' '),
)
/** Small words that still narrow a list: "which case studies are long" is not a request for all of them. */
const CONDITIONS = new Set('long much many each when where who why how from as at by'.split(' '))
const LISTED_BY_NAME = 8

const joined = (names) => // titles are quoted: some end in a full stop
  (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0])

/** null when the question is not a list question; NOT_COVERED when it is one the data can't answer. */
export function listAnswer(question, { docs }) {
  const asked = ` ${normal(question)} `
  if (!ASKS_FOR_LIST.test(asked.trim())) return null
  // The type must follow the opening words: "how many legacy tables did the script convert" is not a count of pages.
  const opening = asked.trim().replace(ASKS_FOR_LIST, '').trim().replace(/^(?:of |the |your |published )+/, '')
  const noun = Object.keys(COUNTED).find((words) => `${opening} `.startsWith(`${words} `))
  if (!noun) return ASKS_FOR_ALL.test(asked.trim()) ? NOT_COVERED : null

  const [type, singular, plural = `${singular}s`] = COUNTED[noun]
  const rest = ` ${opening.slice(noun.length)} `
  const facts = (doc) => ['Projects', 'Categories', 'Tools', 'Tags', 'Client'].flatMap((key) => doc.facts?.[key] ?? []).filter(Boolean)
  const all = docs.filter((doc) => doc._type === type)
  const names = [...new Set(all.flatMap(facts))].filter((name) => rest.includes(` ${normal(name)} `))
  const name = names.sort((a, b) => b.length - a.length)[0]

  const left = (name ? rest.replace(` ${normal(name)} `, ' ') : rest).split(' ')
  if (left.some((word) => word && !FILLER.has(word) && (CONDITIONS.has(word) || !STOP_WORDS.has(word)))) return NOT_COVERED

  const found = name ? all.filter((doc) => facts(doc).some((fact) => normal(fact) === normal(name))) : all
  if (!found.length) return NOT_COVERED
  const amount = `${found.length} ${found.length === 1 ? singular : plural}`
  const about = name ? ` filed under ${name}` : ''

  if (found.length <= LISTED_BY_NAME) {
    return {
      covered: true,
      kind: 'list',
      sentences: [
        { text: `This site has ${amount}${about}: ${joined(found.map((doc) => `“${doc.title}”`))}.`, cites: found.map((_, i) => i + 1) },
      ],
      sources: found.map(toSource),
    }
  }
  // Too many to name: cite the page that lists them all.
  const page = name
    ? docs.find((doc) => ['tag', 'category', 'tool', 'project'].includes(doc._type) && normal(doc.title) === normal(name))
    : null
  if (name && !page) return NOT_COVERED
  const source = page
    ? toSource(page)
    : { title: CONTENT_TYPES[type].plural, type: 'Archive', href: TYPE_ARCHIVE_PATHS[type] ?? GLOSSARY_ROUTES.root }
  return { covered: true, kind: 'list', sentences: [{ text: `This site has ${amount}${about}.`, cites: [1] }], sources: [source] }
}
