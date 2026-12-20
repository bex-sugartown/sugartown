#!/usr/bin/env node
// validate:variant-css (#417) — a `.module.css` outside Chip may not declare a class named
// *badge*, *pill* or *chip* unless scripts/variant-css-allowlist.json lists it with a reason.
// A look for a badge, pill or chip is a prop on Chip (`.claude/rules/react.md` §Component choice
// gate), so a new class with one of those names is a sign a second copy is being built.
//
// Reader: .husky/pre-commit and the `Validate variant CSS` step in .github/workflows/ci.yml.
// Kill criterion: retire it on 2027-03-20 if more than half its hits sit on the allowlist then,
// or if it blocks a legitimate commit twice in 90 days.
//
// Usage: pnpm validate:variant-css   (exit 1 on any class not in the allowlist, or an allowlist
// entry that no longer matches a class)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const NAME = /badge|pill|chip/i;
const OWNER_DIR = 'packages/design-system/src/components/Chip/';

/** Class names declared in a stylesheet's selectors (comments and declaration bodies ignored). */
export function classesIn(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = new Set();
  for (const sel of text.matchAll(/([^{}]+)\{/g)) {
    for (const m of sel[1].matchAll(/\.([A-Za-z_][\w-]*)/g)) out.add(m[1]);
  }
  return [...out];
}

/** Pure judge: files is [{ file, css }], allow is [{ file, class, reason }]. Returns problems. */
export function judge(files, allow) {
  const problems = [];
  const hits = new Set();
  for (const { file, css } of files) {
    if (file.startsWith(OWNER_DIR)) continue;
    for (const cls of classesIn(css)) {
      if (!NAME.test(cls)) continue;
      const key = `${file}::${cls}`;
      hits.add(key);
      if (!allow.some((a) => a.file === file && a.class === cls)) {
        problems.push(`${file}: .${cls} is named like a badge, pill or chip. Use a prop on Chip, or add it to scripts/variant-css-allowlist.json with a reason.`);
      }
    }
  }
  for (const a of allow) {
    if (!a.reason || !a.reason.trim()) problems.push(`allowlist: ${a.file} .${a.class} has no reason`);
    if (!hits.has(`${a.file}::${a.class}`)) problems.push(`allowlist: ${a.file} .${a.class} no longer exists; remove the entry`);
  }
  return problems;
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const names = execSync("git ls-files '*.module.css'", { cwd: root, encoding: 'utf8' })
    .split('\n').filter(Boolean).filter((f) => fs.existsSync(path.join(root, f)));
  const files = names.map((file) => ({ file, css: fs.readFileSync(path.join(root, file), 'utf8') }));
  const allow = JSON.parse(fs.readFileSync(path.join(root, 'scripts/variant-css-allowlist.json'), 'utf8')).entries;
  const problems = judge(files, allow);
  if (problems.length) {
    console.error(`validate:variant-css failed (${problems.length}):\n` + problems.map((p) => `  ${p}`).join('\n'));
    process.exit(1);
  }
  console.log(`✓ validate:variant-css — ${files.length} module stylesheets, ${allow.length} allowlisted classes, no new badge, pill or chip class`);
}
