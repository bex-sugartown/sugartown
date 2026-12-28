/**
 * perf.js — perf namespace collector (SUG-67, extended SUG-100)
 *
 * Reads Lighthouse CI JSON results from the .lighthouseci/ directory
 * (populated by the scheduled CI workflow) and normalises them into the
 * perf namespace.
 *
 * Falls back gracefully to { stale: true } if no Lighthouse results exist yet.
 *
 * Output shape (SUG-100: per-form-factor split):
 * {
 *   generatedAt: "2026-04-22T...",
 *   fetchedAt:   latest Lighthouse fetchTime across runs (#309), or null,
 *   runs: {
 *     "https://sugartown.io/": {
 *       // Flat (single-form-factor, backward compat):
 *       url, lcp, cls, inp, tbt, fetchTime, performance, accessibility, seo, rating,
 *       // Per-form-factor; a form factor with no result of its own is absent (#346):
 *       mobile:  { lcp, cls, inp, tbt, fetchTime, performance, accessibility, seo, bestPractices, rating } (key absent if none),
 *       desktop: { lcp, cls, inp, tbt, fetchTime, performance, accessibility, seo, bestPractices, rating } (key absent if none),
 *     },
 *     ...
 *   },
 *   audits: {                       // #326: failing audits over time (perf-audits.js)
 *     since, measuredAt,            // first tracked run, latest run
 *     failing: { [auditId]: { title, category, slots: {
 *       "<url> <form factor>": { score, firstSeen, lastSeen, runs } } } },
 *     openIssues: { [auditId]: issue number } | null (GitHub not readable),
 *     drafts: [{ id, reason: 'new' | 'persistent' }],  // for Bex to approve; never filed here
 *   }
 * }
 * Drafts are also printed to $GITHUB_STEP_SUMMARY. Audit tracking never fails the run.
 *
 * Form-factor detection: reads configSettings.formFactor (Lighthouse 7+), or the
 * older emulatedFormFactor. stats.yml passes --settings.formFactor=mobile for the
 * mobile pass and --settings.preset=desktop (which sets formFactor) for desktop.
 */

import { appendFileSync, readdirSync, readFileSync } from 'fs'
import { resolve, join } from 'path'
import { draftsFrom, renderDrafts, trackAudits } from './perf-audits.js'

const LHCI_DIR = resolve(process.cwd(), '../../.lighthouseci')
const ACCEPTED_PATH = new URL('./perf-audits-accepted.json', import.meta.url)

// CWV thresholds (ms / unitless)
const CWV_THRESHOLDS = {
  lcp: { good: 2500, poor: 4000 },
  cls: { good: 0.1,  poor: 0.25 },
  inp: { good: 200,  poor: 500 },
}

function cwvRating(metric, value) {
  const t = CWV_THRESHOLDS[metric]
  if (!t || value == null) return null
  if (value <= t.good) return 'good'
  if (value <= t.poor) return 'needs-improvement'
  return 'poor'
}

function extractFormFactor(result) {
  // Lighthouse 10+: configSettings.screenEmulation.disabled = true means desktop
  const cfg = result.configSettings ?? {}
  if (cfg.emulatedFormFactor) return cfg.emulatedFormFactor  // 'mobile' | 'desktop'
  if (cfg.formFactor)         return cfg.formFactor          // newer Lighthouse
  if (cfg.screenEmulation?.disabled === true) return 'desktop'
  return null  // unknown — treat as unkeyed (backward compat)
}

function extractRunData(url, result) {
  const cats = result.categories || {}
  const audits = result.audits || {}

  const lcp = audits['largest-contentful-paint']?.numericValue ?? null
  const cls = audits['cumulative-layout-shift']?.numericValue ?? null
  const inp = audits['interaction-to-next-paint']?.numericValue ?? null
  // #309: TBT is Lighthouse's lab stand-in for INP (INP needs a real interaction).
  const tbt = audits['total-blocking-time']?.numericValue ?? null
  const perfScore = cats.performance?.score != null ? Math.round(cats.performance.score * 100) : null

  return {
    url,
    lcp: lcp != null ? Math.round(lcp) : null,
    cls: cls != null ? Math.round(cls * 1000) / 1000 : null,
    inp: inp != null ? Math.round(inp) : null,
    tbt: tbt != null ? Math.round(tbt) : null,
    fetchTime: result.fetchTime ?? null,
    performance:   perfScore,
    accessibility: cats.accessibility?.score != null ? Math.round(cats.accessibility.score * 100) : null,
    bestPractices: cats['best-practices']?.score != null ? Math.round(cats['best-practices'].score * 100) : null,
    seo:           cats.seo?.score != null ? Math.round(cats.seo.score * 100) : null,
    rating:        lcp != null ? cwvRating('lcp', lcp) : null,
  }
}

