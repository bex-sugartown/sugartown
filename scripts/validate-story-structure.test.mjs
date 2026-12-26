import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judge, check } from './validate-story-structure.js';
import { judgeControls, readControls } from './story-controls.js';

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

test('prop-control: each kind of prop that needs an entry is named, and the right entry passes', () => {
  const props = [
    { name: 'label', kind: 'plain' }, { name: 'items', kind: 'object' }, { name: 'onClose', kind: 'function' },
    { name: 'className', kind: 'plain' }, { name: 'aria-label', kind: 'plain' }, { name: 'data', kind: 'untyped' },
  ];
  assert.equal(judgeControls(props, new Map()).length, 5);
  assert.equal(judgeControls(props, new Map([['items', 'raw'], ['className', 'hidden']])).length, 5);
  const fixed = new Map([['items', 'set'], ['onClose', 'none'], ['className', 'none'], ['aria-label', 'none'], ['data', 'none']]);
  assert.deepEqual(judgeControls(props, fixed), []);
});

test('prop-control: `name` and `role` pass with a control of their own, `id` does not', () => {
  assert.deepEqual(judgeControls([{ name: 'name', kind: 'plain' }, { name: 'role', kind: 'plain' }], new Map([['name', 'set'], ['role', 'set']])), []);
  assert.equal(judgeControls([{ name: 'id', kind: 'plain' }], new Map([['id', 'set']])).length, 1);
});

test('prop-control: props and argTypes are read from the file, typed or not', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'story-controls-'));
  const write = (name, src) => { const f = path.join(dir, name); fs.writeFileSync(f, src); return f; };
  const typed = write('typed.stories.tsx', `function Box(p: { items: string[]; size: 'sm' | 'md'; className?: string }) { return p; }
const meta = { component: Box, argTypes: { className: { table: { disable: true } } } };
export default meta;`);
  const untyped = write('untyped.stories.jsx', `function Box({ items, size = 'sm' }) { return items; }
const meta = { component: Box, argTypes: { items: { control: 'object' } } };
export default meta;`);
  const good = write('good.stories.tsx', `const examples = (a: object, b: string) => ({ a, b });
function Box(p: { items: string[] }) { return p; }
const meta = { component: Box, argTypes: { items: examples({}, 'The items.') } };
export default meta;`);
  const found = readControls([typed, untyped, good]);
  assert.match(found.get(typed).join(), /`items` would get a raw editor.*`className` is hidden/s);
  assert.match(found.get(untyped).join(), /`items` would get a raw editor/);
  assert.equal(found.has(good), false);
  fs.rmSync(dir, { recursive: true });
});

test('prop-control: a meta of any name, a story of its own argTypes, and an unreadable default export are all judged', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'story-controls-'));
  const write = (name, src) => { const f = path.join(dir, name); fs.writeFileSync(f, src); return f; };
  const box = 'function Box(p: { items: string[] }) { return p; }\n';
  const renamed = write('renamed.stories.tsx', `${box}const config = { component: Box }; export default config;`);
  const story = write('story.stories.tsx', `${box}const meta = { component: Box, argTypes: { items: { control: false } } }; export default meta;
export const Wide = { argTypes: { items: { control: 'object' } } };`);
  const unreadable = write('unreadable.stories.tsx', `${box}const make = () => ({ component: Box }); export default make();`);
  const found = readControls([renamed, story, unreadable]);
  assert.match(found.get(renamed).join(), /`items` would get a raw editor/);
  assert.match(found.get(story).join(), /story Wide: `items` has a raw object editor/);
  assert.match(found.get(unreadable).join(), /default export is not an object/);
  fs.rmSync(dir, { recursive: true });
});

test('prop-control: a finding fails the check unless the file is allowlisted', () => {
  const files = [{ file: 'a.stories.tsx', src: ok, controls: ['`items` would get a raw editor'] }];
  assert.equal(check(files, []).length, 1);
  assert.deepEqual(check(files, [{ file: 'a.stories.tsx', rule: 'prop-control', reason: 'why' }]), []);
});
