import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getSchema, listTypes, type SchemaField } from '../tools/schema.js'

const CONSTANT_NAME = /^[A-Z][A-Z0-9]*_[A-Z0-9_]+$/

function flatten(fields: SchemaField[]): SchemaField[] {
  return fields.flatMap((f) => [f, ...flatten(f.fields ?? [])])
}

test('G3: article resolves imported constants and spread fields', () => {
  const fields = getSchema('article').fields
  assert.equal(fields.find((f) => f.name === 'title')?.title, 'Title (search and browser tab)')
  const tldr = fields.find((f) => f.name === 'tldr')
  assert.equal(tldr?.type, 'array')
  assert.equal(tldr?.fieldset, 'tldr', 'own property wins over the spread')
})

test('G3: object and section types are found by name', () => {
  assert.equal(getSchema('textSection').kind, 'section')
  assert.equal(getSchema('linkItem').kind, 'object')
  assert.ok(getSchema('textSection').fields.find((f) => f.name === 'content')?.arrayOf?.includes('block'))
})

test('#77: a bio lists the same member types as other rich text', () => {
  const of = (type: string, field: string) => getSchema(type).fields.find((f) => f.name === field)?.arrayOf
  assert.deepEqual(of('person', 'bio'), of('textSection', 'content'))
})

test('G3: no type in the repo returns an unparsed field or a constant name as a title', () => {
  for (const t of listTypes()) {
    for (const f of flatten(getSchema(t.name).fields)) {
      assert.ok(!f.unparsed, `${t.name}.${f.name} unparsed: ${f.unparsedSource}`)
      assert.ok(!CONSTANT_NAME.test(f.title ?? ''), `${t.name}.${f.name} title is a constant name: ${f.title}`)
    }
  }
})

test('G3: an unknown type lists the valid ones', () => {
  assert.throws(() => getSchema('notAType'), /Valid types: .*article/)
})
