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
 *   bundle, unused   null until #314 ships
 *   sweeps       null until #315 ships
 */

import { spawnSync } from 'child_process'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { judgeCoverage, readRange } from '../../../../scripts/check-reviewed-trailer.js'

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
export async function collectCodeHealth({ security } = {}) {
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
  const review = summariseReview(judgeCoverage(readRange(`${REVIEW_BASELINE}^..HEAD`, GIT_ROOT)))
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
    bundle: { value: null, pending: '#314' },
    unused: { value: null, pending: '#314' },
    sweeps: { value: null, pending: '#315' },
  }
}
