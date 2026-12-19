#!/usr/bin/env node
/**
 * validate-postmortem-status.js: every post-mortem doc from 2026-12-01 on has a fix table
 * with a Status column and no `open` row. (Post-mortem 2026-12-19, fix 8.)
 *
 * Reader: the `Validate post-mortem status` step in .github/workflows/ci.yml.
 * Scope: docs/reviews/post-mortem/YYYY-MM-DD-*.md dated 2026-12-01 or later (the date the
 * Status column became a rule; earlier docs predate it and are records, not checked).
 * Kill criterion: retire it on 2027-03-19 if it has not failed a commit by then, or if it
 * blocks a legitimate commit twice in 90 days (comment on #376's block log style).
 *
 * Usage:   pnpm validate:postmortem-status
 * Exit 0:  every checked doc passes.   Exit 1: a doc has no Status column or an `open` row.
 */

import { readFileSync, readdirSync, existsSync } from 'fs'
import { resolve, dirname, join } from 'path'
import { fileURLToPath } from 'url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIR = 'docs/reviews/post-mortem'
export const RULE_DATE = '2026-12-01'

/** Pure judge: problems in one post-mortem doc's text. */
export function judge(text) {
  const problems = []
  if (!/^\|[^\n]*\|\s*Status\s*\|\s*$/m.test(text)) problems.push('no fix table with a Status column')
  text.split('\n').forEach((line, i) => {
    if (/^\|.*\|\s*open\s*\|\s*$/i.test(line)) problems.push(`line ${i + 1}: a fix row is still \`open\``)
  })
  return problems
}

function main() {
  const dir = resolve(ROOT, DIR)
  const files = existsSync(dir)
    ? readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.md$/.test(f) && f.slice(0, 10) >= RULE_DATE)
    : []
  let bad = 0
  for (const f of files) {
    for (const p of judge(readFileSync(join(dir, f), 'utf8'))) {
      bad++
      console.log(`${DIR}/${f}: ${p}`)
    }
  }
  if (bad) {
    console.error(`\n${bad} problem(s). Fill the Status column: done, filed #N, or declined: reason.`)
    process.exit(1)
  }
  console.log(`validate:postmortem-status: ${files.length} post-mortem doc(s) from ${RULE_DATE} pass`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main()
  } catch (e) {
    console.error(`validate:postmortem-status could not run: ${e.message}`)
    process.exit(1)
  }
}
