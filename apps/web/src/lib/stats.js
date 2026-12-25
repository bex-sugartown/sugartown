/**
 * stats.js — SUG-67 trust reporting data layer
 *
 * Loads the build-time generated stats.json on demand and exports helpers
 * plus the interpolateStatsVars() string transformer used by the
 * PortableText pre-processor.
 *
 * stats.json is written by scripts/collect-stats.js at buildStart (Vite plugin).
 * #317: it is never imported statically from code the entry chunk reaches.
 * Entry-reachable code calls useStats(), whose loadStats() fetches it as its own
 * chunk only when a page needs it. Lazy route chunks may import it directly.
 *
 * Token syntax: {{namespace.path}} — dot-path into the stats object.
 * Unknown tokens: render as literal in dev, strip in prod.
 */

import { useEffect, useState } from 'react'
import { formatDate } from './formatDate'

let loaded = null
let loading = null

/** Fetch stats.json once (its own chunk); resolves to the stats object. */
function loadStats() {
  if (!loading) {
    loading = import('../generated/stats.json').then(
      (m) => (loaded = m.default),
      (err) => {
        loading = null // let the next caller retry, e.g. after a deploy replaced the chunk
        throw err
      },
    )
  }
  return loading
}

/**
 * The stats object, or null until it has loaded. Pass enabled=false to skip the
 * fetch (e.g. a Portable Text block with no {{tokens}}).
 */
export function useStats(enabled = true) {
  const [data, setData] = useState(loaded)
  useEffect(() => {
    if (!enabled || data) return
    let live = true
    loadStats().then(
      (d) => { if (live) setData(d) },
      (err) => console.warn('[stats] stats.json failed to load', err), // placeholders stay
    )
    return () => { live = false }
  }, [enabled, data])
  return data
}

/**
 * Format a stat's measurement date for display, e.g. "3 Dec 2026" (#309).
 * Every published stat carries its measurement date (CLAUDE.md §Technical diagram
 * red-pen gate, published governance statistics). Returns null for a missing date.
 */
export function formatMeasuredDate(iso) {
  if (!iso) return null
  return formatDate(iso)
}

/**
 * The measurement date for a row of stats: the oldest date among the sources the
 * row draws on, so the caption never claims a number is newer than it is (#309).
 * Sources without their own date (release, repo) are measured at build: generatedAt.
 */
export function statsMeasuredAt(stats, namespaces = ['security', 'githubRoadmap']) {
  if (!stats) return null
  const dates = [stats.generatedAt, ...namespaces.map((ns) => stats[ns]?.fetchedAt)]
    .filter(Boolean)
    .sort()
  return dates[0] ?? null
}

/**
 * Design tokens by layer, as segments for the DS Meter (#476). Undefined when the
 * collector has no layer counts, so a caller can leave the bar out.
 */
export function tokenSegments(ds) {
  const { primitives, semantic, component } = ds?.tokens ?? {}
  if (primitives == null) return undefined
  return [
    { label: 'Primitive', value: primitives,     color: 'var(--st-color-accent)' },
    { label: 'Semantic',  value: semantic ?? 0,  color: 'var(--st-color-seafoam)' },
    { label: 'Component', value: component ?? 0, color: 'var(--st-color-violet)' },
  ]
}

// ── Interpolator ─────────────────────────────────────────────────────────────

/**
 * Resolve a dot-path like "release.current.version" into the stats object.
 * Supports array index notation: "perf.runs.0.lcp" (numeric segments).
 */
function resolvePath(obj, path) {
  return path.split('.').reduce((acc, key) => {
    if (acc == null) return undefined
    const idx = Number(key)
    return Number.isFinite(idx) && Array.isArray(acc) ? acc[idx] : acc[key]
  }, obj)
}

/** Shown in place of a token while stats.json is still loading. */
const LOADING_PLACEHOLDER = '—'

/**
 * Replace {{namespace.path}} tokens in a string with live values from stats.
 *
 * @param {string} text       Raw string potentially containing {{tokens}}
 * @param {object|null} data  Stats data to resolve against; null while loading,
 *                            which renders every token as a placeholder
 * @param {object} [options]
 * @param {boolean} [options.dev]  If true, unknown tokens render as literal.
 *                                 If false (prod), unknown tokens are stripped.
 */
const IS_DEV = typeof import.meta !== 'undefined' && import.meta.env?.DEV

export function interpolateStatsVars(text, data, { dev = IS_DEV } = {}) {
  if (!text || !text.includes('{{')) return text
  return text.replace(/\{\{([\w.]+)\}\}/g, (match, path) => {
    if (!data) return LOADING_PLACEHOLDER
    const value = resolvePath(data, path)
    if (value === undefined || value === null) {
      if (dev) {
        console.warn(`[stats] Unknown token: ${match} — check docs/conventions/stats-pipeline.md`)
      }
      return dev ? match : ''
    }
    return String(value)
  })
}
