import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { MAX_QUESTION_LENGTH } from '../../../src/lib/askSite.js'
import handler, { config } from './answer.mjs'
import { buildIndex, CONTENT_QUERY, fetchDocs, paragraphs, toPassages } from './content.js'
import { createClient, MODEL } from './model.js'
import { quotedClaims, respond } from './respond.js'
import { definitionAnswer, listAnswer } from './structured.js'

const block = (text) => ({ _type: 'block', children: [{ text }] })
const doc = (_type, title, extra = {}) => ({
  _id: `${_type}-${title}`, _type, title, slug: title.toLowerCase().replace(/\W+/g, '-'),
  noIndex: false, itemCount: 5, termCount: 0, partCount: 2, ...extra,
})
const DOCS = [
  doc('glossaryTerm', "K'snag", { definition: [block('A snag, but  yours.')] }),
  doc('caseStudy', 'Zebra Shop', { facts: { Tools: ['Contentful'], Client: 'Zebra' }, sections: [{ _type: 'textSection', content: [block('Launch took 12 weeks.')] }] }),
  doc('caseStudy', 'Yak Shop', { facts: { Tools: ['Sanity'] } }),
  doc('tool', 'Sanity'),
  ...Array.from({ length: 9 }, (_, i) => doc('node', `Node ${i}`, { facts: { Tools: ['Sanity'] } })),
]
const index = buildIndex(DOCS)

/** A stand-in for the Claude client: gives the listed replies in order and records each request. */
function fakeClient(...replies) {
  const requests = []
  return { requests, messages: { parse: async (body) => { requests.push(body); return { stop_reason: 'end_turn', ...replies.shift() } } } }
}
const draft = (sentences, extra) => ({ parsed_output: { answered: true, wants_full_list: false, sentences, ...extra } })
const support = (...numbers) => ({ parsed_output: { items: numbers.map((number) => ({ number, supported: true })) } })
const GOOD = { text: 'The launch took 12 weeks.', passage: 1, quote: 'Launch took 12 weeks' }
const QUESTION = 'How long did the Zebra Shop launch take?'

test('content is asked for with no token, published only', async () => {
  let request
  await fetchDocs(async (url, options) => { request = { url: new URL(url), options }; return Response.json({ result: [] }) })
  assert.equal(request.url.searchParams.get('perspective'), 'published')
  assert.equal(request.options.headers, undefined)
  assert.match(CONTENT_QUERY, /!\(_id in path\("drafts\.\*\*"\)\)/)
  assert.doesNotMatch(CONTENT_QUERY, /legacySource|aeoSummary|geoSummary|insight|actionItem/)
})

test('only text a page shows is read', () => {
  const section = { _type: 'textSection', heading: 'Shown', stampError: 'hidden words', image: { alt: 'hidden alt' }, content: [block('Body')] }
  assert.deepEqual(paragraphs(section), ['Shown', 'Body'])
  assert.deepEqual(paragraphs({ _type: 'mermaidSection', code: 'graph TD', caption: 'Figure 1' }), ['Figure 1'])
  assert.deepEqual(paragraphs({ cells: ['a b', 'c'] }), ['a b | c'])
})

test('a passage names its page and type, and long text is split', () => {
  const passages = toPassages(doc('article', 'Long', { sections: [{ content: [block('word '.repeat(500))] }] }))
  assert.ok(passages.length >= 3)
  for (const p of passages) { assert.ok(p.text.length <= 900); assert.equal(p.title, 'Long'); assert.equal(p.type, 'Article') }
})

test('a glossary question returns the definition word for word, with no model call', () => {
  for (const q of ["What is a K'snag?", 'what’s a ksnag', "What does K'snag mean?", "k'snag", "Define K'snag"]) {
    const answer = definitionAnswer(q, index)
    assert.equal(answer?.sentences[0].text, 'A snag, but  yours.', q)
    assert.equal(answer.sources[0].href, '/glossary/k-snag')
    assert.equal(answer.kind, 'definition')
  }
  assert.equal(definitionAnswer('What is a zebra?', index), null)
  const withArticle = buildIndex([doc('glossaryTerm', 'The Zebra Pact', { definition: [block('Stripes.')] })])
  for (const q of ['What is The Zebra Pact?', 'the zebra pact', 'zebra pact']) assert.equal(definitionAnswer(q, withArticle)?.sentences[0].text, 'Stripes.', q)
})

