import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge, check } from './validate-story-structure.js';

const ok = `const meta = { title: 'Components/Chip' };
export default meta;
export const Default = {};
export const Tag = {};
export const Snapshot = {};
export const Guidelines = {};`;

test('a complete component story file passes', () => {
  assert.deepEqual(judge(ok), []);
});

test('a missing Default, a Default that is not first, and a missing Snapshot are each named', () => {
  assert.deepEqual(judge(ok.replace('Default', 'Other')), ['default-missing']);
  assert.deepEqual(judge(ok.replace('export const Default = {};\nexport const Tag = {};', 'export const Tag = {};\nexport const Default = {};')), ['default-not-first']);
  assert.deepEqual(judge(ok.replace('Snapshot', 'Row')), ['no-snapshot']);
});

test('snapshotStory() counts as a Snapshot, Contract counts as Guidelines', () => {
  const src = ok.replace('export const Snapshot = {};', 'export const Snap = snapshotStory(meta, {});').replace('Guidelines', 'Contract');
  assert.deepEqual(judge(src), []);
});

test('Docs, Foundations and Pages titles are not judged; Patterns need no Guidelines', () => {
  assert.deepEqual(judge(ok.replace('Components/', 'Docs/').replace('Default', 'X')), []);
  assert.deepEqual(judge(ok.replace('Components/', 'Patterns/').replace('export const Guidelines = {};', '')), []);
});

test('an export in a comment does not count', () => {
  assert.deepEqual(judge(ok.replace('export const Default = {};', '// export const Default = {};')), ['default-missing']);
});

test('allowlist: a listed break passes, a new one fails, a stale entry fails, a missing reason fails', () => {
  const files = [{ file: 'a.stories.tsx', src: ok.replace('Default', 'Other') }];
  const entry = { file: 'a.stories.tsx', rule: 'default-missing', reason: 'predates #434' };
  assert.deepEqual(check(files, [entry]), []);
  assert.equal(check(files, []).length, 1);
  assert.equal(check([{ file: 'a.stories.tsx', src: ok }], [entry]).length, 1);
  assert.equal(check(files, [{ ...entry, reason: '' }]).length, 1);
});
