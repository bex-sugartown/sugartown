#!/usr/bin/env node
// validate:story-structure (#434) — a story file for a component has `Default` as its first export,
// a Snapshot, and (for a Components entry) a Guidelines or Contract story, as
// .claude/rules/storybook.md §Story pages requires.
//
// It also checks every story file's Controls (`prop-control`, #515): no raw object editor, no box for a
// prop that changes nothing, no hidden row. scripts/story-controls.js reads the props and the argTypes.
//
// Reader: .husky/pre-commit and the `Validate story structure` step in .github/workflows/ci.yml.
// Kill criterion: retire it on 2027-03-21 if more than half the allowlist is still there, or if it
// blocks a legitimate commit twice in 90 days.
//
// Existing files that break a rule are listed in scripts/story-structure-allowlist.json with a
// reason. The allowlist only shrinks: an entry whose file now passes the rule fails the check
// until it is removed, so fixing a file and removing its entry happen in one commit.
//
// Judged, for the story rules: files whose meta title starts with Components/, Patterns/ or Regions/. Docs, Foundations
// and Pages entries are pages or guides, not components, and are not judged.
// `prop-control` covers every story file.
//
// Usage: pnpm validate:story-structure   (exit 1 on a new break, or a stale allowlist entry)
//        pnpm validate:story-structure -- --seed   (print the allowlist for today's files)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readControls } from './story-controls.js';

export const JUDGED = ['Components', 'Patterns', 'Regions'];
export const RULES = ['default-missing', 'default-not-first', 'no-snapshot', 'no-guidelines-or-contract', 'prop-control'];

function strip(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

/** Pure judge: the rules one story file's source breaks. [] when the file is not judged or passes. */
export function judge(src) {
  const text = strip(src);
  const start = text.search(/^(?:export default|(?:const|let)\s+meta\b)/m);
  if (start === -1) return [];
  const title = (text.slice(start).match(/\btitle\s*:\s*(['"`])([^'"`]+)\1/) || [])[2] || '';
  const category = title.split('/')[0];
  if (!JUDGED.includes(category)) return [];
  const exports = [...text.matchAll(/^export const (\w+)/gm)].map((m) => m[1]);
  if (!exports.length) return [];
  const broken = [];
  if (!exports.includes('Default')) broken.push('default-missing');
  else if (exports[0] !== 'Default') broken.push('default-not-first');
  if (!exports.some((e) => /^Snapshot/.test(e)) && !/\bsnapshotStory\(/.test(text)) broken.push('no-snapshot');
  if (category === 'Components' && !exports.some((e) => e === 'Guidelines' || e === 'Contract')) broken.push('no-guidelines-or-contract');
  return broken;
}

/** files is [{ file, src, controls? }], controls being the `prop-control` messages; allow is [{ file, rule, reason }]. Returns problems. */
export function check(files, allow) {
  const problems = [];
  const hits = new Set();
  for (const { file, src, controls = [] } of files) {
    for (const rule of judge(src)) {
      hits.add(`${file}::${rule}`);
      if (!allow.some((a) => a.file === file && a.rule === rule)) {
        problems.push(`${file}: ${rule}. Fix the story file (.claude/rules/storybook.md §Story pages), or add it to scripts/story-structure-allowlist.json with a reason.`);
      }
    }
    if (controls.length) hits.add(`${file}::prop-control`);
    if (!allow.some((a) => a.file === file && a.rule === 'prop-control')) problems.push(...controls.map((c) => `${file}: prop-control: ${c}`));
  }
  for (const a of allow) {
    if (!RULES.includes(a.rule)) problems.push(`allowlist: ${a.file} has unknown rule '${a.rule}'`);
    if (!a.reason || !a.reason.trim()) problems.push(`allowlist: ${a.file} ${a.rule} has no reason`);
    if (!hits.has(`${a.file}::${a.rule}`)) problems.push(`allowlist: ${a.file} ${a.rule} now passes; remove the entry`);
  }
  return problems;
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const names = execSync("git ls-files '*.stories.ts' '*.stories.tsx' '*.stories.js' '*.stories.jsx'", { cwd: root, encoding: 'utf8' })
    .split('\n').filter(Boolean).filter((f) => fs.existsSync(path.join(root, f)));
  const controls = readControls(names.map((f) => path.join(root, f)));
  const files = names.map((file) => ({ file, src: fs.readFileSync(path.join(root, file), 'utf8'), controls: controls.get(path.join(root, file)) }));
  if (process.argv.includes('--seed')) {
    const entries = files.flatMap(({ file, src, controls: c }) => [...judge(src), ...(c ? ['prop-control'] : [])].map((rule) => ({ file, rule, reason: 'predates the rule; clear when the file is next edited' })));
    console.log(JSON.stringify({ entries }, null, 2));
    process.exit(0);
  }
  const allow = JSON.parse(fs.readFileSync(path.join(root, 'scripts/story-structure-allowlist.json'), 'utf8')).entries;
  const problems = check(files, allow);
  if (problems.length) {
    console.error(`validate:story-structure failed (${problems.length}):\n` + problems.map((p) => `  ${p}`).join('\n'));
    process.exit(1);
  }
  console.log(`✓ validate:story-structure — ${files.length} story files, ${allow.length} allowlisted breaks, no new one`);
}
