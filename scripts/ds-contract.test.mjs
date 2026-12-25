import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstSentence, judgeContract, readProps, renderAllProps, renderCalls, summarise } from './ds-contract.js';

const good = `# X contract
## Meaning
Chip is the small label that names a thing.
## Use for
- a thing
## Not for
- an action: use Button.
## Variants
x
## States
x
## Forbidden combinations
| Combination | Enforced by |
|---|---|
| Badge with href | \`tsc: Chip.typetest.tsx\` |
| dotStyle without color | unenforced: no effect |
`;

test('a complete contract passes', () => {
  assert.deepEqual(judgeContract('Chip', good), []);
});

test('a missing section is reported', () => {
  assert.ok(judgeContract('Chip', good.replace('## Not for', '## Other')).some((p) => p.includes('Not for')));
});

test('Meaning must start with the component name', () => {
  assert.ok(judgeContract('Chip', good.replace('Chip is the', 'It is the')).some((p) => p.includes('Meaning')));
});

test('a forbidden row with no enforcement is reported', () => {
  assert.ok(judgeContract('Chip', good.replace('unenforced: no effect', 'later')).some((p) => p.includes('dotStyle')));
});

test('a tsc row must cite a file that exists', () => {
  assert.ok(judgeContract('Chip', good.replace('Chip.typetest.tsx', 'Nope.tsx')).some((p) => p.includes('does not exist')));
});

test('summarise reads the Meaning sentence and variant names from a table or from headings', () => {
  const table = '## Meaning\n\nX is the a.\n\n## Variants\n\n| Variant | Job |\n|---|---|\n| `primary` (default) | a |\n| `secondary` | b |\n\n## States\n';
  assert.deepEqual(summarise(table), { meaning: 'X is the a.', variants: 'primary, secondary' });
  const heads = '## Meaning\n\nX is the a.\n\n## Variants\n\n### Tag: `variant="tag"`\n\n| Job | El |\n|---|---|\n| Static | span |\n\n### Modifiers on both\n\n## States\n';
  assert.equal(summarise(heads).variants, 'Tag');
});

test('a component made of parts gets one props table and one count per part', () => {
  const props = renderAllProps('Citation');
  for (const part of ['CitationMarker', 'CitationNote', 'CitationZone']) assert.ok(props.includes(`### ${part}\n`), part);
  assert.match(renderCalls('Citation'), /^CitationMarker: \d+ render sites in \d+ files; CitationNote: /);
});

test('a one-part component keeps a plain props table and count', () => {
  assert.ok(renderAllProps('Swatch').startsWith('| Prop |'));
  assert.match(renderCalls('Swatch'), /^\d+ render sites in \d+ files, counted by `pnpm ds:usage Swatch`\.$/);
});

test('an app component is read from its own folder', () => {
  assert.deepEqual(readProps('Link').map((r) => r.prop), ['label', 'url', 'openInNewTab', 'className']);
});

test('Link counts only files that import this Link', () => {
  const [, sites] = /^(\d+) render sites/.exec(renderCalls('Link'));
  assert.ok(Number(sites) > 0 && Number(sites) < 10, `${sites} sites: React Router's Link is being counted`);
});

test('a note is cut at the first sentence, not at "e.g."', () => {
  assert.equal(firstSentence('The number, e.g. 1. More.'), 'The number, e.g. 1.');
  assert.equal(firstSentence('One. Two.'), 'One.');
});

test('summarise reads the first Variants table only', () => {
  const text = '## Variants\n\n| Variant | Look |\n|---|---|\n| `wide` | x |\n\n| Modifier | Effect |\n|---|---|\n| `zebra` | y |\n';
  assert.equal(summarise(text).variants, 'wide');
});