/**
 * One Lighthouse result per URL and form factor.
 * Each (url, form factor) pair keeps its median run by performance score; with an even
 * number of runs, the lower of the two middle runs. numberOfRuns is 2 in lighthouserc.cjs,
 * so today that is the lower of two. A run with no performance score (a Lighthouse runtime
 * error) is used only when no scored run exists.
 * @returns {{ url: string, formFactor: string|null, result: object }[]}
 */
function pickSlots(results) {
  const byUrlFormFactor = new Map()  // key: `${url}::${formFactor|''}` → [{ file, result }]
  for (const entry of results) {
    const url = entry.result?.finalUrl || entry.result?.requestedUrl
    if (!url) continue
    const mapKey = `${url}::${extractFormFactor(entry.result) ?? ''}`
    if (!byUrlFormFactor.has(mapKey)) byUrlFormFactor.set(mapKey, [])
    byUrlFormFactor.get(mapKey).push(entry)
  }

  return [...byUrlFormFactor].map(([mapKey, entries]) => {
    const scored = entries.filter((e) => e.result.categories?.performance?.score != null)
    const sorted = (scored.length ? scored : entries).slice().sort((a, b) =>
      (a.result.categories?.performance?.score ?? 0) - (b.result.categories?.performance?.score ?? 0)
      || a.file.localeCompare(b.file))
    const { result } = sorted[Math.floor((sorted.length - 1) / 2)]
    const [url, ff] = mapKey.split('::')
    return { url, formFactor: ff || null, result }
  })
}

/**
 * Slots Lighthouse results by URL and form factor.
 * A form factor with no result of its own stays missing (#346): it is never filled
 * from the other one, which is how desktop figures used to appear as mobile.
 */
export function slotRuns(results) {
  const runs = {}
  const hasUnkeyed = new Set()
  for (const { url, formFactor: ff, result } of pickSlots(results)) {
    const runData = extractRunData(url, result)
    if (!runs[url]) runs[url] = { url }
    if (ff === 'mobile') runs[url].mobile = runData
    else if (ff === 'desktop') runs[url].desktop = runData
    // No form-factor info: merge flat (backward compat with old single-preset runs)
    else { Object.assign(runs[url], runData); hasUnkeyed.add(url) }
  }

  // Flat fields mirror desktop for older readers (in practice they were desktop before
  // #346, when the mobile pass was always deleted). They never feed a form-factor slot,
  // and never overwrite an unkeyed result.
  for (const [url, run] of Object.entries(runs)) {
    if (hasUnkeyed.has(url)) continue
    const source = run.desktop ?? run.mobile
    if (source) Object.assign(run, source)
  }
  return runs
}

/** #326. Advisory: on any error the previous record is kept and the run carries on. */
async function collectAudits(results, previous) {
  try {
    const accepted = JSON.parse(readFileSync(ACCEPTED_PATH, 'utf-8'))
    const audits = await trackAudits({ previous, slots: pickSlots(results), accepted })
    report(renderDrafts(audits, draftsFrom(audits.failing, accepted, audits.openIssues)))
    return audits
  } catch (err) {
    console.warn(`  [stats] perf audits: not updated: ${err.message}`)
    report(`## Lighthouse audits\n\nTracking failed, so the last record was kept: ${err.message}\n`)
    return previous
  }
}

function report(markdown) {
  console.log(markdown)
  if (!process.env.GITHUB_STEP_SUMMARY) return
  try {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`)
  } catch (err) {
    console.warn(`  [stats] perf audits: run summary not written: ${err.message}`)
  }
}

export async function collectPerf({ previous } = {}) {
  let files = []
  try {
    files = readdirSync(LHCI_DIR).filter(f => f.endsWith('.json') && !f.startsWith('manifest'))
  } catch {
    throw new Error(`No Lighthouse CI output found at ${LHCI_DIR} — run lhci autorun first`)
  }

  if (files.length === 0) {
    throw new Error(`No JSON files in ${LHCI_DIR}`)
  }

  const results = []
  for (const file of files) {
    try {
      results.push({ file, result: JSON.parse(readFileSync(join(LHCI_DIR, file), 'utf-8')) })
    } catch { /* empty */ }
  }
  const runs = slotRuns(results)

  // #309: the measurement date is when Lighthouse ran, not when this collector ran.
  const fetchTimes = Object.values(runs)
    .flatMap(r => [r.fetchTime, r.mobile?.fetchTime, r.desktop?.fetchTime])
    .filter(Boolean)
    .sort()
  const audits = await collectAudits(results, previous?.audits)
  return {
    stale: false,
    generatedAt: new Date().toISOString(),
    fetchedAt: fetchTimes.at(-1) ?? null,
    runs,
    ...(audits ? { audits } : {}),
  }
}
