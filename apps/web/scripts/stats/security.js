/**
 * security.js — security namespace collector (SUG-67)
 *
 * Runs `pnpm audit --json` from the monorepo root and extracts
 * vulnerability counts by severity. No auth required.
 *
 * Bounded to AUDIT_TIMEOUT_MS (ST-102): on this monorepo, `pnpm audit --json`
 * has been observed running 35s+ and climbing before being killed, which
 * blocks `apps/web`'s entire dev-server startup — this collector runs
 * synchronously inside `collect-stats.js`, itself spawned synchronously from
 * Vite's `buildStart` hook (`apps/web/vite.config.js`).
 *
 * Not a plain `execSync(..., { timeout })` — verified live (2026-08-21) that
 * doesn't work here: the installed `pnpm` binary re-execs itself as a nested
 * `node .../pnpm/<version>/bin/pnpm` process, and execSync's timeout only
 * signals its immediate child (the shell/pnpm-shim). Killing that leaves the
 * re-exec'd worker running, still holding the stdout pipe open, so the
 * "timed out" call never actually returns — confirmed by measurement: a 3s
 * timeout, checked again 8s later, both the outer call and the audit worker
 * were still alive. This uses `spawn` with `detached: true` so the child
 * becomes its own process-group leader, and kills the whole group
 * (`process.kill(-pid, ...)`) on timeout, reaching the re-exec'd worker too.
 *
 * Every other network collector already degrades to `{ stale: true }` on
 * failure; a timeout is treated identically, not as a special case.
 *
 * Two different bounds, not one (measured 2026-08-21): `pnpm audit --json`
 * takes ~97s to complete naturally on this monorepo (2MB of output). A
 * single short timeout would make `stats.yml`'s daily CI collection
 * permanently stale — it would never once complete within any bound short
 * enough to keep local dev-server boot fast. Locally, a human is waiting on
 * `vite`'s "ready" line, so AUDIT_TIMEOUT_MS_LOCAL stays short and this
 * collector is expected to degrade to last-good on every local run — that's
 * the fix working as intended, not a regression. In CI (`process.env.CI`,
 * GitHub Actions' own standard convention, set automatically — no workflow
 * change needed), nobody is waiting interactively, so
 * AUDIT_TIMEOUT_MS_CI gives real headroom over the measured 97s and CI keeps
 * collecting fresh data exactly as before this change. If CI ever hits its
 * own bound, it falls back to `stats.last-good.json` and refreshes the next
 * scheduled run — no worse than any other transient collector failure.
 *
 * Scope (#309): the published number is what the website ships. It runs
 * `pnpm audit --prod` and counts distinct advisories with at least one path
 * through `apps/web` (paths start `apps__web>`). The whole-monorepo figure
 * (428 on 2026-12-03, mostly Studio, the Contentful POC and Storybook tooling)
 * measured dev tooling the site never ships, and is kept only as
 * `monorepoTotal` for reference.
 *
 * Netlify does not re-run the audit (#309): it reads the daily CI measurement
 * from stats.last-good.json, so local, CI and production show one number.
 *
 * Output shape:
 * {
 *   fetchedAt: "2026-04-22T...",
 *   scope: "apps/web production dependencies",
 *   vulnerabilities: { total, critical, high, moderate, low, info },  // site scope
 *   monorepoTotal: 0,  // pnpm audit --prod metadata total, whole workspace
 * }
 */

import { spawn } from 'child_process'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

// From this file, not process.cwd(): the audit ceiling (#314) runs from the repo root.
const MONOREPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../')
const AUDIT_TIMEOUT_MS_LOCAL = 5_000
const AUDIT_TIMEOUT_MS_CI = 180_000
const AUDIT_TIMEOUT_MS = process.env.CI ? AUDIT_TIMEOUT_MS_CI : AUDIT_TIMEOUT_MS_LOCAL

/**
 * Run `pnpm audit --prod --json`, killing the whole process group if it outlives the bound.
 * Exported for `scripts/check-audit-ceiling.js` (#314), which passes the CI bound.
 */
