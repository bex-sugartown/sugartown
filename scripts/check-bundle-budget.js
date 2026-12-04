#!/usr/bin/env node
/**
 * check-bundle-budget.js — entry bundle budget (#314)
 *
 * Gzips the apps/web entry chunk named in apps/web/.bundle-report.json (written by
 * the sugartown:bundle-report Vite plugin during `pnpm build`) and fails above the
 * budget in bundle-budget.json. A failure names the largest modules in the chunk.
 *
 * The budget was set from the measured size plus 5% and is never raised to fit a
 * breach (CLAUDE.md §Building a mechanism, rule 2): cut the chunk instead, or retire
 * the budget with a stated reason.
 *
 * Usage: pnpm check:bundle   (after pnpm build)
 * Exit 0 within budget, 1 over it, 2 if there is no build to measure.
 */

import { readFileSync, existsSync } from 'fs'
import { gzipSync } from 'zlib'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const WEB = resolve(ROOT, 'apps/web')
const REPORT = resolve(WEB, '.bundle-report.json')
const BUDGET = resolve(ROOT, 'bundle-budget.json')

/** Gzipped size, level 9 (what a CDN serves at best). */
export function gzipBytes(buf) {
  return gzipSync(buf, { level: 9 }).length
}

/**
 * Pure judge.
 * @param {number} gzipped  measured gzipped bytes of the entry chunk
 * @param {{ entryGzipBytes: number }} budget
 * @param {{ id: string, bytes: number }[]} modules  rendered sizes, largest first
 */
export function judgeBundle(gzipped, budget, modules = []) {
  return {
    gzipped,
    budget: budget.entryGzipBytes,
    over: gzipped > budget.entryGzipBytes,
    top: modules.slice(0, 10),
  }
}

const kb = (n) => `${(n / 1024).toFixed(1)} KB`

function main() {
  if (!existsSync(REPORT)) {
    console.error('❌  apps/web/.bundle-report.json not found. Run `pnpm build` first.')
    return 2
  }
  const report = JSON.parse(readFileSync(REPORT, 'utf8'))
  const chunk = resolve(WEB, 'dist', report.entry)
  if (!existsSync(chunk)) {
    console.error(`❌  ${report.entry} not in apps/web/dist. Run \`pnpm build\` again.`)
    return 2
  }
  const budget = JSON.parse(readFileSync(BUDGET, 'utf8'))
  const r = judgeBundle(gzipBytes(readFileSync(chunk)), budget, report.modules)

  console.log('Entry bundle budget (apps/web, gzipped)')
  console.log(`  ${report.entry}: ${r.gzipped} bytes (${kb(r.gzipped)}) · budget ${r.budget} bytes (${kb(r.budget)})`)
  if (!r.over) {
    console.log('✅  within budget')
    return 0
  }
  console.log(`❌  ${r.gzipped - r.budget} bytes over. Largest modules in the chunk (rendered, before gzip):`)
  for (const m of r.top) console.log(`  ${kb(m.bytes).padStart(9)}  ${m.id}`)
  console.log('Cut the chunk (lazy-load, drop a dependency). Never raise the budget to fit a breach.')
  return 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main())
}
