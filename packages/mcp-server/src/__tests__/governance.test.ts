import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Project } from 'ts-morph'
import { allRuleSections, deprecatedFields, deprecatedFieldsIn, findRule, getRule, parseSections, slugify, validateField } from '../tools/governance.js'

test('G2: rule text is read from the file, so an edit shows up with no server change', () => {
  const v1 = parseSections('## Some Rule\n\nOld text.\n\n## Next\n\nx', 'fixture.md')
  const v2 = parseSections('## Some Rule\n\nNew text.\n\n## Next\n\nx', 'fixture.md')
  assert.equal(findRule('some-rule', v1).instruction, 'Old text.')
  assert.equal(findRule('some-rule', v2).instruction, 'New text.')
})

test('G2: a section runs to the next heading of the same or higher level, and skips fenced headings', () => {
  const md = '## A\n\none\n\n### A child\n\ntwo\n\n```\n## not a heading\n```\n\n## B\n\nthree'
  const [a, child, b] = parseSections(md, 'f.md')
  assert.match(a.instruction, /one[\s\S]*two[\s\S]*not a heading/)
  assert.equal(child.heading, 'A child')
  assert.equal(b.instruction, 'three')
})

test('slugify drops parentheticals and apostrophes', () => {
  assert.equal(slugify('Atomic Reuse Gate (blocking)'), 'atomic-reuse-gate')
  assert.equal(slugify("Verify before citing — don't trust a prior claim"), 'verify-before-citing-dont-trust-a-prior-claim')
})

test('G2: the live rule files resolve the v1 names', () => {
  const sections = allRuleSections()
  for (const name of ['single-field-authority', 'atomic-reuse-gate', 'web-adapter-rule', 'four-slug-queries', 'orient-before-acting']) {
    const rule = findRule(name, sections)
    assert.ok(rule.instruction.length > 0, `${name} has text`)
  }
  assert.match(findRule('Atomic Reuse Gate', sections).source, /^CLAUDE\.md §/)
})

test('G2: an ambiguous name lists the candidates instead of guessing', () => {
  const sections = parseSections('## Gate one\n\na\n\n## Gate two\n\nb', 'f.md')
  assert.throws(() => findRule('gate', sections), /matches 2 rules/)
})

test('G2: "list" returns every rule name', () => {
  const result = getRule('list')
  assert.ok('rules' in result && result.rules.length > 20)
})

test('G2: validate_field reads deprecations from the schemas, scoped by type', () => {
  const known = [{ field: 'cardImage', schema: 'caseStudy', reason: 'Use hero.', file: 'x.ts' }]
  assert.equal(validateField('cardImage', 'caseStudy', known).valid, false)
  assert.equal(validateField('cardImage', 'article', known).valid, true)
  assert.equal(validateField('title', undefined, known).valid, true)
})

test('G2: live schemas mark article.cardImage deprecated', () => {
  const result = validateField('cardImage', 'article')
  assert.equal(result.valid, false)
  assert.match(result.reason ?? '', /SUG-50/)
})

test('G2: "file §heading" picks between same-named headings', () => {
  const sections = [
    ...parseSections('## Why\n\none', 'a.md'),
    ...parseSections('## Why\n\ntwo', 'b.md'),
  ]
  assert.throws(() => findRule('why', sections), /pass one of these exactly/)
  assert.equal(findRule('b.md §Why', sections).instruction, 'two')
  assert.equal(findRule('a.md:Why', sections).instruction, 'one')
})

test('G2: deprecations are keyed by type name, and deprecated types are not fields', () => {
  const all = deprecatedFields()
  assert.ok(all.every((d) => !['footer', 'header', 'hero', 'contentBlock'].includes(d.field) || d.schema !== d.field))
  assert.ok(all.some((d) => d.schema === 'article'), 'the live schemas are read')
  // The type name differs from the file name here, so a file-name fallback would fail.
  const source = new Project({ useInMemoryFileSystem: true }).createSourceFile(
    'sampleFile.ts',
    `export default defineType({ name: 'sampleType', deprecated: { reason: 'whole type' }, fields: [
      defineField({ name: 'oldField', type: 'string', deprecated: { reason: 'Use newField.' } }),
      defineField({ name: 'newField', type: 'string' }),
    ] })`
  )
  assert.deepEqual(deprecatedFieldsIn(source, 'schemas/sampleFile.ts'), [
    { field: 'oldField', schema: 'sampleType', reason: 'Use newField.', file: 'schemas/sampleFile.ts' },
  ])
})
