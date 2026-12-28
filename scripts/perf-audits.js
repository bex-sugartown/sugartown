#!/usr/bin/env node
/**
 * perf-audits.js — read and accept Lighthouse audit failures (#326)
 *
 * The daily stats run records failing audits at `perf.audits` in stats.json and drafts issues
 * from them. This command lists the drafts, prints one as issue text, and records a failure as
 * accepted. It never files an issue: /st-morning offers each draft and files what Bex approves.
 *
 * Reads the stats.json on origin/main, where the daily run commits it. Run `git fetch` first.
 *
 * Usage:
 *   pnpm perf:audits                              list the drafts
 *   pnpm -s perf:audits --title <id>              one draft's issue title
 *   pnpm -s perf:audits --body <id>               one draft's issue body
 *   pnpm perf:audits --accept <id> --reason "…"   stop drafting it for the pages failing now
 *   pnpm perf:audits --unaccept <id>              start drafting it again
 *   --from <stats.json>                           read a local file instead
 *
 * An acceptance covers the pages and form factors failing today. A page that starts failing
 * later drafts again. Records go to apps/web/scripts/stats/perf-audits-accepted.json, which
 * only this command writes; the daily run applies them once they reach main.
 *
 * Exit 0 done, 1 unknown audit id, bad usage or no audit record to read.
 */

import { execFileSync } from 'child_process'
import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { parseArgs } from 'util'
import { draftIssue, draftsFrom, openIssuesByAudit, renderDrafts } from '../apps/web/scripts/stats/perf-audits.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const STATS = 'apps/web/src/generated/stats.json'
const ACCEPTED = resolve(ROOT, 'apps/web/scripts/stats/perf-audits-accepted.json')
const KILL_DAYS = 90

function fail(message) {
  console.error(message)
  process.exit(1)
}

function readAudits(from) {
  const raw = from
    ? readFileSync(from, 'utf8')
    : execFileSync('git', ['show', `origin/main:${STATS}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return JSON.parse(raw).perf?.audits
}

async function main() {
  const { values } = parseArgs({
    options: Object.fromEntries(['title', 'body', 'accept', 'reason', 'unaccept', 'from'].map((o) => [o, { type: 'string' }])),
  })
  const accepted = JSON.parse(readFileSync(ACCEPTED, 'utf8'))
  const save = () => writeFileSync(ACCEPTED, `${JSON.stringify(accepted, null, 2)}\n`)

  if (values.unaccept) {
    if (!accepted[values.unaccept]) fail(`${values.unaccept} is not accepted.`)
    delete accepted[values.unaccept]
    save()
    return console.log(`${values.unaccept}: no longer accepted.`)
  }

  const audits = readAudits(values.from)
  if (!audits) fail('No Lighthouse audit record yet: the daily stats run has not written one to origin/main.')

  if (values.accept) {
    const audit = audits.failing[values.accept]
    if (!audit) fail(`${values.accept} is not failing. Failing: ${Object.keys(audits.failing).join(', ')}`)
    if (!values.reason) fail('Say why: --accept <id> --reason "…"')
    const slots = new Set([...(accepted[values.accept]?.slots ?? []), ...Object.keys(audit.slots)])
    accepted[values.accept] = { acceptedAt: new Date().toISOString().slice(0, 10), reason: values.reason, slots: [...slots].sort() }
    save()
    return console.log(`${values.accept}: accepted on ${slots.size} page checks. Commit ${ACCEPTED.slice(ROOT.length + 1)}.`)
  }

  const wanted = values.title ?? values.body
  if (wanted) {
    const audit = audits.failing[wanted]
    if (!audit) fail(`${wanted} is not failing.`)
    // The draft's own pages when it is a draft, so accepted pages stay out of the issue.
    const draft = draftsFrom(audits.failing, accepted, null).find((d) => d.id === wanted) ?? { id: wanted, ...audit }
    return process.stdout.write(values.title ? `${draftIssue(draft).title}\n` : draftIssue(draft).body)
  }

  // Look again: an issue filed since the last daily run must not be offered twice.
  try {
    audits.openIssues = await openIssuesByAudit(Object.keys(audits.failing))
  } catch { /* keep what the daily run found */ }
  console.log(renderDrafts(audits, draftsFrom(audits.failing, accepted, audits.openIssues)))
  const kill = new Date(Date.parse(audits.since) + KILL_DAYS * 86_400_000)
  console.log(`Running since ${audits.since.slice(0, 10)}. Check date ${kill.toISOString().slice(0, 10)}${kill < new Date() ? ' (PAST DUE)' : ''}: retire it if no draft has been approved by then (#326).`)
}

await main()
