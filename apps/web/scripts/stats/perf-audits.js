/**
 * perf-audits.js — Lighthouse audit failures over time (#326)
 *
 * Pure rules behind `perf.audits` in stats.json. perf.js calls trackAudits() on each fresh
 * Lighthouse run; scripts/perf-audits.js (`pnpm perf:audits`) reads the result and records
 * accepted failures. Nothing here files an issue.
 *
 * A failure is one audit on one page and form factor ("slot"). It fails below 0.9; audits
 * Lighthouse scores as informative, manual or not applicable have no score and are skipped,
 * as are audits it leaves out of its own report (group "hidden").
 *
 * An audit becomes a draft when a slot newly fails, or has failed 3 or more runs in a row,
 * unless an issue covers it or every failing slot is accepted. An issue covers it while open and
 * for 14 days after closing: issues close at Done, before the fix is on the live site.
 */

const PASS_SCORE = 0.9
const PERSISTENT_RUNS = 3
const KEEP_UNMEASURED_DAYS = 14
const SHIP_WAIT_DAYS = 14
const DAY_MS = 86_400_000
const REPO = 'bex-sugartown/sugartown'

// Draft order: a pass/fail category before the timing-based one, which moves from run to run.
const CATEGORY_ORDER = ['accessibility', 'seo', 'best-practices', 'agentic-browsing', 'performance']

const slotKey = (url, formFactor) => `${url} ${formFactor}`

/** @returns {Map<string, {title: string, category: string, score: number|null}>} score null = could not be measured */
function auditsOf(result) {
  const refs = new Map()
  for (const category of CATEGORY_ORDER) {
    for (const ref of result.categories?.[category]?.auditRefs ?? []) {
      if (ref.group !== 'hidden' && !refs.has(ref.id)) refs.set(ref.id, category)
    }
  }
  const out = new Map()
  for (const [id, category] of refs) {
    const audit = result.audits?.[id]
    if (!audit || ['informative', 'manual', 'notApplicable'].includes(audit.scoreDisplayMode)) continue
    out.set(id, { title: audit.title, category, score: audit.score ?? null })
  }
  return out
}

/**
 * Update the record of failing audits from one run.
 * A slot that did not run, or an audit that errored, keeps its previous entry: missing data is
 * not a pass. Reading the same Lighthouse result twice does not count as a second run.
 * @param {{ url: string, formFactor: string|null, result: object }[]} slots
 */
export function updateFailing(previous, slots) {
  const measured = slots.filter((s) => s.formFactor && s.result.fetchTime && !s.result.runtimeError)
  const latest = measured.map((s) => s.result.fetchTime).sort().at(-1)
  const current = new Map(measured.map((s) => [slotKey(s.url, s.formFactor), { ...s, audits: auditsOf(s.result) }]))
  const failing = {}

  const put = (id, { title, category }, key, entry) => {
    failing[id] ??= { title, category, slots: {} }
    failing[id].slots[key] = entry
  }

  for (const [id, audit] of Object.entries(previous ?? {})) {
    for (const [key, entry] of Object.entries(audit.slots)) {
      const slot = current.get(key)
      const unmeasured = !slot || slot.audits.get(id)?.score === null
      const recent = !latest || Date.parse(latest) - Date.parse(entry.lastSeen) <= KEEP_UNMEASURED_DAYS * DAY_MS
      if (unmeasured && recent) put(id, audit, key, entry)
    }
  }

  for (const [key, { audits, result }] of current) {
    for (const [id, audit] of audits) {
      if (audit.score === null || audit.score >= PASS_SCORE) continue
      const before = previous?.[id]?.slots[key]
      const runs = !before ? 1 : before.lastSeen === result.fetchTime ? before.runs : before.runs + 1
      put(id, audit, key, { score: audit.score, firstSeen: before?.firstSeen ?? result.fetchTime, lastSeen: result.fetchTime, runs })
    }
  }
  return failing
}

/**
 * @param accepted    { [auditId]: { slots: string[] } }
 * @param openIssues  { [auditId]: issueNumber } from matchIssues(), or null when GitHub could not be read
 * @returns {{ id: string, title: string, category: string, reason: 'new'|'persistent', slots: object }[]}
 */
export function draftsFrom(failing, accepted, openIssues) {
  const drafts = []
  for (const [id, { title, category, slots }] of Object.entries(failing ?? {})) {
    if (openIssues?.[id]) continue
    const known = new Set(accepted?.[id]?.slots)
    const open = Object.entries(slots).filter(([key]) => !known.has(key))
    const reason = open.some(([, s]) => s.runs === 1) ? 'new'
      : open.some(([, s]) => s.runs >= PERSISTENT_RUNS) ? 'persistent' : null
    if (reason) drafts.push({ id, title, category, reason, slots: Object.fromEntries(open) })
  }
  return drafts.sort((a, b) =>
    CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) || a.id.localeCompare(b.id))
}

