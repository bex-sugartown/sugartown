#!/usr/bin/env node
// validate:ds-props (#473): the prop types of every design-system component hold at every render
// site in apps/web, `.js` and `.jsx` included. `pnpm typecheck` covers the design-system package
// only, so a type error such as Chip's "badge with href" never reached the app's callers.
//
// It type-checks apps/web/src with checkJs and reports only errors on the props of a component
// declared in packages/design-system/src. Every other type error in the app is out of scope (#503).
// Untyped values (`any`, which is what a Sanity field is) pass TypeScript everywhere, so a second
// rule reports an untyped value given to a prop the component forbids in that combination.
// TypeScript also never reports an undeclared attribute with a hyphen in JSX, so a third rule reports an
// `aria-*` attribute that no form of the component's props declares: the component drops it (#510).
//
// Reader: .husky/pre-commit and the `Validate design-system props` step in .github/workflows/ci.yml.
// Kill criterion: retire it when apps/web has a full `typecheck` in CI (#503).
//
// Usage: pnpm validate:ds-props      (exit 1 on any finding, or when it found no render site)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DS = path.join(root, 'packages/design-system/src') + path.sep;
const APP = path.join(root, 'apps/web/src') + path.sep;

// Assignability errors. TypeScript may place these on a literal inside the attribute's value.
const ASSIGN_CODES = new Set([2322, 2353, 2559, 2739, 2740, 2741, 2769]);

function createProgram() {
  const config = {
    extends: './packages/tsconfig/react.json',
    compilerOptions: {
      noEmit: true, declaration: false, declarationMap: false, isolatedModules: false,
      checkJs: true, strict: false, strictNullChecks: true,
      noUnusedLocals: false, noUnusedParameters: false,
      target: 'ES2022', lib: ['ES2023', 'DOM', 'DOM.Iterable'], types: [],
      paths: { '@sugartown/design-system': ['./packages/design-system/src/index.ts'] },
    },
    include: ['apps/web/src'],
    exclude: ['**/*.test.*'],
  };
  const parsed = ts.parseJsonConfigFileContent(config, ts.sys, root);
  if (parsed.errors.length) throw new Error(ts.formatDiagnostics(parsed.errors, { getCanonicalFileName: (f) => f, getCurrentDirectory: () => root, getNewLine: () => '\n' }));
  return ts.createProgram(parsed.fileNames, parsed.options);
}

function nodeAt(sf, pos) {
  let node = sf;
  for (;;) {
    const child = ts.forEachChild(node, (c) => (c.getStart(sf) <= pos && pos < c.end ? c : undefined));
    if (!child) return node;
    node = child;
  }
}

/** The JSX tag whose props a diagnostic is about, or null when it is about something else. */
function owningTag(node, code) {
  for (let n = node; n; n = n.parent) {
    if (ts.isJsxOpeningLikeElement(n)) return n;
    if (ts.isFunctionLike(n) || ts.isCallExpression(n) || ts.isJsxElement(n) || ts.isStatement(n)) return null;
    if (ts.isJsxExpression(n) && !ASSIGN_CODES.has(code)) return null;
  }
  return null;
}

function isDsComponent(checker, tag) {
  let sym = checker.getSymbolAtLocation(tag.tagName);
  if (sym && sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
  return Boolean(sym?.declarations?.some((d) => d.getSourceFile().fileName.startsWith(DS)));
}

/** Names of `aria-*` attributes that no form of the component's props declares. */
function undeclaredAria(checker, tag) {
  const param = checker.getResolvedSignature(tag)?.parameters[0];
  if (!param) return [];
  const props = checker.getTypeOfSymbolAtLocation(param, tag);
  const forms = props.isUnion() ? props.types : [props];
  return tag.attributes.properties
    .filter((a) => ts.isJsxAttribute(a))
    .map((a) => a.name.getText())
    .filter((name) => name.startsWith('aria-') && !forms.some((form) => form.getProperty(name)));
}

/** Names of untyped attributes when no form of the component's props allows this combination. */
function forbiddenUntyped(checker, tag) {
  const attrs = tag.attributes.properties.filter((a) => ts.isJsxAttribute(a) && a.initializer);
  const typed = attrs.map((a) => {
    const name = a.name.getText();
    // `prop="text"`: the checker reads the bare literal node as `any`, so build its type here.
    if (ts.isStringLiteral(a.initializer)) return { name, type: checker.getStringLiteralType(a.initializer.text) };
    const value = a.initializer.expression;
    return { name, type: value && checker.getTypeAtLocation(value) };
  }).filter((a) => a.type);
  const untyped = typed.filter((a) => a.type.flags & ts.TypeFlags.Any);
  if (!untyped.length) return [];
  const param = checker.getResolvedSignature(tag)?.parameters[0];
  if (!param) return [];
  const props = checker.getTypeOfSymbolAtLocation(param, tag);
  const forms = props.isUnion() ? props.types : [props];
  const hit = new Set();
  const allowed = forms.some((form) => {
    const typeOf = (name) => {
      const p = form.getProperty(name);
      return p && checker.getTypeOfSymbolAtLocation(p, tag);
    };
    for (const a of typed) {
      const want = typeOf(a.name);
      if (!want) continue; // an undeclared prop is TypeScript's own error
      if (a.type.flags & ts.TypeFlags.Any) {
        // `prop?: never` reads as `undefined`
        if (want.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Never)) { hit.add(a.name); return false; }
      } else if (!checker.isTypeAssignableTo(a.type, want)) return false;
    }
    return true;
  });
  return allowed ? [] : [...hit];
}

export function checkDsProps() {
  const program = createProgram();
  const checker = program.getTypeChecker();
  const findings = [];
  let sites = 0;
  for (const sf of program.getSourceFiles()) {
    if (!sf.fileName.startsWith(APP)) continue;
    const at = (pos) => `${path.relative(root, sf.fileName)}:${sf.getLineAndCharacterOfPosition(pos).line + 1}`;
    const reported = new Set();
    for (const d of program.getSemanticDiagnostics(sf)) {
      const tag = owningTag(nodeAt(sf, d.start), d.code);
      if (!tag || !isDsComponent(checker, tag)) continue;
      reported.add(tag);
      const lines = ts.flattenDiagnosticMessageText(d.messageText, '\n').split('\n').map((l) => l.trim());
      findings.push(`${at(d.start)}  <${tag.tagName.getText()}>  ${lines.length > 1 ? lines.at(-1) : lines[0]} (TS${d.code})`);
    }
    const visit = (n) => {
      if (ts.isJsxOpeningLikeElement(n) && isDsComponent(checker, n)) {
        sites++;
        const names = reported.has(n) ? [] : forbiddenUntyped(checker, n);
        if (names.length) findings.push(`${at(n.getStart(sf))}  <${n.tagName.getText()}>  ${names.map((x) => `'${x}'`).join(', ')} not allowed in this combination (untyped value)`);
        const dropped = undeclaredAria(checker, n);
        if (dropped.length) findings.push(`${at(n.getStart(sf))}  <${n.tagName.getText()}>  ${dropped.map((x) => `'${x}'`).join(', ')} not declared, so the component drops it`);
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return { sites, findings };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { sites, findings } = checkDsProps();
  for (const f of findings) console.log(`  finding  ${f}`);
  console.log(`validate:ds-props: ${sites} design-system render sites in apps/web, ${findings.length} finding(s)`);
  if (!sites) console.log('  no render site found: the design-system import path no longer resolves');
  process.exit(findings.length || !sites ? 1 : 0);
}
