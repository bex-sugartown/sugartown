// respond.js — question in, cited answer or "not covered" out (#196).
//
//   { covered: true, kind, sentences: [{ text, cites: [1] }], sources: [{ title, type, href }] }
//   { covered: false }
//
// kind is 'definition' or 'list' when no model wrote the answer, and 'written' when one did (#667).
// cites are positions in sources, counted from 1. "Not covered" is the default: a sentence reaches
// the reader only if it names a passage we sent, quotes it, and passes the support check.
import { toSource } from './content.js'
import { checkSupport, writeAnswer } from './model.js'
import { definitionAnswer, listAnswer } from './structured.js'

const NOT_COVERED = { covered: false }

const flat = (text) => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase()

/** The sentences whose passage exists and contains the quoted words. */
export function quotedClaims(sentences, passages) {
  return sentences.flatMap(({ text, passage: number, quote }) => {
    const passage = passages[number - 1]
    const words = flat(quote ?? '')
    if (!text?.trim() || !passage || !words) return []
    return flat(`${passage.title}\n${passage.text}`).includes(words) ? [{ text: text.trim(), passage }] : []
  })
}

/** The sentences that pass both checks, or null when the model says the passages hold no answer. */
async function supportedClaims(client, question, passages) {
  const draft = await writeAnswer(client, question, passages)
  if (!draft?.answered || draft.wants_full_list) return null
  const claims = quotedClaims(draft.sentences, passages)
  const supported = claims.length ? await checkSupport(client, claims) : new Set()
  return claims.filter((_, i) => supported.has(i + 1))
}

/** A second try can take 48 seconds at worst, and Netlify stops the function at 60. */
const RETRY_BEFORE = 10_000

export async function respond(question, index, client) {
  const direct = definitionAnswer(question, index) ?? listAnswer(question, index)
  if (direct) return direct

  const passages = index.retrieve(question)
  if (!passages.length) return NOT_COVERED

  // An answer whose every sentence failed a check is written once more: the wording varies (#667).
  const started = Date.now()
  let kept = await supportedClaims(client, question, passages)
  if (kept?.length === 0 && Date.now() - started < RETRY_BEFORE) kept = await supportedClaims(client, question, passages)
  if (!kept?.length) return NOT_COVERED

  const pages = [...new Set(kept.map(({ passage }) => passage.docId))]
  return {
    covered: true,
    kind: 'written',
    sentences: kept.map(({ text, passage }) => ({ text, cites: [pages.indexOf(passage.docId) + 1] })),
    sources: pages.map((id) => toSource(index.byId.get(id))),
  }
}
