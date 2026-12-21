import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judgeContract } from './ds-contract.js';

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
