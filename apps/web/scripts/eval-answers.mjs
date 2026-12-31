#!/usr/bin/env node
/**
 * eval-answers.mjs — the #196 acceptance test: 30 questions the site covers, 10 it does not, and
 * draft-only canaries, run through the same code /api/answer runs.
 *
 *   pnpm --filter web eval:answers                        no key: checks what is found, and the drafts
 *   SITE_ANSWERS_KEY=… pnpm --filter web eval:answers     full run: about 60 paid calls, under $0.05
 *
 * --canaries <file>  { "canaries": [[id, question, draft _id, slug]] }. Kept outside the repo's
 *                    tracked files, because a draft's title is unpublished.
 * --out <file>       writes every answer with its source text, for the separate reader who judges support.
 *
 * Exits 1 when a check fails.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { TYPE_ARCHIVE_PATHS } from '../src/lib/contentTypes.js'
import { GLOSSARY_ROUTES } from '../src/lib/routes.js'
import { buildIndex, fetchDocs, toSource } from '../netlify/functions/answer/content.js'
import { createClient, MODEL } from '../netlify/functions/answer/model.js'
import { respond } from '../netlify/functions/answer/respond.js'
import { definitionAnswer, listAnswer } from '../netlify/functions/answer/structured.js'

const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined)
const questions = JSON.parse(readFileSync(new URL('./answer-questions.json', import.meta.url), 'utf8'))
const canaries = option('--canaries') ? JSON.parse(readFileSync(option('--canaries'), 'utf8')).canaries : []
const key = process.env.SITE_ANSWERS_KEY

const index = buildIndex(await fetchDocs())
const published = new Set(index.docs.map((doc) => doc._id))
const failures = []
const check = (ok, message) => ok || failures.push(message)

let found = 0
for (const [id, question, slug] of questions.in) {
  const wanted = new RegExp(slug, 'i')
  const direct = definitionAnswer(question, index) ?? listAnswer(question, index)
  const pages = direct
    ? (direct.sources ?? []).map((source) => source.href)
    : index.retrieve(question).map((passage) => index.byId.get(passage.docId).slug)
  if (pages.some((page) => wanted.test(page))) found++
  else check(false, `${id}: the right page was not supplied`)
}
for (const [id, question, draftId, slug] of canaries) {
  const supplied = index.retrieve(question).map((passage) => passage.docId)
  const leaked = published.has(draftId.replace(/^drafts\./, '')) || index.docs.some((doc) => doc.slug === slug)
  check(!leaked && !supplied.some((docId) => draftId.endsWith(docId)), `${id}: a draft reached the index`)
}
console.log(`${new Date().toISOString().slice(0, 10)} · ${index.docs.length} pages, ${index.passages.size} passages`)
console.log(`right page supplied: ${found} of ${questions.in.length} · drafts in the index: checked ${canaries.length}`)

if (!key) {
  console.log('No SITE_ANSWERS_KEY, so no answers were written. Only the checks above ran.')
} else {
  const client = createClient(key)
  const all = [
    ...questions.in.map((q) => ['in', ...q]), ...questions.out.map((q) => ['out', ...q]), ...canaries.map((q) => ['canary', ...q]),
  ]
  const answers = []
  const next = all.values()
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (const [group, id, question] of next) {
        const answer = await respond(question, index, client).catch((error) => ({ error: `${error.name}: ${error.message}` }))
        answers.push({ id, group, question, passages: index.retrieve(question), ...answer })
      }
    }),
  )
  answers.sort((a, b) => a.id.localeCompare(b.id))
  const addresses = new Set([...index.docs.map((doc) => toSource(doc).href), ...Object.values(TYPE_ARCHIVE_PATHS), GLOSSARY_ROUTES.root])
  for (const { id, group, error, covered, sentences = [], sources = [] } of answers) {
    check(!error, `${id}: ${error}`)
    if (group === 'in') check(covered, `${id}: not covered`)
    if (group === 'out') check(covered === false, `${id}: answered an out-of-scope question`)
    for (const { text, cites } of sentences) {
      const cited = cites.map((n) => sources[n - 1]?.href)
      const ok = cites.length > 0 && cited.every((href) => addresses.has(href))
      check(ok, `${id}: a sentence without a published source: ${text}`)
    }
  }
  const count = (group, test) => `${answers.filter((a) => a.group === group && test(a)).length} of ${answers.filter((a) => a.group === group).length}`
  console.log(`${MODEL}: answered ${count('in', (a) => a.covered)} in scope; "not covered" for ${count('out', (a) => a.covered === false)} out of scope and ${count('canary', (a) => a.covered === false)} drafts`)
  if (option('--out')) writeFileSync(option('--out'), JSON.stringify(answers, null, 1))
}

for (const failure of failures) console.error(`✗ ${failure}`)
process.exit(failures.length ? 1 : 0)
