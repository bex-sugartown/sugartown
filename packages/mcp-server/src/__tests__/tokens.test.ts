import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getTokens, parseThemes, toCssValue } from '../tools/tokens.js'

test('G4: values come from tokens.json, so a source-only change shows up', () => {
  const source = { 'st-color-accent': { $value: '{st-color-lime}', $type: 'other' } }
  const result = getTokens({ name: 'st-color-accent' }, source)
  assert.equal(result.tokens[0].value, 'var(--st-color-lime)')
  assert.equal(result.tokens[0].source, 'tokens/source/tokens.json')
})

test('G4: a token in the source but not in the generated CSS is reported as build drift', () => {
  const source = { 'st-not-built-yet': { $value: '1px', $type: 'other' } }
  const result = getTokens({}, source)
  assert.ok(result.buildDrift?.missingFromCss.includes('st-not-built-yet'))
})

test('G4: theme overrides are returned beside the dark-first default', () => {
  const themed = getTokens({}).tokens.filter((t) => t.themes)
  assert.ok(themed.length > 0, 'some token has a theme override')
  for (const t of themed) {
    for (const v of Object.values(t.themes!)) assert.notEqual(v, t.value, `${t.name} override differs from default`)
  }
  assert.ok(themed.some((t) => t.themes!['light-pink-moon']), 'the light theme is read')
})

test('parseThemes reads each data-theme block, ignoring comments and joining multi-line values', () => {
  const css = '/* x */ [data-theme~="light-a"] {\n  --st-a: 1px; /* c */\n  --st-b:\n    0 1px red,\n    0 2px blue;\n}\n[data-theme="dark-b"] { --st-a: 2px; }'
  const themes = parseThemes(css)
  assert.equal(themes.get('light-a')?.get('st-b'), '0 1px red, 0 2px blue')
  assert.equal(themes.get('dark-b')?.get('st-a'), '2px')
})

test('toCssValue turns {alias} into var()', () => {
  assert.equal(toCssValue('color-mix(in srgb, {st-pink} 10%, {st-white})'), 'color-mix(in srgb, var(--st-pink) 10%, var(--st-white))')
})

test('G4: the live source and both generated copies agree', () => {
  const result = getTokens({})
  assert.equal(result.tokens.length > 600, true)
  assert.equal(result.mirrorDrift, undefined)
  assert.equal(result.buildDrift, undefined)
})