export function runAuditBounded(timeoutMs = AUDIT_TIMEOUT_MS) {
  return new Promise((resolvePromise) => {
    const child = spawn('pnpm', ['audit', '--prod', '--json'], {
      cwd: MONOREPO_ROOT,
      stdio: ['ignore', 'pipe', 'ignore'],
      detached: true,
    })

    let stdout = ''
    let settled = false

    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      // SIGKILL, not SIGTERM — verified live (2026-08-21) that SIGTERM alone
      // leaves the process group running: pnpm's re-exec'd node worker
      // outlived a SIGTERM-only kill by 20+ seconds in testing. This is an
      // abandon-and-clean-up path, not a graceful shutdown, so an
      // unignorable signal is correct, not just expedient.
      try {
        process.kill(-child.pid, 'SIGKILL')
      } catch {
        /* process group already gone */
      }
      resolvePromise({ timedOut: true, stdout })
    }, timeoutMs)

    child.stdout.on('data', (chunk) => {
      stdout += chunk
    })
    child.on('close', () => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolvePromise({ timedOut: false, stdout })
    })
    child.on('error', () => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolvePromise({ timedOut: false, stdout })
    })
  })
}

export async function collectSecurity() {
  if (process.env.NETLIFY) {
    return { stale: true, error: 'skipped on Netlify: the daily CI measurement is used (#309)' }
  }
  const { timedOut, stdout: raw } = await runAuditBounded()
  if (timedOut) {
    return {
      stale: true,
      error: `pnpm audit --prod --json did not complete within ${AUDIT_TIMEOUT_MS}ms`,
    }
  }

  return { fetchedAt: new Date().toISOString(), ...parseAudit(raw) }
}

export const SITE_SCOPE = 'apps/web production dependencies'
const SITE_PATH_PREFIX = 'apps__web>'

/**
 * Parse `pnpm audit --prod --json` output (pnpm v9: one JSON object, see below).
 * Exported so a saved audit file can be re-parsed without re-running the audit.
 *
 * pnpm v9+ (confirmed live 2026-08-21 against pnpm 9.1.0): the ENTIRE output is
 * one pretty-printed multi-line JSON object, not NDJSON. An earlier per-line parse
 * silently reported zero for months.
 */
function parseWhole(raw) {
  try {
    return JSON.parse(raw)
  } catch {
    throw new Error('pnpm audit output was not a single JSON object')
  }
}

/**
 * The advisories with at least one path through apps/web (#309 scope), one row each.
 * Shared by the stats count below and the CI ceiling (#314), so both count the same set.
 * @returns {{ id: string, severity: string, module: string, title: string, path: string }[]}
 */
export function siteAdvisories(raw) {
  const whole = typeof raw === 'string' ? parseWhole(raw) : raw
  // A failed audit prints an error object with no advisories key; reading it as zero
  // advisories would pass the ceiling on an audit that never ran (#314 review).
  if (whole?.error || !whole?.advisories) {
    throw new Error(`pnpm audit returned no advisories object${whole?.error ? `: ${JSON.stringify(whole.error).slice(0, 200)}` : ''}`)
  }
  const out = []
  for (const adv of Object.values(whole.advisories)) {
    const path = (adv.findings ?? [])
      .flatMap((f) => f.paths ?? [])
      .find((p) => p.startsWith(SITE_PATH_PREFIX))
    if (!path) continue
    out.push({
      id: adv.github_advisory_id ?? String(adv.id),
      severity: String(adv.severity ?? '').toLowerCase(),
      module: adv.module_name,
      title: adv.title ?? '',
      path,
    })
  }
  return out
}

export function parseAudit(raw) {
  const counts = { total: 0, critical: 0, high: 0, moderate: 0, low: 0, info: 0 }
  const whole = parseWhole(raw)
  for (const { severity } of siteAdvisories(whole)) {
    if (severity in counts) {
      counts[severity]++
      counts.total++
    }
  }
  const m = whole.metadata?.vulnerabilities ?? {}
  const monorepoTotal = ['critical', 'high', 'moderate', 'low', 'info']
    .reduce((sum, k) => sum + (m[k] ?? 0), 0)
  return { scope: SITE_SCOPE, vulnerabilities: counts, monorepoTotal }
}