test('a list question is counted from the data, or not covered', () => {
  const all = listAnswer('How many case studies are there?', index)
  assert.equal(all.sentences[0].text, 'This site has 2 case studies: “Zebra Shop” and “Yak Shop”.')
  assert.deepEqual(all.sentences[0].cites, [1, 2])
  assert.equal(all.kind, 'list')
  assert.match(listAnswer('Which case studies use Contentful?', index).sentences[0].text, /has 1 case study filed under Contentful: “Zebra Shop”/)
  const many = listAnswer('List all nodes tagged Sanity', index)
  assert.equal(many.sentences[0].text, 'This site has 9 nodes filed under Sanity.')
  assert.equal(many.kind, 'list')
  assert.deepEqual(many.sources, [{ title: 'Sanity', type: 'Tool', href: '/tools/sanity' }])
  for (const q of ['List all the awards', 'Which case studies launched in 2019?', 'How many case studies mention zebras?', 'Which case studies are long?']) {
    assert.deepEqual(listAnswer(q, index), { covered: false }, q)
  }
  assert.equal(listAnswer('How many legacy tables did the script convert?', index), null)
})

test('an answer needs a real quote and the support check', async () => {
  const client = fakeClient(draft([GOOD, { ...GOOD, quote: 'took 3 weeks' }, { ...GOOD, passage: 99 }]), support(1))
  const answer = await respond(QUESTION, index, client)
  assert.deepEqual(answer.sentences, [{ text: GOOD.text, cites: [1] }])
  assert.deepEqual(answer.sources, [{ title: 'Zebra Shop', type: 'Case Study', href: '/case-studies/zebra-shop' }])
  assert.equal(client.requests.length, 2)
  assert.match(client.requests[0].messages[0].content, /page="Zebra Shop" type="Case Study"/)
})

test('everything else is not covered', async () => {
  const notCovered = async (...replies) => assert.deepEqual(await respond(QUESTION, index, fakeClient(...replies)), { covered: false })
  await notCovered(draft([], { answered: false }))
  await notCovered(draft([GOOD], { wants_full_list: true }))
  await notCovered(draft([{ ...GOOD, quote: '' }]), draft([{ ...GOOD, quote: '' }]))
  await notCovered(draft([GOOD]), support(), draft([GOOD]), support()) // the reader does not support it, twice
  const insider = { ...GOOD, text: 'The passage says the launch took 12 weeks.' }
  await notCovered(draft([insider]), draft([insider])) // a reader sees no passages
  await notCovered({ stop_reason: 'refusal' })
  await notCovered(draft([GOOD]), { stop_reason: 'refusal' }, { stop_reason: 'refusal' })
  assert.deepEqual(await respond('qqqq zzzz', index, fakeClient()), { covered: false })
})

test('an answer that fails every check is written once more, and a plain "no" is not', async () => {
  const second = fakeClient(draft([GOOD]), support(), draft([GOOD]), support(1))
  assert.equal((await respond(QUESTION, index, second)).covered, true)
  assert.equal(second.requests.length, 4)
  const no = fakeClient(draft([], { answered: false }))
  await respond(QUESTION, index, no)
  assert.equal(no.requests.length, 1)
})

