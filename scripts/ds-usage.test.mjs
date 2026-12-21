import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findUsages } from './ds-usage.js';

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
