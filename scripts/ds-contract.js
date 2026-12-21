#!/usr/bin/env node
// validate:contracts (#432 Phase 1): every rollout component has a contract beside it
// (`<Name>.contract.md`), the contract has its required fields, and its generated blocks
// (Props, Call sites) agree with the code.
//
// Reader: .husky/pre-commit and the `Validate contracts` step in .github/workflows/ci.yml; the
// MCP tool `sugartown_get_component` and the Storybook Guidelines page read the same file.
// Mode: report-only until 2027-01-20 (PRD D3, 30 days from 2026-12-21), exit 1 after that date.
//       `--strict` forces exit 1 on any finding; `--write` regenerates the generated blocks.
// Kill criterion: retire it on 2027-06-21 if no contract past Chip exists by then.
//
// Usage: pnpm validate:contracts            pnpm validate:contracts -- --write Chip
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { collectUsages } from './ds-usage.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROLLOUT = ['Chip', 'Button', 'IconButton', 'Card', 'SegmentedControl'];
export const BLOCK_FROM = '2027-01-20';
export const REQUIRED = ['Meaning', 'Use for', 'Not for', 'Variants', 'States', 'Forbidden combinations'];
const dir = (name) => path.join(root, 'packages/design-system/src/components', name);
const contractPath = (name) => path.join(dir(name), `${name}.contract.md`);

