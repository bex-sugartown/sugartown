/**
 * traffic.js — traffic namespace collector (#278)
 *
 * A daily, cookie-free count of page visits, from Netlify's request totals. Google Analytics
 * counts only visitors who accept the cookie banner; this counts every browser request for a page.
 * Reader: scripts/check-traffic.js, which opens the `traffic-alert` issue.
 *
 * Totals only: no IP address, user agent or single request is requested or stored
 * (docs/ai/agentic-caucus/data-handling.md, Hosting logs row). stats.json is public.
 *
 * Runs only in the daily job, which sets STATS_STARTED_AT before Lighthouse starts. Netlify files
 * Lighthouse under `browser` (32 visits a day), so the window ends at STATS_STARTED_AT and never
 * reaches back past the previous collection. Netlify keeps 24 hours on this plan.
 *
 * Output shape (stats.traffic):
 * { fetchedAt, history: [{ date, htmlBrowserRequests, topPages: [{ path, count }] }] }  oldest first
 * A day that could not be counted is missing from the history.
 */

const HOUR = 3600e3
const WINDOW_HOURS = 22
/** A shorter window would read as a drop, so that day is left out. */
const MIN_WINDOW_HOURS = 18
/** Git history keeps older days; the site downloads stats.json, so it stays small. */
const HISTORY_DAYS = 90
const TOP_PAGES = 5
const PER_PAGE = 100
const MAX_PAGES = 50
/** A window with more addresses than one query returns is counted in halves, down to this size. */
const MIN_SLICE_HOURS = 1
const HOSTS = new Set(['sugartown.io', 'www.sugartown.io'])
const FILTERS = [
  { field: 'UserAgentCategory', op: '=', value: 'browser' },
  { field: 'ContentType', op: '=', value: 'text/html' },
  { field: 'StatusCode', op: '=', value: 200 },
]

/**
 * The page a URL belongs to, or null when it is not one of the site's pages. The site answers any
 * address with 200, so scanners asking for /.env or /api/config.json look like page visits.
 */
export function pagePath(url) {
  let parsed
  try { parsed = new URL(url) } catch { return null }
  if (!HOSTS.has(parsed.hostname)) return null
  const path = parsed.pathname.replace(/\/+$/, '') || '/'
  if (!/^\/[a-z0-9/_-]*$/i.test(path)) return null
  if (/^\/(api|wp-[^/]*|cgi-bin)(\/|$)/i.test(path)) return null
  return path
}

/** One day's figures from Netlify's per-URL totals. */
export function summariseDay(date, items) {
  const counts = new Map()
  for (const { key, count } of items) {
    const path = pagePath(key)
    if (path) counts.set(path, (counts.get(path) ?? 0) + count)
  }
  const ranked = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  return {
    date,
    htmlBrowserRequests: ranked.reduce((sum, [, count]) => sum + count, 0),
    topPages: ranked.slice(0, TOP_PAGES).map(([path, count]) => ({ path, count })),
  }
}

/**
 * Every URL total in the window. An empty list is a real zero; a missing list is an error.
 * Scanners request thousands of addresses a day, so one query may not hold them all (#633).
 * An address in both halves comes back twice; summariseDay adds the two.
 */
async function fetchUrlTotals(options) {
  const { from, to } = options
  const items = await queryUrlTotals(options)
  if (items) return items
  if ((to - from) / HOUR <= MIN_SLICE_HOURS) {
    throw new Error(`Netlify request totals ran past ${MAX_PAGES * PER_PAGE} addresses in one hour`)
  }
  const mid = Math.floor((from + to) / 2)
  return [
    ...await fetchUrlTotals({ ...options, to: mid }),
    ...await fetchUrlTotals({ ...options, from: mid + 1 }),
  ]
}

/** One query's totals, or null when the window holds more addresses than it returns. */
async function queryUrlTotals({ siteId, token, from, to, fetchImpl }) {
  const items = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    // Sorted by address, because most counts tie and tied rows could move between pages.
    // The time window goes in the address; paging goes in the body. Netlify ignores paging in the address (#656).
    const query = new URLSearchParams({ from_ts: from, to_ts: to })
    const res = await fetchImpl(`https://api.netlify.com/api/v1/sites/${siteId}/observability/query/topk?${query}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: [{ attributes: { queries: [{ name: 'urls', page, per_page: PER_PAGE, filters: FILTERS, sort_by: [{ field: 'Key', order: 'ASC' }] }] } }] }),
      signal: AbortSignal.timeout(30_000),
    })
    if (!res.ok) throw new Error(`Netlify request totals returned ${res.status}`)
    const body = await res.json()
    const rows = body?.data?.[0]?.attributes?.items
    const meta = body?.meta?.responses?.[0]
    if (!Array.isArray(rows) || !meta) throw new Error('Netlify request totals came back in an unexpected shape')
    items.push(...rows)
    if (!meta.has_next_page) return items
  }
  return null
}

/** Adds today's count to the history. Throws on any Netlify error; collect-stats.js keeps the last good data. */
export async function collectTraffic({ previous, env = process.env, now = new Date(), fetchImpl = fetch } = {}) {
  const { NETLIFY_SITE_ID: siteId, NETLIFY_AUTH_TOKEN: token, STATS_STARTED_AT: startedAt } = env
  if (!siteId || !token || !startedAt) throw new Error('NETLIFY_SITE_ID / NETLIFY_AUTH_TOKEN / STATS_STARTED_AT not set')
  const to = Number(startedAt)
  if (!Number.isFinite(to)) throw new Error('STATS_STARTED_AT is not a time in milliseconds')

  const history = previous?.history ?? []
  const date = new Date(to).toISOString().slice(0, 10)
  const from = Math.max(to - WINDOW_HOURS * HOUR, previous?.fetchedAt ? Date.parse(previous.fetchedAt) : 0)
  if (history.some((day) => day.date === date) || (to - from) / HOUR < MIN_WINDOW_HOURS) {
    console.log('  [stats] traffic: too soon after the last count, nothing added')
    // Lighthouse has loaded the site in this run too, so the next window starts after it.
    return { ...previous, fetchedAt: now.toISOString() }
  }

  const items = await fetchUrlTotals({ siteId, token, from, to, fetchImpl })
  return {
    fetchedAt: now.toISOString(),
    history: [...history, summariseDay(date, items)].slice(-HISTORY_DAYS),
  }
}
