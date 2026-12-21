import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findUsages, importsFromSanityUi } from './ds-usage.js';

test('single-line props', () => {
  const [s] = findUsages('<Chip variant="tag" size="md" />', 'Chip');
  assert.deepEqual(s.props, ['variant', 'size']);
});

test('multi-line props with expression values (the 2026-12-19 miss)', () => {
  const src = `x\n<Chip\n  variant="badge"\n  color={project.color}\n  onClick={() => { go('a>b') }}\n  featured\n>\n  hi\n</Chip>`;
  const [s] = findUsages(src, 'Chip');
  assert.equal(s.line, 2);
  assert.deepEqual(s.props, ['variant', 'color', 'onClick', 'featured']);
});

test('does not match a longer component name', () => {
  assert.equal(findUsages('<ChipGroup a="1" />', 'Chip').length, 0);
});

test('records spread props', () => {
  const [s] = findUsages('<Chip {...rest} label="x" />', 'Chip');
  assert.ok(s.props.includes('...spread'));
  assert.ok(s.props.includes('label'));
});

test('a brace inside a string does not end the expression early', () => {
  const [s] = findUsages(`<Chip onClick={() => go('}')} variant="tag" label={\`a}\`} />`, 'Chip');
  assert.deepEqual(s.props, ['onClick', 'variant', 'label']);
});

test('ignores a site inside a comment', () => {
  const src = '<Chip a="1">{/* <Chip z="1" /> */}</Chip>\n// <Chip y="1" />\n';
  assert.equal(findUsages(src, 'Chip').length, 1);
});

test('a name with regex metacharacters is matched literally', () => {
  assert.deepEqual(findUsages('<Chip a="1" />', 'Ch.p'), []);
  assert.equal(findUsages('<Chip a="1" />', 'Chip').length, 1);
});

test('a file that imports the name from @sanity/ui is not ours', () => {
  assert.equal(importsFromSanityUi("import { Box, Button, Card } from '@sanity/ui'", 'Button'), true);
  assert.equal(importsFromSanityUi("import { Button } from '@sugartown/design-system'", 'Button'), false);
  assert.equal(importsFromSanityUi("import { Buttons } from '@sanity/ui'", 'Button'), false);
});