/** The issue text for one draft. The first line is how openIssuesByAudit() finds it again. */
export function draftIssue({ id, title, category, slots }) {
  const rows = Object.entries(slots).map(([key, s]) => {
    const [url, formFactor] = key.split(' ')
    return `| ${url} | ${formFactor} | ${Math.round(s.score * 100)} | ${s.firstSeen.slice(0, 10)} | ${s.runs} |`
  })
  return {
    title: `Lighthouse: ${id} fails on ${rows.length} page check${rows.length === 1 ? '' : 's'}`,
    body: [
      `Lighthouse audit: \`${id}\``,
      '',
      `**${title}** (${category}). Found by the daily Lighthouse run, not by a manual check.`,
      '',
      '| Page | Form factor | Score (90 passes) | First seen | Runs in a row |',
      '|---|---|---|---|---|',
      ...rows,
      '',
      `**Done when** \`${id}\` scores 90 or more on every page above in a daily run.`,
      '',
    ].join('\n'),
  }
}

/** Audit id → number of the issue covering it, from the marker line or a hyphenated audit id in the title. */
export function matchIssues(issues, auditIds, now = Date.now()) {
  const covers = (i) => !i.pull_request && (!i.closed_at || now - Date.parse(i.closed_at) <= SHIP_WAIT_DAYS * DAY_MS)
  const found = {}
  for (const id of auditIds) {
    const hit = issues.find((i) => covers(i) && (
      i.body?.includes(`Lighthouse audit: \`${id}\``)
      // A one-word id ("label", "list") is too common a word to match in a title.
      || (id.includes('-') && new RegExp(`(^|[^\\w-])${id}($|[^\\w-])`).test(i.title))))
    if (hit) found[id] = hit.number
  }
  return found
}

export async function openIssuesByAudit(auditIds) {
  const headers = { 'User-Agent': 'sugartown-stats/1.0', Accept: 'application/vnd.github+json' }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  const since = new Date(Date.now() - SHIP_WAIT_DAYS * DAY_MS).toISOString()
  const fetchAll = async (query) => {
    const issues = []
    for (let page = 1; ; page++) {
      const res = await fetch(`https://api.github.com/repos/${REPO}/issues?${query}&per_page=100&page=${page}`, {
        headers, signal: AbortSignal.timeout(20_000),
      })
      if (!res.ok) throw new Error(`GitHub issues → ${res.status}`)
      const batch = await res.json()
      issues.push(...batch)
      if (batch.length < 100) return issues
    }
  }
  const [open, closed] = await Promise.all([fetchAll('state=open'), fetchAll(`state=closed&since=${since}`)])
  return matchIssues([...open, ...closed], auditIds)
}

/** The value stored at perf.audits. `since` starts the 90-day kill criterion. */
export async function trackAudits({ previous, slots, accepted, findIssues = openIssuesByAudit }) {
  const failing = updateFailing(previous?.failing, slots)
  let openIssues = null
  try {
    openIssues = await findIssues(Object.keys(failing))
  } catch (err) {
    console.warn(`  [stats] perf audits: open issues not checked: ${err.message}`)
  }
  const measuredAt = slots.map((s) => s.result.fetchTime).filter(Boolean).sort().at(-1) ?? null
  return {
    since: previous?.since ?? measuredAt,
    measuredAt,
    failing,
    openIssues,
    drafts: draftsFrom(failing, accepted, openIssues).map(({ id, reason }) => ({ id, reason })),
  }
}

/** Markdown list for the run summary and `pnpm perf:audits`. */
export function renderDrafts(audits, drafts) {
  const failingCount = Object.keys(audits.failing).length
  const lines = [
    `## Lighthouse audits: ${drafts.length} drafted issue${drafts.length === 1 ? '' : 's'}`,
    '',
    `${failingCount} audits fail on at least one page, measured ${audits.measuredAt?.slice(0, 10) ?? 'never'}. Nothing is filed until Bex approves it.`,
  ]
  if (!audits.openIssues) lines.push('', 'Open issues could not be read, so a draft may already have one.')
  if (drafts.length) {
    lines.push('', '| Audit | What fails | Category | Why now | Page checks |', '|---|---|---|---|---|')
    for (const d of drafts) {
      // Lighthouse titles hold HTML names in backticks and could hold a table pipe.
      lines.push(`| \`${d.id}\` | ${d.title.replaceAll('|', '\\|')} | ${d.category} | ${d.reason === 'new' ? 'newly failing' : `failing ${PERSISTENT_RUNS}+ runs, no issue`} | ${Object.keys(d.slots).length} |`)
    }
  }
  return `${lines.join('\n')}\n`
}