/** Pure: headings missing, a Meaning sentence that breaks the form, a forbidden row with no enforcement. */
export function judgeContract(name, text) {
  const problems = [];
  const sections = new Map();
  let cur = null;
  for (const line of text.split('\n')) {
    const h = /^## (.+)$/.exec(line);
    if (h) { cur = h[1].replace(/\s*\(generated\)\s*$/, '').trim(); sections.set(cur, []); continue; }
    if (cur) sections.get(cur).push(line);
  }
  for (const r of REQUIRED) if (!sections.has(r)) problems.push(`no "## ${r}" section`);
  const meaning = (sections.get('Meaning') || []).join(' ').trim();
  if (sections.has('Meaning') && !new RegExp(`^${name} is the [a-z]`).test(meaning)) {
    problems.push(`Meaning must start "${name} is the [noun] that ..."`);
  }
  for (const key of ['Use for', 'Not for']) {
    const items = (sections.get(key) || []).filter((l) => /^- /.test(l));
    if (sections.has(key) && items.length === 0) problems.push(`"${key}" has no bullet`);
  }
  for (const l of (sections.get('Forbidden combinations') || []).filter((x) => /^\|/.test(x))) {
    const cells = l.split('|').map((c) => c.trim()).filter(Boolean);
    if (cells.length < 2 || /^-+$/.test(cells[0].replace(/\s/g, '')) || cells[0] === 'Combination') continue;
    if (!/^(tsc: \S+|unenforced: .+)$/.test(cells[1].replace(/`/g, ''))) {
      problems.push(`forbidden row "${cells[0]}" needs "tsc: <file>" or "unenforced: <reason>"`);
    } else if (cells[1].replace(/`/g, '').startsWith('tsc: ')) {
      const rel = cells[1].replace(/`/g, '').slice(5).trim();
      if (!fs.existsSync(path.join(dir(name), rel))) problems.push(`forbidden row "${cells[0]}" cites ${rel}, which does not exist`);
    }
  }
  return problems;
}

/** Props of `<Name>Props` read from the TypeScript source: [{ prop, type, required, def, note }]. */
export function readProps(name) {
  const file = path.join(dir(name), `${name}.tsx`);
  const program = ts.createProgram([file], { jsx: ts.JsxEmit.Preserve, strict: true, skipLibCheck: true, noEmit: true, moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 });
  const checker = program.getTypeChecker();
  const sf = program.getSourceFile(file);
  let propsType;
  ts.forEachChild(sf, (n) => {
    if (ts.isTypeAliasDeclaration(n) && n.name.text === `${name}Props`) propsType = checker.getTypeAtLocation(n.name);
    if (ts.isInterfaceDeclaration(n) && n.name.text === `${name}Props`) propsType = checker.getTypeAtLocation(n.name);
  });
  if (!propsType) throw new Error(`${name}Props not found in ${file}`);
  const members = propsType.isUnion() ? propsType.types : [propsType];
  const defaults = new Map();
  ts.forEachChild(sf, (n) => {
    if (!ts.isVariableStatement(n)) return;
    for (const d of n.declarationList.declarations) {
      if (d.name.getText() !== name || !d.initializer || !ts.isArrowFunction(d.initializer)) continue;
      const p = d.initializer.parameters[0];
      if (p && ts.isObjectBindingPattern(p.name)) {
        for (const el of p.name.elements) if (el.initializer) defaults.set((el.propertyName || el.name).getText().replace(/['"]/g, ''), el.initializer.getText());
      }
    }
  });
  const rows = new Map();
  for (const m of members) {
    const vSym = m.getProperty('variant');
    const vText = vSym ? checker.typeToString(checker.getTypeOfSymbolAtLocation(vSym, vSym.valueDeclaration), undefined, ts.TypeFormatFlags.NoTruncation).replace(/ \| undefined$/, '').replace(/"/g, "'") : '';
    for (const sym of checker.getPropertiesOfType(m)) {
      const decl = sym.valueDeclaration || sym.declarations?.[0];
      const t = checker.getTypeOfSymbolAtLocation(sym, decl);
      const text = checker.typeToString(t, decl, ts.TypeFormatFlags.NoTruncation).replace(/\s+/g, ' ').replace(/"/g, "'");
      const never = Boolean(t.flags & ts.TypeFlags.Never) || text === 'undefined';
      const optional = Boolean(sym.flags & ts.SymbolFlags.Optional);
      const doc = ts.displayPartsToString(sym.getDocumentationComment(checker)).replace(/\s+/g, ' ').trim();
      const r = rows.get(sym.name) || { prop: sym.name, types: new Set(), required: true, notOn: new Set(), note: '' };
      if (never) r.notOn.add(vText);
      else { r.types.add(text.replace(/ \| undefined$/, '')); if (optional) r.required = false; }
      if (!r.note && doc) r.note = doc.split(/(?<=\.)\s/)[0];
      rows.set(sym.name, r);
    }
  }
  return [...rows.values()].map((r) => ({
    prop: r.prop,
    type: [...r.types].sort().join(' | ').replace(/^\((.*)\)$/, '$1'),
    required: r.required && r.notOn.size === 0,
    notOn: [...r.notOn],
    note: r.note,
    def: defaults.get(r.prop) ?? '',
  }));
}

export function renderProps(rows) {
  const esc = (s) => s.replace(/\|/g, '\\|');
  const out = ['| Prop | Type | Required | Default | Note |', '|---|---|---|---|---|'];
  for (const r of rows) {
    const note = [r.note, r.notOn?.length ? `A type error when variant is ${r.notOn.join(', ')}.` : ''].filter(Boolean).join(' ');
    out.push(`| \`${r.prop}\` | \`${esc(r.type)}\` | ${r.required ? 'yes' : 'no'} | ${r.def ? `\`${esc(r.def)}\`` : ''} | ${esc(note)} |`);
  }
  return out.join('\n');
}

export function renderCalls(name) {
  const u = collectUsages(name);
  return `${u.total} render sites in ${u.files} files, counted by \`pnpm ds:usage ${name}\`.`;
}

const block = (id) => new RegExp(`(<!-- generated:${id} -->\\n)([\\s\\S]*?)(\\n<!-- /generated:${id} -->)`);

export function check(name) {
  const file = contractPath(name);
  if (!fs.existsSync(file)) return { name, missing: true, problems: [] };
  const text = fs.readFileSync(file, 'utf8');
  const problems = judgeContract(name, text);
  for (const [id, gen] of [['props', () => renderProps(readProps(name))], ['calls', () => renderCalls(name)]]) {
    const m = block(id).exec(text);
    if (!m) problems.push(`no generated:${id} block`);
    else if (m[2].trim() !== gen().trim()) problems.push(`generated:${id} block is out of date (run: pnpm validate:contracts -- --write ${name})`);
  }
  return { name, missing: false, problems };
}

export function write(name) {
  const file = contractPath(name);
  let text = fs.readFileSync(file, 'utf8');
  text = text.replace(block('props'), (_, a, __, c) => a + renderProps(readProps(name)) + c);
  text = text.replace(block('calls'), (_, a, __, c) => a + renderCalls(name) + c);
  text = text.replace(/^Last verified: .*$/m, `Last verified: ${new Date().toISOString().slice(0, 10)}`);
  fs.writeFileSync(file, text);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2).filter((a) => a !== '--');
  if (args[0] === '--write') {
    for (const n of args.slice(1)) { write(n); console.log(`wrote ${n} generated blocks`); }
    process.exit(0);
  }
  const results = ROLLOUT.map(check);
  let findings = 0;
  for (const r of results) {
    if (r.missing) { console.log(`  pending  ${r.name}: no ${r.name}.contract.md yet`); continue; }
    if (r.problems.length === 0) { console.log(`  ok       ${r.name}`); continue; }
    for (const p of r.problems) { findings++; console.log(`  finding  ${r.name}: ${p}`); }
  }
  const blocking = args.includes('--strict') || new Date().toISOString().slice(0, 10) >= BLOCK_FROM;
  console.log(`validate:contracts: ${results.filter((r) => !r.missing).length} of ${ROLLOUT.length} contracts, ${findings} finding(s), ${blocking ? 'blocking' : `report-only until ${BLOCK_FROM}`}`);
  process.exit(blocking && findings > 0 ? 1 : 0);
}
