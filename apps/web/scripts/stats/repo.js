/**
 * repo.js — repo namespace collector (SUG-67)
 *
 * Counts total git commits and shipped epics from docs/shipped/ and the yearly
 * archives at docs/archive/{year}/shipped/ (#357: archiving must not lower the count).
 */

import { execSync } from 'child_process'
import { readdirSync, existsSync } from 'fs'
import { resolve } from 'path'

const SHIPPED_DIR = resolve(process.cwd(), '../../docs/shipped')
const ARCHIVE_DIR = resolve(process.cwd(), '../../docs/archive')
const GIT_ROOT    = resolve(process.cwd(), '../../')

export function collectRepo() {
  let commits = 0
  try {
    commits = parseInt(
      execSync('git rev-list --count HEAD', { cwd: GIT_ROOT }).toString().trim(),
      10
    )
  } catch { /* empty */ }

  let epicsShipped = 0
  try {
    // #309: epic docs only (SUG-N / ST-N). Any .md counted a non-epic
    // (AOP-0-governance-probe-backlog.md) as a shipped epic.
    const isEpic = f => /^(SUG|ST)-\d+.*\.md$/.test(f)
    const dirs = [SHIPPED_DIR]
    if (existsSync(ARCHIVE_DIR)) {
      for (const year of readdirSync(ARCHIVE_DIR)) dirs.push(resolve(ARCHIVE_DIR, year, 'shipped'))
    }
    for (const d of dirs) {
      if (existsSync(d)) epicsShipped += readdirSync(d).filter(isEpic).length
    }
  } catch { /* empty */ }

  return { commits, epicsShipped }
}
