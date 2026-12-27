/**
 * graph-rules.js — the judging half of validate-graph-links.js and
 * validate-graph-agreement.js (ST-321 S5, S6).
 *
 * Pure: takes the site graph (stats.json siteGraph) and fetched Sanity data, returns
 * findings. No client, no env, no process.exit, no console output. The validators fetch and
 * print; the liveness probe (scripts/validate-liveness-probes.js) feeds the same functions a
 * deliberately broken fixture. Route facts come from src/lib/routes.js, not a copy.
 */
import { validateNavItem } from '../../src/lib/routes.js'

/** Taxonomy types whose detail pages a reader reaches only through content chips. */
export const TAXONOMY_TYPES = ['category', 'tag', 'project', 'person', 'tool', 'client']

/**
 * S5. Two ways a click path dies:
 *  - orphan: a published taxonomy page that no published content references, or a glossary term
 *    with no slug (the /glossary archive lists terms, so a slugged term is reachable from nav);
 *  - dead link: a graph node whose href resolves to no route in routes.js.
 *
 * data.taxonomy:  [{ _id, _type, slug, referencedBy: [_id] }]  (referencedBy = published content)
 * data.glossary:  [{ _id, slug }]
 * allowlist:      [{ kind, slug }] known orphans (graph-orphans-allowlist.json, #384)
 */
export function judgeLinks({ graph, taxonomy = [], glossary = [], allowlist = [] }) {
  const orphans = []
  const allowed = new Set(allowlist.map((a) => `${a.kind}:${a.slug}`))
  const seen = new Set()
  for (const doc of taxonomy) {
    if ((doc.referencedBy ?? []).length === 0) {
      const key = `${doc._type}:${doc.slug}`
      seen.add(key)
      if (!allowed.has(key)) {
        orphans.push({ kind: doc._type, slug: doc.slug, reason: 'no published content references it, so no chip leads to its page' })
      }
    }
  }
  // An allowlist entry that is no longer an orphan, or whose page is gone, is a warning (#552):
  // it follows a Sanity edit, so as an error it failed every open PR, none of them at fault.
  const staleAllowlist = [...allowed].filter((k) => !seen.has(k)).map((k) => {
    const [kind, slug] = k.split(':')
    return { kind, slug }
  })
  for (const term of glossary) {
    if (!term.slug) orphans.push({ kind: 'glossaryTerm', slug: term._id, reason: 'no slug, so it has no page and no entry on /glossary' })
  }

  const deadLinks = []
  for (const node of graph?.nodes ?? []) {
    const { valid, reason } = validateNavItem(node.href)
    if (!valid) deadLinks.push({ node: node.id, href: node.href, reason })
  }

  return { orphans, deadLinks, staleAllowlist, errors: orphans.length + deadLinks.length }
}

const itemId = (item) => `item:${item._type}:${item.slug}`

/**
 * S6. Every siteGraph edge between an item and a hub has a matching reference in content, and
 * every content reference to a project, category or tag has an edge.
 *
 * stats.json is a build-time snapshot, so content published after it was generated is not
 * judged: an item whose _updatedAt is later than graph.generatedAt is skipped and counted.
 * An item present on one side only is a warning, not an error: a snapshot-lag signature.
 *
 * data.items: [{ _id, _type, slug, _updatedAt, projects: [slug], categories: [slug], tags: [slug] }]
 */
export function judgeAgreement({ graph, items }) {
  const generatedAt = graph?.generatedAt ? Date.parse(graph.generatedAt) : Infinity
  const judged = []
  const newerThanSnapshot = []
  for (const item of items) {
    if (Date.parse(item._updatedAt) > generatedAt) newerThanSnapshot.push(itemId(item))
    else judged.push(item)
  }

  const expected = new Set()
  for (const item of judged) {
    const id = itemId(item)
    for (const s of item.projects ?? []) expected.add(`${id}|project:${s}|membership`)
    for (const s of item.categories ?? []) expected.add(`${id}|category:${s}|membership`)
    for (const s of item.tags ?? []) expected.add(`${id}|tag:${s}|tag-membership`)
  }

  const graphItems = new Set((graph?.nodes ?? []).filter((n) => n.type === 'item').map((n) => n.id))
  const judgedIds = new Set(judged.map(itemId))
  const present = new Set([...judgedIds].filter((id) => graphItems.has(id)))

  const actual = new Set(
    (graph?.edges ?? [])
      .filter((e) => (e.kind === 'membership' || e.kind === 'tag-membership') && present.has(e.source))
      .map((e) => `${e.source}|${e.target}|${e.kind}`)
  )

  const missingEdges = [...expected].filter((k) => present.has(k.split('|')[0]) && !actual.has(k))
  const extraEdges = [...actual].filter((k) => !expected.has(k))
  const missingFromGraph = [...judgedIds].filter((id) => !graphItems.has(id))
  const missingFromContent = [...graphItems].filter(
    (id) => !judgedIds.has(id) && !newerThanSnapshot.includes(id)
  )

  return {
    missingEdges,
    extraEdges,
    // Published before the snapshot but absent from it: the snapshot should have had it.
    missingFromGraph,
    // In the snapshot but not in published content: unpublished or deleted since.
    warnings: missingFromContent,
    newerThanSnapshot,
    errors: missingEdges.length + extraEdges.length + missingFromGraph.length,
  }
}
