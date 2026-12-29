import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getOntology, type OntologyMatch, type TermReader } from '../tools/ontology.js'

const noTerms: TermReader = async () => []

async function matchesFor(name: string, readTerms: TermReader = noTerms): Promise<OntologyMatch[]> {
  const result = await getOntology(name, readTerms)
  assert.ok('found' in result && result.found, `expected "${name}" to be found`)
  return result.matches
}

test('a content type comes back with its references in both directions', async () => {
  const [match] = await matchesFor('article')
  assert.ok(match.kind === 'type')
  assert.equal(match.type.kind, 'document')
  assert.ok(match.references.some((e) => e.id === 'article.tags[]'))
  assert.ok(match.referencedBy.every((e) => e.to.includes('article')))
  assert.ok(match.referencedBy.length > 0)
})

test('a known edge returns its coverage tier and what the tier means', async () => {
  for (const name of ['article.tags[]', 'article.tags', 'Article.Tags']) {
    const [match] = await matchesFor(name)
    assert.ok(match.kind === 'reference')
    assert.equal(match.reference.tier, 'query-supported')
    assert.match(match.tierMeaning, /follows the reference/)
  }
})

test('a known-absent name is "not found", with no definition', async () => {
  const result = await getOntology('flux capacitor', noTerms)
  assert.ok('found' in result && !result.found)
  assert.match(result.note, /^not found/)
  assert.deepEqual(result.suggestions, [])
  assert.ok(!('matches' in result))
})

test('a part of a name is not a match, and is offered as a suggestion', async () => {
  const result = await getOntology('artic', noTerms)
  assert.ok('found' in result && !result.found)
  assert.ok(result.suggestions.includes('article'))
})

const glossary: TermReader = async () => [
  { term: 'Content management system', slug: 'content-management-system', abbreviation: 'CMS', definition: 'Software.' },
  { term: 'Design tokens', slug: 'design-tokens', abbreviation: null, definition: 'Named values.' },
]

test('a glossary term is found by name, slug or abbreviation, in any case', async () => {
  for (const name of ['content management system', 'content-management-system', 'cms', 'CMS']) {
    const matches = await matchesFor(name, glossary)
    assert.equal(matches.length, 1)
    const [match] = matches
    assert.ok(match.kind === 'term')
    assert.equal(match.term.definition, 'Software.')
    assert.equal(match.url, 'https://sugartown.io/glossary/content-management-system')
  }
})

test('a near miss on a term is "not found", and the term is suggested', async () => {
  const result = await getOntology('Design token', glossary)
  assert.ok('found' in result && !result.found)
  assert.deepEqual(result.suggestions, ['Design tokens'])
})

test('a name that is both a type and a term returns both', async () => {
  const matches = await matchesFor('page', async () => [{ term: 'Page', slug: 'page', abbreviation: null, definition: 'x' }])
  assert.deepEqual(matches.map((m) => m.kind), ['type', 'term'])
})

test('a glossary that cannot be read is reported, not called "not found"', async () => {
  const offline: TermReader = async () => { throw new Error('offline') }
  const missing = await getOntology('flux capacitor', offline)
  assert.ok('found' in missing && !missing.found)
  assert.match(missing.note, /could not be read.*offline/)
  const type = await getOntology('article', offline)
  assert.ok('found' in type && type.found)
  assert.match(type.note ?? '', /could not be read/)
})

test('"list" returns every type and reference name', async () => {
  const result = await getOntology('list', noTerms)
  assert.ok('types' in result)
  assert.ok(result.types.includes('article'))
  assert.ok(result.references.includes('article.tags[]'))
})
