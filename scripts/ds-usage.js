#!/usr/bin/env node
// ds:usage (#436): list every render site of a component and the props passed at each,
// including props split across several lines.
//
// Reader: step (a) of the DS change protocol (#435, .claude/rules/react.md) and the epic
// Pre-Execution gate. A session runs it before changing a primitive's props or variants.
// Kill criterion: retire it on 2027-03-19 if no issue or commit message cites its output by then.
//
// Counts `<Name ...>` only: `<Name.Member>` is not a site, and a name used in the DS, the web
// adapter and the app is one count (the file path shows the layer). Comments are ignored.
//
// Usage: pnpm ds:usage Chip          (exit 0 even with no sites; exit 1 on a missing name)
//        pnpm ds:usage Chip --props  (only the prop frequency table)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** Pure: render sites of `<Name ...>` in one source string. Returns [{ line, props }]. */
export function findUsages(rawSrc, name) {
  // Blank out comments so `{/* <Chip z="1" /> */}` is not a render site; newlines stay for line numbers.
  const blank = (s) => s.replace(/[^\n]/g, ' ');
  const src = rawSrc.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/^([ \t]*)\/\/.*$/gm, (m) => blank(m));
  const sites = [];
  const open = new RegExp(`<${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9_.])`, 'g');
  let m;
  while ((m = open.exec(src))) {
    let i = m.index + m[0].length;
    let depth = 0; // braces
    let quote = null;
    const props = [];
    let word = '';
    let atNameStart = true;
    for (; i < src.length; i++) {
      const c = src[i];
      if (quote) { if (c === quote && src[i - 1] !== '\\') quote = null; continue; }
      if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
      if (c === '{') { depth++; continue; }
      if (c === '}') { depth--; continue; }
      if (depth > 0) continue;
      if (c === '>' && src[i - 1] !== '=') break;
      if (/[A-Za-z0-9_:-]/.test(c) && atNameStart) { word += c; continue; }
      if (word) { props.push(word); word = ''; }
      atNameStart = /[\s]/.test(c) || c === '"' || c === "'" || c === '}' || c === '/' ;
      if (c === '=') atNameStart = false;
      if (/\s/.test(c)) atNameStart = true;
    }
    if (word) props.push(word);
    // spread props appear as `{...x}`; record them so a reader knows props are hidden
    const body = src.slice(m.index, i);
    if (/\{\s*\.\.\./.test(body)) props.push('...spread');
    sites.push({ line: src.slice(0, m.index).split('\n').length, props: [...new Set(props)] });
  }
  return sites;
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** True when the file imports `name` from @sanity/ui, so its `<name>` is not ours (Studio's Button and Card). */
export function importsFromSanityUi(src, name) {
  return new RegExp(`import\\s*\\{[^}]*\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b[^}]*\\}\\s*from\\s*['"]@sanity/ui['"]`).test(src);
}

/**
 * Every render site of `name` in tracked source: { total, files, lines, freq }. Shared with ds-contract.js.
 * `importedFrom` (a RegExp) keeps only files whose source matches it, for a name other libraries export too.
 */
export function collectUsages(name, importedFrom) {
  const files = execSync("git ls-files '*.jsx' '*.tsx' '*.js' '*.ts' '*.mdx'", { cwd: root, encoding: 'utf8' })
    .split('\n').filter(Boolean).filter((f) => fs.existsSync(path.join(root, f)));
  const freq = new Map();
  const lines = [];
  const hit = new Set();
  let total = 0;
  for (const file of files) {
    const src = fs.readFileSync(path.join(root, file), 'utf8');
    if (!src.includes(`<${name}`) || importsFromSanityUi(src, name)) continue;
    if (importedFrom && !importedFrom.test(src)) continue;
    for (const s of findUsages(src, name)) {
      total++;
      hit.add(file);
      for (const p of s.props) freq.set(p, (freq.get(p) || 0) + 1);
      lines.push(`${file}:${s.line}  ${s.props.join(' ') || '(no props)'}`);
    }
  }
  return { total, files: hit.size, lines, freq };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const name = process.argv[2];
  if (!name || name.startsWith('--')) {
    console.error('usage: pnpm ds:usage <ComponentName> [--props]');
    process.exit(1);
  }
  const { total, files, lines, freq } = collectUsages(name);
  if (!process.argv.includes('--props')) console.log(lines.join('\n'));
  console.log(`\n${name}: ${total} render sites in ${files} files`);
  console.log([...freq].sort((a, b) => b[1] - a[1]).map(([p, n]) => `  ${p}: ${n}`).join('\n'));
}
