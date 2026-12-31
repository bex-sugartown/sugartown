/**
 * repo.js — repo namespace collector (SUG-67)
 *
 * Counts apps, packages and shared packages (#38), total git commits and shipped epics from docs/shipped/ and the yearly
 * archives at docs/archive/{year}/shipped/ (#357: archiving must not lower the count).
 */

import { execSync } from 'child_process'
import { readdirSync, readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

const SHIPPED_DIR = resolve(process.cwd(), '../../docs/shipped')
const ARCHIVE_DIR = resolve(process.cwd(), '../../docs/archive')
const GIT_ROOT    = resolve(process.cwd(), '../../')

// The folders pnpm-workspace.yaml names.
const WORKSPACE_DIRS = ['apps', 'packages', 'apps/studio/functions']

/** package.json of every workspace directly under `dir`. */
function manifestsIn(dir) {
  const root = resolve(GIT_ROOT, dir)
  if (!existsSync(root)) return []
  return readdirSync(root)
    .map((name) => resolve(root, name, 'package.json'))
    .filter(existsSync)
    .map((file) => JSON.parse(readFileSync(file, 'utf8')))
}

/** How many of these workspaces are a dependency of two or more of the others. */
export function countShared(manifests) {
  const names = new Set(manifests.map((m) => m.name))
  const users = new Map()
  for (const m of manifests) {
    const deps = { ...m.dependencies, ...m.devDependencies, ...m.peerDependencies }
    for (const dep of Object.keys(deps)) {
      if (dep !== m.name && names.has(dep)) users.set(dep, (users.get(dep) ?? new Set()).add(m.name))
    }
  }
  return [...users.values()].filter((set) => set.size >= 2).length
}

export function collectWorkspaces() {
  try {
    const [apps, packages, functions] = WORKSPACE_DIRS.map(manifestsIn)
    return { apps: apps.length, packages: packages.length, sharedPackages: countShared([...apps, ...packages, ...functions]) }
  } catch {
    return {}
  }
}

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

  return { commits, epicsShipped, ...collectWorkspaces() }
}