test('a second try that fails or hangs leaves "not covered"', async (t) => {
  const broken = fakeClient(draft([GOOD]), support(), { stop_reason: 'max_tokens' })
  assert.deepEqual(await respond(QUESTION, index, broken), { covered: false })
  assert.equal(broken.requests.length, 3)

  t.mock.timers.enable({ apis: ['setTimeout'] })
  const hung = fakeClient(draft([GOOD]), support())
  const parse = hung.messages.parse
  hung.messages.parse = (body) => {
    if (hung.requests.length < 2) return parse(body)
    queueMicrotask(() => t.mock.timers.tick(30_000))
    return new Promise(() => {})
  }
  assert.deepEqual(await respond(QUESTION, index, hung), { covered: false })
})

test('a slow first try is not repeated', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] })
  const slow = fakeClient(draft([GOOD]), support())
  const parse = slow.messages.parse
  slow.messages.parse = (body) => { t.mock.timers.tick(6000); return parse(body) }
  assert.deepEqual(await respond(QUESTION, index, slow), { covered: false })
  assert.equal(slow.requests.length, 2)
})

test('a reply that was cut off is an error, not an answer', async () => {
  await assert.rejects(respond(QUESTION, index, fakeClient({ stop_reason: 'max_tokens' })), /max_tokens/)
})

test('curly and straight quotes match', () => {
  const passage = { title: 'T', text: 'It’s  “done”' }
  assert.equal(quotedClaims([{ text: 'Done.', passage: 1, quote: `it's "done"` }], [passage]).length, 1)
})

const post = (body, type = 'application/json') =>
  handler(new Request('https://x.test/api/answer', { method: 'POST', body, headers: { 'content-type': type } }))
afterEach(() => { delete process.env.SITE_ANSWERS_KEY; delete process.env.ANTHROPIC_API_KEY })

test('with no key of its own the endpoint is off, even when Netlify supplies one', async () => {
  process.env.ANTHROPIC_API_KEY = 'from-the-gateway'
  assert.equal((await post('{"question":"hello there"}')).status, 503)
})

test('the Claude requests go to Anthropic with this key, whatever the environment says', async (t) => {
  process.env.ANTHROPIC_BASE_URL = 'https://gateway.test'
  t.after(() => { delete process.env.ANTHROPIC_BASE_URL })
  const sent = []
  const replies = [draft([GOOD]).parsed_output, support(1).parsed_output]
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    sent.push({ url: String(url), key: new Headers(options.headers).get('authorization'), body: JSON.parse(options.body) })
    return Response.json({
      id: 'msg_1', type: 'message', role: 'assistant', model: MODEL, stop_reason: 'end_turn', stop_sequence: null,
      usage: { input_tokens: 1, output_tokens: 1 },
      content: [{ type: 'thinking', thinking: '', signature: 's' }, { type: 'text', text: JSON.stringify(replies.shift()) }],
    })
  })
  const answer = await respond(QUESTION, index, createClient('own-key'))
  assert.equal(answer.sentences[0].text, GOOD.text)
  assert.equal(sent.length, 2)
  for (const { url, key, body } of sent) {
    assert.match(url, /^https:\/\/api\.anthropic\.com\/v1\/messages/)
    assert.equal(key, 'Bearer own-key')
    assert.equal(body.model, MODEL)
    assert.equal(body.output_config.format.type, 'json_schema')
    assert.equal(body.temperature, undefined)
  }
})

test('a bad request is refused before any paid call', async () => {
  process.env.SITE_ANSWERS_KEY = 'test'
  assert.equal((await handler(new Request('https://x.test/api/answer'))).status, 405)
  assert.equal((await post('{"question":"hello there"}', 'text/plain')).status, 415) // what another site can send
  for (const body of ['', '{}', 'null', '{"question":5}', '{"question":" "}', JSON.stringify({ question: 'a'.repeat(MAX_QUESTION_LENGTH + 1) })]) {
    assert.equal((await post(body)).status, 400, body.slice(0, 20))
  }
})

test('one reader is rate limited', () => {
  assert.equal(config.path, '/api/answer')
  assert.ok(config.rateLimit.windowLimit <= 10 && config.rateLimit.windowSize <= 180)
  assert.deepEqual(config.rateLimit.aggregateBy, ['ip', 'domain'])
})
