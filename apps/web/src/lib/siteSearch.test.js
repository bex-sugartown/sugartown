import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildSearch } from './siteSearch.js'
import { SEARCH_TYPES } from './contentTypes.js'
import { getCanonicalPath, RESERVED_ROOT_SEGMENTS, validateNavItem } from './routes.js'

const doc = (_type, title, extra = {}) => ({
  _id: `${_type}-${title}`, _type, title, slug: title.toLowerCase().replace(/\W+/g, '-'),
  noIndex: false, itemCount: 5, termCount: 0, partCount: 2, ...extra,
})
const rowsOf = (result) => result.groups.flatMap((g) => g.rows)

test('every searchable type is found by its exact name, at its canonical address', () => {
  assert.equal(SEARCH_TYPES.length, 12)
  const docs = SEARCH_TYPES.map((type) => doc(type, `Zebra ${type}`))
  const search = buildSearch(docs)
  for (const d of docs) {
    const top = search(d.title).groups[0]
    assert.equal(top.type, d._type)
    assert.equal(top.rows[0].href, getCanonicalPath({ docType: d._type, slug: d.slug }))
  }
})

test('pages the site marks noindex are left out', () => {
  const search = buildSearch([
    doc('article', 'Zebra hidden', { noIndex: true }), doc('tag', 'Zebra thin tag', { itemCount: 2 }),
    doc('tool', 'Zebra thin tool', { itemCount: 0 }), doc('category', 'Zebra thin category', { itemCount: 1, termCount: 1 }),
    doc('series', 'Zebra empty series', { partCount: 0 }), doc('category', 'Zebra category', { itemCount: 1, termCount: 2 }),
  ])
  assert.deepEqual(rowsOf(search('zebra')).map((r) => r.title), ['Zebra category'])
})

test('a row shows the project, then the category, then the type', () => {
  const search = buildSearch([doc('node', 'Zebra one', { label: 'Mini-repo' }), doc('node', 'Zebra two')])
  assert.deepEqual(rowsOf(search('zebra')).map((r) => r.tag).sort(), ['Mini-repo', 'Node'])
})

test('misspellings, word starts, accents and summary words match; nonsense does not', () => {
  const search = buildSearch([doc('glossaryTerm', 'Monorepo', { summary: 'One café of packages' })])
  for (const q of ['monorpo', 'mono', 'cafe', 'what is a monorepo']) assert.equal(search(q).total, 1, q)
  assert.deepEqual(search('zzzzqq'), { total: 0, groups: [] })
})

test('small words are ignored, unless the query has no others', () => {
  const search = buildSearch([doc('page', 'About'), doc('node', 'Zebra', { summary: 'A note about it' }), doc('node', 'What it costs')])
  assert.equal(search('about').groups[0].type, 'page')
  for (const q of ['what is the zebra about?', "what's a zebra", 'what’s a zebra?']) {
    assert.deepEqual(rowsOf(search(q)).map((r) => r.title), ['Zebra'], q)
  }
})

test('a long summary is cut on a word, an empty one is left out', () => {
  const search = buildSearch([doc('node', 'Zebra long', { summary: 'word '.repeat(80) }), doc('node', 'Zebra none', { summary: null })])
  const rows = rowsOf(search('zebra'))
  const long = rows.find((r) => r.title === 'Zebra long').summary
  assert.ok(long.length <= 191 && long.endsWith('word…'))
  assert.equal(rows.find((r) => r.title === 'Zebra none').summary, undefined)
})

test('/search is a route no page document may take', () => {
  assert.ok(RESERVED_ROOT_SEGMENTS.includes('search'))
  assert.equal(validateNavItem('/search').valid, true)
})
