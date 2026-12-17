#!/usr/bin/env node
/**
 * validate-graph-agreement.js — graph-to-content agreement check (ST-321 S6)
 *
 * Fails when the generated site graph (src/generated/stats.json siteGraph) and published content
 * disagree: a project, category or tag reference in content with no edge, or an edge with no
 * reference in content. Content published after the snapshot was generated is not judged.
 *
 * Usage:   pnpm validate:graph-agreement
 * Exit:    0 agree, 1 disagree. Reads the public Sanity API, no token needed.
 */
import { createClient } from '@sanity/client'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { judgeAgreement } from './lib/graph-rules.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

try {
  for (const line of readFileSync(resolve(__dirname, '../.env'), 'utf8').split('\n')) {
    const t = line.trim()
    const i = t.indexOf('=')
    if (!t || t.startsWith('#') || i === -1) continue
    const k = t.slice(0, i).trim()
    if (!process.env[k]) process.env[k] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  }
} catch { /* no .env: CI supplies process.env */ }

const projectId = process.env.VITE_SANITY_PROJECT_ID
if (!projectId) {
  console.error('[validate-graph-agreement] ERROR: VITE_SANITY_PROJECT_ID is not set.')
  process.exit(1)
}
const client = createClient({
  projectId,
  dataset: process.env.VITE_SANITY_DATASET ?? 'production',
  apiVersion: process.env.VITE_SANITY_API_VERSION ?? '2025-02-02',
  useCdn: false,
})

// Same projection as the graph builder (scripts/stats/graph.js collectSiteGraph).
const query = `*[_type in ["article", "caseStudy", "node"] && defined(slug.current)] {
  _id, _type, _updatedAt, "slug": slug.current,
  "projects": projects[]->slug.current,
  "categories": categories[]->slug.current,
  "tags": tags[]->slug.current
}`

const graph = JSON.parse(readFileSync(resolve(__dirname, '../src/generated/stats.json'), 'utf8')).siteGraph

console.log('\n🕸  Sugartown graph-to-content agreement check')
console.log('══════════════════════════════════════════════\n')

let items
try {
  items = (await client.fetch(query)).map((i) => ({
    ...i,
    projects: (i.projects ?? []).filter(Boolean),
    categories: (i.categories ?? []).filter(Boolean),
    tags: (i.tags ?? []).filter(Boolean),
  }))
} catch (err) {
  console.error('[validate-graph-agreement] Sanity fetch failed:', err.message)
  process.exit(1)
}

const r = judgeAgreement({ graph, items })
console.log(`   Snapshot ${graph.generatedAt}; ${items.length} published items; ${r.newerThanSnapshot.length} newer than the snapshot (not judged)\n`)

for (const k of r.missingEdges) console.log(`   ❌  content references it, graph has no edge: ${k.replaceAll('|', '  →  ')}`)
for (const k of r.extraEdges) console.log(`   ❌  graph edge with no reference in content: ${k.replaceAll('|', '  →  ')}`)
for (const id of r.missingFromGraph) console.log(`   ❌  published before the snapshot but not in the graph: ${id}`)
for (const id of r.warnings) console.log(`   ⚠️   in the graph but not in published content (unpublished or deleted since): ${id}`)

if (r.errors > 0) {
  console.log(`\n❌  ${r.errors} disagreement(s). Re-run the stats build (pnpm --filter web stats) to refresh the snapshot, then look again.\n`)
  process.exit(1)
}
console.log('✅  Graph edges and content references agree.\n')
