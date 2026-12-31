import test from 'node:test'
import assert from 'node:assert/strict'
import { collectTraffic, pagePath, summariseDay } from './traffic.js'

const START = Date.parse('2026-12-29T13:00:00Z')
const env = { NETLIFY_SITE_ID: 's', NETLIFY_AUTH_TOKEN: 't', STATS_STARTED_AT: String(START) }
const now = new Date(START + 600e3)
const reply = (items, more = false) => ({
  ok: true, json: async () => ({ data: [{ attributes: { items } }], meta: { responses: [{ has_next_page: more }] } }),
})
const row = (path, count) => ({ key: `https://sugartown.io${path}`, count })

test('pages are kept, scanner addresses and other hosts are not', () => {
  assert.equal(pagePath('https://sugartown.io/'), '/')
  assert.equal(pagePath('http://sugartown.io/blog/'), '/blog')
  assert.equal(pagePath('https://sugartown.io/platform/design-system/registry'), '/platform/design-system/registry')
  for (const url of ['https://sugartown.io/.env', 'https://sugartown.io/api/config.json', 'https://sugartown.io/api/users',
    'https://sugartown.io/.vite/manifest.json', 'https://sugartown.io/wp-content/x', 'https://sugartown.netlify.app/',
    'https://sugartown.io/a%40b.com', 'nonsense']) {
    assert.equal(pagePath(url), null, url)
  }
})

test('a day adds up one page under its different addresses and lists the top five', () => {
  const day = summariseDay('2026-12-29', [row('/', 5), { key: 'http://sugartown.io/', count: 2 }, row('/about', 3),
    row('/a', 1), row('/b', 1), row('/c', 1), row('/d', 1), row('/config.json', 9)])
  assert.equal(day.htmlBrowserRequests, 14)
  assert.deepEqual(day.topPages.map((p) => p.path), ['/', '/about', '/a', '/b', '/c'])
  assert.deepEqual(day.topPages[0], { path: '/', count: 7 })
})

test('reads every page of results and stores totals only', async () => {
  const calls = []
  const pages = []
  const fetchImpl = async (url, { body }) => {
    calls.push(new URL(url))
    const [{ page, per_page }] = JSON.parse(body).data[0].attributes.queries
    pages.push([page, per_page])
    return page === 1 ? reply([row('/', 5)], true) : reply([row('/about', 1)])
  }
  const out = await collectTraffic({ env, now, fetchImpl })
  assert.deepEqual(pages, [[1, 100], [2, 100]])
  assert.equal(Number(calls[0].searchParams.get('to_ts')), START)
  assert.equal(Number(calls[0].searchParams.get('from_ts')), START - 22 * 3600e3)
  assert.deepEqual(Object.keys(out), ['fetchedAt', 'history'])
  assert.deepEqual(Object.keys(out.history[0]), ['date', 'htmlBrowserRequests', 'topPages'])
  assert.equal(out.history[0].htmlBrowserRequests, 6)
})

test('never reaches back past the previous collection', async () => {
  const fetchedAt = new Date(START - 20 * 3600e3).toISOString()
  let from
  const fetchImpl = async (url) => { from = Number(new URL(url).searchParams.get('from_ts')); return reply([]) }
  await collectTraffic({ previous: { fetchedAt, history: [] }, env, now, fetchImpl })
  assert.equal(from, Date.parse(fetchedAt))
})

test('a second run on the same day, or too soon after the last, adds no day and moves the next window past its own visits', async () => {
  const fetchImpl = async () => assert.fail('must not ask Netlify')
  const sameDay = { fetchedAt: '2026-12-28T13:00:00Z', history: [{ date: '2026-12-29', htmlBrowserRequests: 4, topPages: [] }] }
  assert.deepEqual(await collectTraffic({ previous: sameDay, env, now, fetchImpl }), { ...sameDay, fetchedAt: now.toISOString() })
  const early = { fetchedAt: new Date(START - 17 * 3600e3).toISOString(), history: [] }
  assert.deepEqual(await collectTraffic({ previous: early, env, now, fetchImpl }), { ...early, fetchedAt: now.toISOString() })
})

test('no visits is a zero; an error or an unexpected reply is not', async () => {
  const zero = await collectTraffic({ env, now, fetchImpl: async () => reply([]) })
  assert.equal(zero.history[0].htmlBrowserRequests, 0)
  await assert.rejects(collectTraffic({ env, now, fetchImpl: async () => ({ ok: false, status: 401 }) }), /401/)
  await assert.rejects(collectTraffic({ env, now, fetchImpl: async () => ({ ok: true, json: async () => ({}) }) }), /unexpected/)
  await assert.rejects(collectTraffic({ env: {}, now }), /not set/)
})

test('a window with too many addresses for one query is counted in halves, and a full hour of them fails', async () => {
  const windows = []
  const fetchImpl = async (url) => {
    const query = new URL(url).searchParams
    const [from, to] = [Number(query.get('from_ts')), Number(query.get('to_ts'))]
    if ((to - from) / 3600e3 > 12) return reply([row('/', 1)], true)
    windows.push([from, to])
    return reply([row('/', 3)])
  }
  const out = await collectTraffic({ env, now, fetchImpl })
  assert.equal(out.history[0].htmlBrowserRequests, 6)
  assert.deepEqual(windows.map(([from]) => from), [START - 22 * 3600e3, START - 11 * 3600e3 + 1])
  assert.equal(windows[1][1], START)
  await assert.rejects(collectTraffic({ env, now, fetchImpl: async () => reply([], true) }), /in one hour/)
})
