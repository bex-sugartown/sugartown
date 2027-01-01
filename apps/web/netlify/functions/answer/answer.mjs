// answer.mjs — POST { question } to /api/answer, get a cited answer from published content (#196).
// Read-only: it holds no Sanity token, and neither the question nor the answer is stored or logged.
//
// SITE_ANSWERS_KEY is the on switch: with no key every request gets a 503 and the search page keeps
// its results. It is deliberately not ANTHROPIC_API_KEY, which Netlify's AI Gateway can set by itself.
import { MAX_QUESTION_LENGTH } from '../../../src/lib/askSite.js'
import { getIndex } from './content.js'
import { createClient } from './model.js'
import { respond } from './respond.js'

const reply = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

export default async (request) => {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } })
  const key = process.env.SITE_ANSWERS_KEY
  if (!key) return reply({ error: 'off' }, 503)

  // Browsers send this type to another site only with that site's permission, so no other page can
  // spend on answers through its own visitors.
  if (!/^application\/json\b/i.test(request.headers.get('content-type') ?? '')) return reply({ error: 'bad request' }, 415)

  let question
  try {
    question = (await request.json())?.question
  } catch {
    return reply({ error: 'bad request' }, 400)
  }
  if (typeof question !== 'string' || question.trim().length < 2 || question.length > MAX_QUESTION_LENGTH) {
    return reply({ error: 'bad request' }, 400)
  }

  try {
    return reply(await respond(question.trim(), await getIndex(), createClient(key)))
  } catch (error) {
    // Name only: an API error message can repeat the question.
    console.error('answer failed:', error?.name, error?.status ?? '')
    return reply({ error: 'failed' }, 502)
  }
}

// Every answer costs money, so one reader gets 6 a minute. The second of the two code-based rate
// limits the Free plan allows; vitals.mjs holds the other.
export const config = {
  path: '/api/answer',
  rateLimit: { windowLimit: 6, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
