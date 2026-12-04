#!/usr/bin/env node
/**
 * check-audit-ceiling.js — vulnerability ceiling (#314)
 *
 * Fails when high or critical advisories in apps/web production dependencies,
 * less the allowlisted ones, exceed the ceiling in audit-allowlist.json.
 * Counts the same set as the /platform stats figure: `siteAdvisories` from
 * apps/web/scripts/stats/security.js.
 *
 * The ceiling is never raised to fit a breach (CLAUDE.md §Building a mechanism,
 * rule 2). Clear a failure by upgrading, or by an allowlist entry with an advisory
 * ID, reason and review date. An entry past its review date fails the check.
 *
 * Usage:
 *   pnpm audit:ceiling                 runs pnpm audit (bounded at 180 s)
 *   pnpm audit:ceiling <audit.json>    judges a saved `pnpm audit --prod --json` file
 * Exit 0 within the ceiling, 1 over it or with a lapsed entry, 2 if the audit did not run.
 */

import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { siteAdvisories, runAuditBounded } from '../apps/web/scripts/stats/security.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const CONFIG_PATH = resolve(ROOT, 'audit-allowlist.json')
const SEVERE = new Set(['high', 'critical'])
const TIMEOUT_MS = 180_000

/**
 * Pure judge.
 * @param {object[]} advisories  rows from siteAdvisories()
 * @param {{ ceiling: number, allow: { id: string, reason: string, reviewBy: string }[] }} config
 * @param {string} today  YYYY-MM-DD
 */
export function judgeCeiling(advisories, config, today) {
  const allowed = new Map((config.allow ?? []).map((a) => [a.id, a]))
  const severe = advisories.filter((a) => SEVERE.has(a.severity))
  const counted = severe.filter((a) => !allowed.has(a.id))
  const lapsed = (config.allow ?? []).filter((a) => !a.reviewBy || a.reviewBy < today)
  const incomplete = (config.allow ?? []).filter((a) => !a.id || !a.reason || !a.reviewBy)
  return {
    ceiling: config.ceiling,
    counted,
    allowed: severe.filter((a) => allowed.has(a.id)),
    lapsed,
    incomplete,
    over: counted.length > config.ceiling,
    ok: counted.length <= config.ceiling && lapsed.length === 0 && incomplete.length === 0,
  }
}

async function main() {
  const config = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'))
  let raw
  if (process.argv[2]) {
    raw = readFileSync(resolve(process.argv[2]), 'utf8')
  } else {
    const { timedOut, stdout } = await runAuditBounded(TIMEOUT_MS)
    if (timedOut) {
      console.error(`❌  pnpm audit --prod --json did not finish within ${TIMEOUT_MS / 1000} s`)
      return 2
    }
    raw = stdout
  }

  const today = new Date().toISOString().slice(0, 10)
  const r = judgeCeiling(siteAdvisories(raw), config, today)

  console.log('Vulnerability ceiling (apps/web production dependencies, high + critical)')
  console.log(`  counted ${r.counted.length} · ceiling ${r.ceiling} · allowlisted ${r.allowed.length}`)
  for (const a of r.counted) console.log(`  ✗ ${a.severity} ${a.id} ${a.module}: ${a.title} (${a.path})`)
  for (const a of r.lapsed) console.log(`  ✗ allowlist entry ${a.id} lapsed: review by ${a.reviewBy}`)
  for (const a of r.incomplete) console.log(`  ✗ allowlist entry ${a.id ?? '(no id)'} needs id, reason and reviewBy`)

  if (r.ok) {
    console.log('✅  within the ceiling')
    return 0
  }
  if (r.over) console.log(`❌  ${r.counted.length} over a ceiling of ${r.ceiling}. Upgrade, or allowlist with a reason and review date. Never raise the ceiling.`)
  return 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().then((code) => process.exit(code), (err) => {
    console.error(`❌  ${err.message}`)
    process.exit(2)
  })
}
