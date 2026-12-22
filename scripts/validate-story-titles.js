#!/usr/bin/env node
// validate:story-titles (#420) — every Storybook story file's meta title starts with one of the
// six sidebar categories in .claude/rules/storybook.md §Sidebar categories.
//
// Reader: .husky/pre-commit and the `Validate story titles` step in .github/workflows/ci.yml.
// Kill criterion: retire it on 2027-03-19 if it has not failed a commit by then, or if it blocks
// a legitimate commit twice in 90 days.
//
// The meta title is the first `title: '...'` string after `export default` or `const meta`
// (fixture titles earlier in a file, and example text in doc pages, do not count).
//
// Usage: pnpm validate:story-titles   (exit 1 on any failure)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const CATEGORIES = ['Foundations', 'Components', 'Patterns', 'Regions', 'Pages', 'Docs'];

/** Pure judge: the problem with one story file's source, or null. */
export function judge(src) {
  const text = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const start = text.search(/^(?:export default|(?:const|let)\s+meta\b)/m);
  if (start === -1) return null; // not a story file with a meta: nothing to judge
  const m = text.slice(start).match(/\btitle\s*:\s*(['"`])([^'"`]+)\1/);
  if (!m) return 'meta has no string title';
  const title = m[2];
  const category = title.split('/')[0];
  return CATEGORIES.includes(category) && title.includes('/')
    ? null
    : `title '${title}' does not start with one of ${CATEGORIES.map((c) => c + '/').join(' ')}`;
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = execSync("git ls-files '*.stories.ts' '*.stories.tsx' '*.stories.js' '*.stories.jsx'", { cwd: root, encoding: 'utf8' })
    .split('\n').filter(Boolean).filter((f) => fs.existsSync(path.join(root, f)));
  const failures = [];
  for (const file of files) {
    const problem = judge(fs.readFileSync(path.join(root, file), 'utf8'));
    if (problem) failures.push(`${file}: ${problem}`);
  }
  if (failures.length) {
    console.error(`validate:story-titles failed (${failures.length} of ${files.length} story files):\n` + failures.map((f) => `  ${f}`).join('\n'));
    console.error('\nPlace a story by its job: .claude/rules/storybook.md §Sidebar categories.');
    process.exit(1);
  }
  console.log(`✓ validate:story-titles — ${files.length} story files, all under the six categories`);
}
