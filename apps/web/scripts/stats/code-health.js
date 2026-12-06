/**
 * code-health.js — codeHealth namespace collector (ST-316)
 *
 * Reports how the repo's own code is reviewed and kept, from git history and
 * the tracked test files. Read by the Code health section on
 * /platform/governance.
 *
 * Registered as a network-style collector in collect-stats.js, though it makes
 * no network call, so a failed or shallow run falls back to stats.last-good.json
 * instead of failing the build or publishing a wrong figure.
 *
 * Stale (returns { stale: true }) when:
 *   - the clone is shallow (Netlify and default CI checkouts): history is missing,
 *     so review coverage would be counted over a partial range
 *   - REVIEW_BASELINE is not in history
 *
 * Figures:
 *   review       feat/fix/refactor commits from REVIEW_BASELINE to HEAD covered by a
 *                `Reviewed:` trailer (#313), judged by scripts/check-reviewed-trailer.js;
 *                findings summed from the trailers in the same range
 *   vulnerabilities  copied from the security collector's output (no second audit)
 *   tests        tracked *.test.* / *.spec.* files outside tests/smoke; smoke specs
 *   bundle       entry chunk gzipped vs bundle-budget.json, from the last build (#314)
 *   unused       knip finding count (#314)
 *   sweeps       null until #315 ships
 */

import { spawnSync } from 'child_process'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { judgeCoverage, readRange, ancestorCheck } from '../../../../scripts/check-reviewed-trailer.js'
import { gzipBytes } from '../../../../scripts/check-bundle-budget.js'
import { runKnip, flattenKnip, countKnip, BLOCK_FROM } from '../../../../scripts/check-knip.js'
import { readFileSync, existsSync, statSync } from 'fs'

// From this file, not process.cwd(): collect-stats.js may run from the repo root.
const GIT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../')

/** First commit of the review step (#313). Coverage counts from here, inclusive. */
export const REVIEW_BASELINE = 'c8f8c005'

const UNIT_TEST = /\.(test|spec)\.(js|mjs|cjs|ts|tsx|jsx)$/
const SMOKE_SPEC = /^tests\/smoke\/[^/]+\.spec\.[a-z]+$/

function git(args) {
  const res = spawnSync('git', args, { cwd: GIT_ROOT, encoding: 'utf8' })
  if (res.status !== 0) throw new Error(res.stderr.trim() || `git ${args.join(' ')} failed`)
  return res.stdout.trim()
}

/**
 * Pure: summarise judgeCoverage output for the page.
 * @param {{ code: object[], uncovered: object[], trailers: object[] }} judged
 */
export function summariseReview(judged) {
  const reviewed = judged.code.length - judged.uncovered.length
  const sum = (key) => judged.trailers.reduce((n, t) => n + (t[key] ?? 0), 0)
  // A trailer whose range parsed but whose counts did not adds nothing to the sums;
  // report how many, so an understated findings figure is visible.
  const uncounted = judged.trailers.filter((t) => t.found == null).length
  return {
    codeCommits: judged.code.length,
    reviewed,
    coveragePct: judged.code.length ? Math.round((reviewed / judged.code.length) * 100) : null,
    findings: { found: sum('found'), fixed: sum('fixed'), declined: sum('declined'), uncountedTrailers: uncounted },
  }
}

/**
 * Entry bundle (#314): the chunk named in apps/web/.bundle-report.json, gzipped, against
 * bundle-budget.json. Dated by the report's write time: the build that produced it, which
 * may be older than this run. Null when no build has run in this checkout.
 */
function measureBundle() {
  const report = resolve(GIT_ROOT, 'apps/web/.bundle-report.json')
  if (!existsSync(report)) return { value: null, error: 'no build in this checkout' }
  const { entry } = JSON.parse(readFileSync(report, 'utf8'))
  const chunk = resolve(GIT_ROOT, 'apps/web/dist', entry)
  if (!existsSync(chunk)) return { value: null, error: `${entry} missing from dist` }
  const budget = JSON.parse(readFileSync(resolve(GIT_ROOT, 'bundle-budget.json'), 'utf8')).entryGzipBytes
  return {
    value: gzipBytes(readFileSync(chunk)),
    budget,
    measuredAt: statSync(report).mtime.toISOString(),
    scope: 'apps/web entry chunk, gzipped',
  }
}

/**
 * Pure: a build with no bundle report (a Netlify build in a fresh checkout) keeps the
 * last measured figure, still dated by the build that produced it, rather than nulling it.
 */
export function keepLastBundle(measured, previous) {
  if (measured?.value != null) return measured
  return previous?.bundle?.value != null ? previous.bundle : measured
}

/** Unused code (#314): knip findings across the workspace (knip.json). */
function measureUnused() {
  try {
    const { total, byType } = countKnip(flattenKnip(runKnip(GIT_ROOT)))
    return { value: total, byType, advisoryUntil: BLOCK_FROM, scope: 'knip: unused files, exports, types and dependencies' }
  } catch (err) {
    return { value: null, error: err.message }
  }
}

/** Pure: count unit test files and smoke specs in a list of tracked paths. */
export function countTests(paths) {
  return {
    unitFiles: paths.filter((p) => UNIT_TEST.test(p) && !p.startsWith('tests/smoke/')).length,
    smokeSpecs: paths.filter((p) => SMOKE_SPEC.test(p)).length,
  }
}

/**
 * @param {{ security?: object }} input  the security collector's result, already resolved
 */
export async function collectCodeHealth({ security, previous } = {}) {
  if (git(['rev-parse', '--is-shallow-repository']) === 'true') {
    return { stale: true, error: 'shallow clone: review history incomplete' }
  }
  let since
  try {
    since = git(['log', '-1', '--format=%cs', REVIEW_BASELINE])
  } catch {
    return { stale: true, error: `${REVIEW_BASELINE} not in history` }
  }

  const measuredAt = new Date().toISOString()
  const commits = readRange(`${REVIEW_BASELINE}^..HEAD`, GIT_ROOT)
  const review = summariseReview(judgeCoverage(commits, { isOlder: ancestorCheck(GIT_ROOT) }))
  if (review.findings.uncountedTrailers) {
    console.warn(`  [stats] codeHealth: ${review.findings.uncountedTrailers} Reviewed: trailer(s) with no parseable counts; findings understated`)
  }
  const tests = countTests(git(['ls-files']).split('\n'))

  const v = security?.stale ? null : security?.vulnerabilities
  return {
    measuredAt,
    review: { ...review, since, scope: `feat, fix and refactor commits since ${since} (#313)` },
    vulnerabilities: v
      ? {
          critical: v.critical ?? 0,
          high: v.high ?? 0,
          moderate: v.moderate ?? 0,
          low: v.low ?? 0,
          fetchedAt: security.fetchedAt ?? null,
          scope: security.scope ?? null,
        }
      : null,
    tests: { ...tests, scope: 'tracked test files; smoke specs in tests/smoke' },
    bundle: keepLastBundle(measureBundle(), previous),
    unused: measureUnused(),
    sweeps: { value: null, pending: '#315' },
  }
}
