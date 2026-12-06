#!/usr/bin/env node
/**
 * check-reviewed-trailer.js — which code commits in a range has no review covered? (#313)
 *
 * A `/code-review` run is recorded as a trailer on the commit that closes the issue, or on
 * the ship commit:
 *
 *   Reviewed: code-review medium <from>..<to>; found 3, fixed 2, declined 1
 *
 * `<from>..<to>` is the range the review read, in git's sense (from is excluded). `<to>` may
 * be `HEAD`, meaning "up to and including the commit carrying this trailer", for a review run
 * before that commit was made.
 *
 * A feat, fix or refactor commit in the checked range is covered when it falls inside the
 * range of any `Reviewed:` trailer carried by a commit in the same checked range. Docs,
 * chore, test and merge commits need no review.
 *
 * Usage:
 *   node scripts/check-reviewed-trailer.js <range>        e.g. origin/main..HEAD
 *
 * Exit codes:
 *   0 — every code commit in the range is covered (or there are none)
 *   1 — at least one code commit is not covered; they are listed
 *   2 — bad usage or git error
 *
 * Read by: /st-ship Phase 1 (docs/ship-prompt.md), and the code-health collector (#316).
 */

import { spawnSync } from 'child_process'
import { fileURLToPath } from 'url'

const CODE_SUBJECT = /^(feat|fix|refactor)(\([^)]*\))?!?:/
const TRAILER = /^Reviewed:\s*(.+)$/gm
const RANGE = /\b([0-9a-f]{4,40}|HEAD)(\^)?\.\.([0-9a-f]{4,40}|HEAD)\b/
const COUNTS = /found\s+(\d+),\s*fixed\s+(\d+),\s*declined\s+(\d+)/

/** Does a full sha match a trailer reference (short sha prefix)? */
const matches = (sha, ref) => sha.startsWith(ref.toLowerCase())

/**
 * Parse every `Reviewed:` trailer in a commit body.
 * @returns {{ from: string, fromInclusive: boolean, to: string, found: number|null, fixed: number|null, declined: number|null, raw: string }[]}
 */
export function parseTrailers(body, unparsed = []) {
  const out = []
  for (const m of body.matchAll(TRAILER)) {
    const raw = m[1].trim()
    const r = raw.match(RANGE)
    if (!r) {
      unparsed.push(raw)
      continue
    }
    const c = raw.match(COUNTS)
    out.push({
      from: r[1],
      fromInclusive: r[2] === '^',
      to: r[3],
      found: c ? Number(c[1]) : null,
      fixed: c ? Number(c[2]) : null,
      declined: c ? Number(c[3]) : null,
      raw,
    })
  }
  return out
}

/**
 * Pure judge. `commits` is oldest first: [{ sha, subject, body, merge }].
 * A trailer's `from` that is not in the list is treated as older than the whole list,
 * but only when `isOlder(from, carrierSha)` agrees. Callers reading real history pass
 * `ancestorCheck`, so a mistyped sha covers nothing instead of everything (ship review).
 * @param {{ isOlder?: (ref: string, carrierSha: string) => boolean }} [opts]
 * @returns {{ code: object[], uncovered: object[], trailers: object[] }}
 */
export function judgeCoverage(commits, { isOlder } = {}) {
  const covered = new Set()
  const trailers = []
  const unparsed = []

  commits.forEach((carrier, carrierIdx) => {
    const bad = []
    for (const t of parseTrailers(carrier.body, bad)) {
      trailers.push({ ...t, carrier: carrier.sha })
      const fromIdx = t.from === 'HEAD' ? carrierIdx : commits.findIndex((c) => matches(c.sha, t.from))
      if (fromIdx === -1 && isOlder && !isOlder(t.from, carrier.sha)) {
        bad.push(`${t.raw} (from ${t.from} is not in this commit's history)`)
        continue
      }
      const start = fromIdx === -1 ? 0 : t.fromInclusive ? fromIdx : fromIdx + 1
      const toIdx = t.to === 'HEAD' ? carrierIdx : commits.findIndex((c) => matches(c.sha, t.to))
      if (toIdx === -1) continue
      for (let i = start; i <= toIdx; i++) covered.add(commits[i].sha)
    }
    for (const raw of bad) unparsed.push({ carrier: carrier.sha, raw })
  })

  const code = commits.filter((c) => !c.merge && CODE_SUBJECT.test(c.subject))
  const uncovered = code.filter((c) => !covered.has(c.sha))
  return { code, uncovered, trailers, unparsed }
}

/**
 * `isOlder` for judgeCoverage: is `ref` an ancestor of the commit carrying the trailer?
 * A sha git cannot resolve (a typo) is not. Checked against the carrier, not the range's
 * first commit, because a merge from origin puts origin/main outside the first commit's history.
 */
export function ancestorCheck(cwd = process.cwd()) {
  return (ref, carrierSha) =>
    spawnSync('git', ['merge-base', '--is-ancestor', ref, carrierSha], { cwd }).status === 0
}

/** Read a range from git, oldest first, parents before children. `cwd` is any directory inside the repo. */
export function readRange(range, cwd = process.cwd()) {
  const res = spawnSync(
    'git',
    // --topo-order: judgeCoverage matches ranges by list position, so a commit with an
    // out-of-order committer date must not sort ahead of its parent (ship review).
    ['log', '--reverse', '--topo-order', '--format=%H%x1f%P%x1f%s%x1f%B%x1e', range],
    { encoding: 'utf8', cwd }
  )
  if (res.status !== 0) throw new Error(res.stderr.trim() || `git log ${range} failed`)
  return res.stdout
    .split('\x1e')
    .map((rec) => rec.replace(/^\n/, ''))
    .filter(Boolean)
    .map((rec) => {
      const [sha, parents, subject, body] = rec.split('\x1f')
      return { sha, subject, body: body ?? '', merge: parents.trim().split(' ').length > 1 }
    })
}

function main() {
  const range = process.argv[2]
  if (!range) {
    console.error('Usage: node scripts/check-reviewed-trailer.js <range>   e.g. origin/main..HEAD')
    return 2
  }

  let commits
  try {
    commits = readRange(range)
  } catch (err) {
    console.error(`❌  ${err.message}`)
    return 2
  }

  const { code, uncovered, trailers, unparsed } = judgeCoverage(commits, { isOlder: ancestorCheck() })
  const reviewed = code.length - uncovered.length
  const pct = code.length ? Math.round((reviewed / code.length) * 100) : 100

  console.log(`\nReview coverage for ${range}`)
  console.log(`  ${reviewed} of ${code.length} feat/fix/refactor commits reviewed (${pct}%)`)
  console.log(`  ${trailers.length} Reviewed: trailer(s)`)
  for (const u of unparsed) {
    console.log(`  ⚠️  ${u.carrier.slice(0, 8)} has a Reviewed: line that covers nothing, ignored: ${u.raw}`)
  }

  if (uncovered.length) {
    console.log('\n  Not reviewed:')
    for (const c of uncovered) console.log(`    ${c.sha.slice(0, 8)}  ${c.subject}`)
    console.log(`\n  Review them with: /code-review medium <from>..<to>, then record the trailer.\n`)
    return 1
  }
  console.log('')
  return 0
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main())
}
