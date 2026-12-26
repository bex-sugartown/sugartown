#!/usr/bin/env node
// validate:registry-stories (#421) — the Storybook column of the web-component rows in
// docs/conventions/component-registry.md agrees with the story files on disk.
//
// A row whose File cell is `web/components/<Name>.jsx` (or `.tsx`) must say "no story" when
// apps/web/src/components/<Name>.stories.* does not exist, and must not say it when it does.
// Struck-through (~~Name~~) and "retired" rows are skipped.
//
// Reader: .husky/pre-commit and the `Validate registry stories` step in .github/workflows/ci.yml.
// Kill criterion: retire it on 2027-03-19 if it has not failed a commit by then, or if it blocks
// a legitimate commit twice in 90 days.
//
// Usage: pnpm validate:registry-stories   (exit 1 on any disagreement)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REGISTRY = 'docs/conventions/component-registry.md';
const COMPONENTS = 'apps/web/src/components';

/** Pure judge: disagreements between registry rows and a set of story-file names. */
export function judge(markdown, storyNames) {
  const problems = [];
  for (const line of markdown.split('\n')) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').map((c) => c.trim());
    const file = cells[2]?.match(/^`web\/components\/([A-Za-z0-9]+)\.[jt]sx`$/);
    if (!file || cells[1].startsWith('~~') || /retired/i.test(cells[3] ?? '')) continue;
    const name = file[1];
    const says = /no story/i.test(cells[3] ?? '');
    const has = storyNames.has(name);
    if (says && has) problems.push(`${name}: registry says "no story" but ${COMPONENTS}/${name}.stories.* exists`);
    if (!says && !has) problems.push(`${name}: registry lists a story but ${COMPONENTS}/${name}.stories.* does not exist`);
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const storyNames = new Set(
    fs.readdirSync(path.join(root, COMPONENTS))
      .map((f) => f.match(/^([A-Za-z0-9]+)\.stories\.(?:jsx|tsx|js|ts)$/)?.[1])
      .filter(Boolean),
  );
  const problems = judge(fs.readFileSync(path.join(root, REGISTRY), 'utf8'), storyNames);
  if (problems.length) {
    console.error(`validate:registry-stories failed (${problems.length}):\n` + problems.map((p) => `  ${p}`).join('\n'));
    console.error(`\nFix the row in ${REGISTRY}.`);
    process.exit(1);
  }
  console.log(`✓ validate:registry-stories — registry story column agrees with ${storyNames.size} story files`);
}
