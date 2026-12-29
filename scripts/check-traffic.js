#!/usr/bin/env node
/**
 * check-traffic.js — opens an issue when visits drop or the count stops (#278)
 *
 * Reads stats.traffic (apps/web/scripts/stats/traffic.js) in the daily stats job. Two findings:
 *   drop    the newest day is below 40% of the median of the 14 counted days before it
 *   stopped no day has been counted for 3 days, so a dead token cannot fail silently
 * An open `traffic-alert` issue with the same title gets a comment for a drop and nothing for a
 * stopped count. Advisory: it always exits 0 and never holds the stats run.
 *
 * Usage: node scripts/check-traffic.js [--dry-run]
 */
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { spawnSync } from 'child_process'

const STATS = resolve(dirname(fileURLToPath(import.meta.url)), '../apps/web/src/generated/stats.json')
const LABEL = 'traffic-alert'
const BASELINE_DAYS = 14
const DROP_BELOW = 0.4
const STOPPED_AFTER_DAYS = 3
const DAY = 86400e3

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

/** The alert the history calls for today, or null. */
export function judgeTraffic(history, today) {
  const latest = history.at(-1)
  const age = latest ? Math.round((Date.parse(today) - Date.parse(latest.date)) / DAY) : Infinity
  if (age >= STOPPED_AFTER_DAYS) {
    return {
      kind: 'stopped',
      title: 'The daily visitor count has stopped',
      body: `${latest ? `The last day counted is ${latest.date}.` : 'No day has ever been counted.'} The reason is in the "Collect all stats" step of the latest [stats run](https://github.com/bex-sugartown/sugartown/actions/workflows/stats.yml), on the line starting "traffic collector failed". The likely cause is an expired NETLIFY_AUTH_TOKEN secret.`,
    }
  }
  const before = history.slice(0, -1).slice(-BASELINE_DAYS)
  if (age > 0 || before.length < BASELINE_DAYS) return null
  const usual = median(before.map((day) => day.htmlBrowserRequests))
  if (latest.htmlBrowserRequests >= usual * DROP_BELOW) return null
  return {
    kind: 'drop',
    title: 'Visits to sugartown.io have dropped sharply',
    body: `${latest.date}: ${latest.htmlBrowserRequests} page visits, against a usual ${usual} (the middle value of the ${BASELINE_DAYS} counted days before it). Check that the site loads, then the latest deploy.`,
  }
}

function gh(args) {
  const res = spawnSync('gh', args, { encoding: 'utf-8' })
  if (res.status !== 0) throw new Error(res.stderr?.trim() || res.error?.message || `gh ${args[0]} failed`)
  return res.stdout
}

function report(alert) {
  const open = JSON.parse(gh(['issue', 'list', '--state', 'open', '--label', LABEL, '--json', 'number,title']))
  const existing = open.find((issue) => issue.title === alert.title)
  if (!existing) gh(['issue', 'create', '--title', alert.title, '--body', alert.body, '--label', LABEL])
  else if (alert.kind === 'drop') gh(['issue', 'comment', String(existing.number), '--body', alert.body])
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const { traffic } = JSON.parse(readFileSync(STATS, 'utf-8'))
    const alert = judgeTraffic(traffic?.history ?? [], new Date().toISOString().slice(0, 10))
    if (!alert) console.log(`check:traffic — nothing to report (${traffic.history.length} days counted)`)
    else {
      console.log(`::warning::${alert.title}. ${alert.body}`)
      if (!process.argv.includes('--dry-run')) report(alert)
    }
  } catch (err) {
    console.log(`::warning::check:traffic could not run: ${err.message}`)
  }
}
