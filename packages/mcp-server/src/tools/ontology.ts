import { z } from 'zod'
import { readRepoFile } from '../lib/file-reader.js'

const SPEC = ['docs', 'briefs', 'data', 'ontology.json']
const GLOSSARY_API = 'https://poalmzla.apicdn.sanity.io/v2025-02-19/data/query/production'

export const getOntologyInputSchema = {
  name: z.string().trim().min(1).describe(
    'A content type ("article"), a reference field ("article.tags"), or a glossary term ("Design tokens"). ' +
      'Pass "list" for every type and reference field name.'
  ),
}

interface Node {
  name: string
  title: string
  kind: 'document' | 'object'
  queried?: boolean
  usedBy?: string[]
}

interface Edge {
  id: string
  from: string
  field: string
  to: string[]
  tier: string
}

interface Spec {
  tiers: Record<string, string>
  nodes: Node[]
  edges: Edge[]
}

interface GlossaryTerm {
  term: string
  slug: string
  abbreviation: string | null
  definition: string
}

export type OntologyMatch =
  | { kind: 'type'; type: Node; references: Edge[]; referencedBy: Edge[]; source: string }
  | { kind: 'reference'; reference: Edge; tierMeaning: string; source: string }
  | { kind: 'term'; term: GlossaryTerm; url: string; source: string }

export type OntologyResult =
  | { found: true; matches: OntologyMatch[]; note?: string }
  | { found: false; name: string; note: string; suggestions: string[] }
  | { types: string[]; references: string[] }

/** Reads every published glossary term. Injectable so tests never call Sanity. */
export type TermReader = () => Promise<GlossaryTerm[]>

// Definitions live in Sanity, not in the spec: a copy would be wrong after every glossary edit.
// Public dataset, no credentials, published documents only.
const readTermsFromSanity: TermReader = async () => {
  const query =
    '*[_type == "glossaryTerm" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(term asc)' +
    '{term, "slug": slug.current, abbreviation, "definition": pt::text(definition)}'
  const response = await fetch(`${GLOSSARY_API}?${new URLSearchParams({ query })}`, { signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`Sanity answered ${response.status}`)
  return ((await response.json()) as { result?: GlossaryTerm[] }).result ?? []
}

// "article.tags", "article.tags[]" and "Article.Tags" all name the same reference.
const normalise = (s: string) => s.replace(/\[\]/g, '').toLowerCase()

export async function getOntology(name: string, readTerms: TermReader = readTermsFromSanity): Promise<OntologyResult> {
  const spec = JSON.parse(readRepoFile(...SPEC)) as Spec
  const source = SPEC.join('/')
  if (name === 'list') {
    return { types: spec.nodes.map((n) => n.name), references: spec.edges.map((e) => e.id) }
  }

  const wanted = normalise(name)
  const matches: OntologyMatch[] = []

  for (const type of spec.nodes.filter((n) => normalise(n.name) === wanted)) {
    matches.push({
      kind: 'type',
      type,
      references: spec.edges.filter((e) => e.from === type.name),
      referencedBy: spec.edges.filter((e) => e.to.includes(type.name)),
      source,
    })
  }
  for (const reference of spec.edges.filter((e) => normalise(e.id) === wanted)) {
    matches.push({ kind: 'reference', reference, tierMeaning: spec.tiers[reference.tier] ?? '', source })
  }

  // A failed read is reported, never passed off as "no such term".
  let terms: GlossaryTerm[] = []
  let termFailure: string | undefined
  try {
    terms = await readTerms()
    for (const term of terms.filter((t) => [t.term, t.slug, t.abbreviation].some((v) => v && normalise(v) === wanted))) {
      matches.push({ kind: 'term', term, url: `https://sugartown.io/glossary/${term.slug}`, source: 'Sanity, published glossaryTerm' })
    }
  } catch (e) {
    termFailure = `The glossary could not be read, so "${name}" may still be a glossary term: ${e instanceof Error ? e.message : String(e)}`
  }

  if (matches.length > 0) return { found: true, matches, ...(termFailure ? { note: termFailure } : {}) }
  return {
    found: false,
    name,
    note: termFailure ?? `not found: "${name}" is not a content type, a reference field or a published glossary term.`,
    suggestions: [...spec.nodes.map((n) => n.name), ...spec.edges.map((e) => e.id), ...terms.map((t) => t.term)]
      .filter((id) => normalise(id).includes(wanted))
      .slice(0, 10),
  }
}
