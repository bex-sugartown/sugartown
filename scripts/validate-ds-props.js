#!/usr/bin/env node
// validate:ds-props (#473, #503): two faults in the props apps/web gives a design-system component
// that TypeScript never reports. Every other prop error is caught by `pnpm typecheck` (apps/web/tsconfig.json).
//
// 1. An untyped value (`any`, which is what a Sanity field is) given to a prop the component forbids
//    in that combination. `any` passes TypeScript everywhere (#473).
// 2. An `aria-*` attribute that no form of the component's props declares. TypeScript skips an undeclared
//    attribute with a hyphen in JSX, and the component drops it (#510).
//
// Reader: .husky/pre-commit and the `Validate design-system props` step in .github/workflows/ci.yml.
// Kill criterion: retire rule 1 when Sanity query results are typed, and the file when both rules are gone.
//
// Usage: pnpm validate:ds-props      (exit 1 on any finding, or when it found no render site)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DS = path.join(root, 'packages/design-system/src') + path.sep;
const APP = path.join(root, 'apps/web/src') + path.sep;

function createProgram() {
  const file = path.join(root, 'apps/web/tsconfig.json');
  const parsed = ts.getParsedCommandLineOfConfigFile(file, {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: (d) => { throw new Error(ts.flattenDiagnosticMessageText(d.messageText, '\n')); },
  });
  if (parsed.errors.length) throw new Error(parsed.errors.map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n')).join('\n'));
  return ts.createProgram(parsed.fileNames, parsed.options);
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
      if (!want) continue; // an undeclared prop is a type-check error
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
    const visit = (n) => {
      if (ts.isJsxOpeningLikeElement(n) && isDsComponent(checker, n)) {
        sites++;
        const names = forbiddenUntyped(checker, n);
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
