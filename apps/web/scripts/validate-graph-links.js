#!/usr/bin/env node
/**
 * validate-graph-links.js — orphan and dead-link validator (ST-321 S5)
 *
 * Fails when a published category, tag, project, person, tool or client page has no published
 * content pointing at it, when a glossary term has no slug, or when a node in the generated
 * site graph (src/generated/stats.json) links to a path routes.js does not know.
 *
 * Usage:   pnpm validate:links
 * An out-of-date allowlist entry is a warning, exit 0 (#552).
 *
 * Exit:    0 clean, 1 findings. Reads the public Sanity API, no token needed.
 * Env:     VITE_SANITY_PROJECT_ID, VITE_SANITY_DATASET, VITE_SANITY_API_VERSION (or apps/web/.env)
 */
import { createClient } from '@sanity/client'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { judgeLinks, TAXONOMY_TYPES } from './lib/graph-rules.js'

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
  console.error('[validate-graph-links] ERROR: VITE_SANITY_PROJECT_ID is not set.')
  process.exit(1)
}
const client = createClient({
  projectId,
  dataset: process.env.VITE_SANITY_DATASET ?? 'production',
  apiVersion: process.env.VITE_SANITY_API_VERSION ?? '2025-02-02',
  useCdn: false,
})

const CONTENT_TYPES = ['article', 'caseStudy', 'node', 'page', 'releaseNote']

// referencedBy lists the matching values, never a count of a nested filter (groq.md).
const query = `{
  "taxonomy": *[_type in ${JSON.stringify(TAXONOMY_TYPES)} && defined(slug.current)] {
    _id, _type, "slug": slug.current,
    "referencedBy": *[_type in ${JSON.stringify(CONTENT_TYPES)} && references(^._id)]._id
  },
  "glossary": *[_type == "glossaryTerm"] { _id, "slug": slug.current }
}`

const allowlist = JSON.parse(readFileSync(resolve(__dirname, 'graph-orphans-allowlist.json'), 'utf8')).entries
const graph = JSON.parse(readFileSync(resolve(__dirname, '../src/generated/stats.json'), 'utf8')).siteGraph

console.log('\n🔗  Sugartown graph link and orphan validator')
console.log('══════════════════════════════════════════════\n')

let data
try {
  data = await client.fetch(query)
} catch (err) {
  console.error('[validate-graph-links] Sanity fetch failed:', err.message)
  process.exit(1)
}

const { orphans, deadLinks, staleAllowlist, errors } = judgeLinks({ graph, taxonomy: data.taxonomy, glossary: data.glossary, allowlist })
console.log(`   ${data.taxonomy.length} taxonomy pages, ${data.glossary.length} glossary terms, ${graph.nodes.length} graph nodes checked; ${allowlist.length} known orphans allowed (#384)\n`)

for (const o of orphans) console.log(`   ❌  orphan ${o.kind} "${o.slug}": ${o.reason}`)
for (const d of deadLinks) console.log(`   ❌  graph node ${d.node} links to ${d.href}: ${d.reason}`)
for (const a of staleAllowlist) console.log(`   ⚠️  ${a.kind} "${a.slug}" is on graph-orphans-allowlist.json but is no longer an orphan: delete the entry`)

if (errors > 0) {
  console.log(`\n❌  ${errors} finding(s). An orphan needs content (through the Content Write Gate) or its removal; file it as an issue.\n`)
  process.exit(1)
}
console.log('✅  Every taxonomy page is reachable from content and every graph link resolves to a route.\n')
