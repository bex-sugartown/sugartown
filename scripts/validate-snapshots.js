#!/usr/bin/env node
// validate:snapshots (#353) — each Storybook story file turns on exactly one Chromatic snapshot.
//
// preview.ts sets chromatic.disableSnapshot: true for every story, so a story is snapshotted
// only where a file writes `disableSnapshot: false` or builds one with snapshotStory(). This check reads the story sources and fails when:
//   1. a file turns snapshots on at meta level (every story in the file would be captured);
//   2. a file turns on more stories than apps/storybook/snapshot-allowlist.json allows (default 1);
//   3. a file with stories turns on none and the allowlist does not name it as having no visual output.
//   4. a story under apps/storybook/.storybook/stories/ is snapshotted at all: chromatic.sh skips
//      that docs-only folder and leaves it untraced, so a snapshot there would never be compared;
//   5. the total passes maxTotal in the allowlist (#155). Cut stories to clear it. The number is
//      not raised to fit a breach (CLAUDE.md §Building a mechanism, rule 2).
//   6. a story file sets chromatic modes, or more than one viewport: each costs a snapshot of its
//      own, which the total above would not see;
//   7. a file outside that docs-only folder imports from it: chromatic.sh ignores changes there, so
//      a change to the imported file would never be checked.
// The default itself is checked too: preview.ts must still set disableSnapshot: true.
//
// Usage: pnpm validate:snapshots   (exit 1 on any failure)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const allowPath = path.join(root, 'apps/storybook/snapshot-allowlist.json');
const previewPath = path.join(root, 'apps/storybook/.storybook/preview.ts');
const allow = JSON.parse(fs.readFileSync(allowPath, 'utf8'));
const extra = allow.extra || {};
const none = allow.none || {};
const maxTotal = allow.maxTotal;
const DOCS_STORIES = 'apps/storybook/.storybook/stories/';

// A story opts in by writing disableSnapshot: false, or by being built with snapshotStory()
// from @sugartown/storybook-docs, which sets it.
const OPT_IN = /disableSnapshot\s*:\s*false|\bsnapshotStory\(/g;
const failures = [];

if (!/chromatic\s*:\s*\{\s*disableSnapshot\s*:\s*true\s*\}/.test(fs.readFileSync(previewPath, 'utf8'))) {
  failures.push('apps/storybook/.storybook/preview.ts no longer sets chromatic: { disableSnapshot: true }');
}

const files = execSync("git ls-files '*.stories.ts' '*.stories.tsx' '*.stories.js' '*.stories.jsx'", { cwd: root, encoding: 'utf8' })
  .split('\n').filter(Boolean);

let optIns = 0;
for (const file of files) {
  // Comments are blanked first, so a comment that quotes an opt-in token does not count as one.
  const src = fs.readFileSync(path.join(root, file), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, ''); // whole-line comments only: a // inside a string stays
  const storyExports = [...src.matchAll(/^export const (\w+)/gm)].filter((m) => !/^(meta|default)$/.test(m[1]));
  if (!storyExports.length) continue;
  const firstStory = storyExports[0].index;
  const hits = [...src.matchAll(OPT_IN)].map((m) => m.index);
  optIns += hits.length;

  if (/\bmodes\s*:/.test(src)) {
    failures.push(`${file}: sets chromatic modes, and each mode costs its own snapshot. Show the cases together in the Snapshot (Chromatic) story`);
  }
  for (const [, list] of src.matchAll(/\bviewports\s*:\s*(\[[^\]]*\]|[^\s,}]+)/g)) {
    const entries = list.startsWith('[') ? list.slice(1, -1).split(',').filter((e) => e.trim() && !e.includes('...')).length : 0;
    if (entries !== 1 || list.includes('...')) {
      failures.push(`${file}: chromatic viewports must be a literal list of one width, because each width costs its own snapshot`);
    }
  }

  if (hits.some((i) => i < firstStory)) {
    failures.push(`${file}: disableSnapshot: false before the first story turns on every story in the file; set it on one story instead`);
    continue;
  }
  if (hits.length && file.startsWith(DOCS_STORIES)) {
    failures.push(`${file}: snapshotted, but chromatic.sh never builds for a change in ${DOCS_STORIES}. Move the story beside its component`);
    continue;
  }
  const limit = extra[file] ? extra[file].count : 1;
  if (hits.length > limit) {
    failures.push(`${file}: ${hits.length} snapshotted stories, allowed ${limit}. Fold the extra cases into the Snapshot (Chromatic) story, or list the file in snapshot-allowlist.json "extra" with a reason`);
  }
  if (hits.length === 0 && !none[file]) {
    failures.push(`${file}: no snapshotted story. Add a Snapshot (Chromatic) story with chromatic: { disableSnapshot: false }, or list the file in snapshot-allowlist.json "none" if it renders no component`);
  }
}

for (const f of [...Object.keys(extra), ...Object.keys(none)]) {
  if (!files.includes(f)) failures.push(`snapshot-allowlist.json names ${f}, which is not a tracked story file; remove it`);
}

const scripts = execSync("git ls-files '*.js' '*.jsx' '*.ts' '*.tsx' '*.mjs' '*.mdx'", { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
  .split('\n').filter((f) => f && !f.startsWith(DOCS_STORIES) && fs.existsSync(path.join(root, f)));
for (const file of scripts) {
  const src = fs.readFileSync(path.join(root, file), 'utf8');
  for (const [, spec] of src.matchAll(/(?:\bfrom|\bimport|\brequire)\s*\(?\s*['"](\.[^'"]*)['"]/g)) {
    if (path.posix.join(path.posix.dirname(file), spec).startsWith(DOCS_STORIES)) {
      failures.push(`${file}: imports ${spec} from ${DOCS_STORIES}, where chromatic.sh ignores changes. Move the shared file out of that folder`);
    }
  }
}

if (!Number.isInteger(maxTotal)) {
  failures.push('snapshot-allowlist.json has no whole-number "maxTotal"');
} else if (optIns > maxTotal) {
  failures.push(`${optIns} snapshotted stories, allowed ${maxTotal} in total. Each one costs a snapshot on every full Chromatic build. Remove some; do not raise maxTotal`);
}

if (failures.length) {
  console.error(`validate:snapshots — ${failures.length} problem(s):`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`✓ validate:snapshots — ${files.length} story files, ${optIns} of ${maxTotal} snapshotted stories, default off in preview.ts`);
