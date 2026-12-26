// Which props a story file gives a Controls setting, and which it leaves to Storybook's default (#515).
//
// Rule: .claude/rules/storybook.md §Which props get a control. Storybook's default is right for text, numbers,
// booleans and closed sets. For a list, an object, a slot, a function or a class name it draws a raw object
// editor, or a box that changes nothing, so those props need an entry in the file's `argTypes`.
//
// Reader: scripts/validate-story-structure.js (rule `prop-control`).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Props that identify or describe an element without changing what a reader sees
const NAMES = /^(className|style|id|name|htmlFor|role|tabIndex|autoComplete|ariaLabel|aria-.+)$/;
// Two of them are visible text on some components (Avatar `name`, Ledger `role`): an explicit control says so
const MAY_SHOW = ['name', 'role'];
const FIX = "see .claude/rules/storybook.md §Which props get a control";

/**
 * Pure judge. props: [{ name, kind }], kind is 'plain' | 'function' | 'object' | 'untyped'.
 * settings: Map(prop name -> 'none' | 'set' | 'raw' | 'hidden' | 'described'). Returns one message per broken prop.
 */
export function judgeControls(props, settings) {
  const out = [];
  for (const { name, kind } of props) {
    const s = settings.get(name);
    if (s === 'hidden') out.push(`\`${name}\` is hidden from the props table; use noControl('what it does'), ${FIX}`);
    else if (NAMES.test(name) || kind === 'function') {
      if (s !== 'none' && !(MAY_SHOW.includes(name) && s === 'set')) out.push(`\`${name}\` changes nothing a reader sees; add argTypes: { ${/^\w+$/.test(name) ? name : `'${name}'`}: noControl('what it does') }, ${FIX}`);
    } else if (s === 'raw' || (kind !== 'plain' && s !== 'none' && s !== 'set')) {
      out.push(`\`${name}\` would get a raw editor; add argTypes: { ${name}: examples({ ... }, 'what it holds') } or noControl('what it holds'), ${FIX}`);
    }
  }
  // An entry for a prop that is not in the component's own list, such as a wrapper's flat args
  const known = new Set(props.map((p) => p.name));
  for (const [name, s] of settings) {
    if (known.has(name)) continue;
    if (s === 'raw') out.push(`\`${name}\` has a raw object editor; use examples({ ... }), ${FIX}`);
    if (s === 'hidden') out.push(`\`${name}\` is hidden from the props table; use noControl('what it does'), ${FIX}`);
  }
  return out;
}

const keyOf = (p) => (p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : '');

function propIn(obj, key) {
  return obj.properties.find((p) => ts.isPropertyAssignment(p) && keyOf(p) === key)?.initializer;
}

const unwrap = (n) => (n && (ts.isAsExpression(n) || ts.isSatisfiesExpression(n) || ts.isParenthesizedExpression(n)) ? unwrap(n.expression) : n);

function settingOf(node) {
  const n = unwrap(node);
  if (ts.isCallExpression(n)) {
    const fn = n.expression.getText();
    if (fn === 'noControl') return 'none';
    if (fn === 'examples') return 'set';
  }
  if (!ts.isObjectLiteralExpression(n)) return 'described';
  const table = propIn(n, 'table');
  if (table && ts.isObjectLiteralExpression(table) && propIn(table, 'disable')?.kind === ts.SyntaxKind.TrueKeyword) return 'hidden';
  const control = propIn(n, 'control');
  if (!control) return propIn(n, 'options') ? 'set' : 'described';
  if (control.kind === ts.SyntaxKind.FalseKeyword) return 'none';
  const type = ts.isObjectLiteralExpression(control) ? propIn(control, 'type') : control;
  if (!type) return propIn(control, 'disable')?.kind === ts.SyntaxKind.TrueKeyword ? 'none' : 'described';
  return ts.isStringLiteral(unwrap(type)) && unwrap(type).text === 'object' ? 'raw' : 'set';
}

/** The file's top-level object literals: `meta` is the default export, inline or by name; `stories` are the exported consts. */
function objectsOf(sf) {
  const byName = new Map();
  const stories = [];
  let exported;
  ts.forEachChild(sf, (n) => {
    if (ts.isVariableStatement(n)) {
      const isExport = n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      for (const d of n.declarationList.declarations) {
        const value = unwrap(d.initializer);
        byName.set(d.name.getText(), value);
        if (isExport && value && ts.isObjectLiteralExpression(value)) stories.push({ name: d.name.getText(), node: value });
      }
    }
    if (ts.isExportAssignment(n)) exported = unwrap(n.expression);
  });
  const meta = exported && ts.isIdentifier(exported) ? byName.get(exported.text) : exported;
  return { meta: meta && ts.isObjectLiteralExpression(meta) ? meta : undefined, stories };
}

/** Map(prop name -> setting) of an object's `argTypes`. */
function settingsOf(obj) {
  const settings = new Map();
  const argTypes = unwrap(propIn(obj, 'argTypes'));
  if (argTypes && ts.isObjectLiteralExpression(argTypes)) {
    for (const p of argTypes.properties) if (ts.isPropertyAssignment(p)) settings.set(keyOf(p), settingOf(p.initializer));
  }
  return settings;
}

function kindOf(checker, t) {
  if (t.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) return 'untyped';
  const parts = (t.isUnion() ? t.types : [t]).filter((x) => !(x.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null | ts.TypeFlags.Void | ts.TypeFlags.Never)));
  const plain = ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BooleanLike;
  // `'square' | (string & {})` is still text
  const isPlain = (x) => Boolean(x.flags & plain) || (x.isIntersection() && x.types.some((y) => y.flags & plain));
  if (parts.length && parts.every((x) => checker.getSignaturesOfType(x, ts.SignatureKind.Call).length)) return 'function';
  return parts.every(isPlain) ? 'plain' : 'object';
}

/** Map(prop name -> kind) of `meta.component`, empty when the file names no component, null when it cannot be read. */
function readProps(checker, meta) {
  const props = new Map();
  const component = meta.properties.find((p) => keyOf(p) === 'component');
  if (!component) return props;
  const node = ts.isPropertyAssignment(component) ? unwrap(component.initializer) : component.name;
  const type = ts.isShorthandPropertyAssignment(component)
    ? checker.getTypeOfSymbolAtLocation(checker.getShorthandAssignmentValueSymbol(component), node)
    : checker.getTypeAtLocation(node);
  const sig = checker.getSignaturesOfType(type, ts.SignatureKind.Call)[0];
  if (!sig) return null;
  const param = sig.getParameters()[0];
  if (!param) return props;
  const t = checker.getTypeOfSymbolAtLocation(param, node);
  for (const m of t.isUnion() ? t.types : [t]) {
    for (const p of checker.getPropertiesOfType(m)) {
      // Storybook's props table leaves out what React and the DOM declare. A prop read from an
      // untyped `({ a, b })` has no declaration, and is the component's own.
      const decl = p.valueDeclaration || p.declarations?.[0];
      if (decl?.getSourceFile().fileName.includes('/node_modules/')) continue;
      const kind = kindOf(checker, checker.getTypeOfSymbolAtLocation(p, node));
      const seen = props.get(p.name);
      if (!seen || seen === 'plain') props.set(p.name, kind);
    }
  }
  return props;
}

/** Read every story file at once. Returns Map(file -> [message]). files are absolute paths. */
export function readControls(files) {
  const program = ts.createProgram(files, {
    jsx: ts.JsxEmit.Preserve, allowJs: true, checkJs: false, strict: true, skipLibCheck: true, noEmit: true, maxNodeModuleJsDepth: 0,
    allowArbitraryExtensions: true, resolveJsonModule: true, types: [],
    // The source, not the built dist/, so the answer does not depend on when the package was last built
    paths: { '@sugartown/design-system': [path.join(root, 'packages/design-system/src/index.ts')], '@sugartown/storybook-docs': [path.join(root, 'packages/storybook-docs/src/index.ts')] },
    moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022,
  });
  const checker = program.getTypeChecker();
  const result = new Map();
  for (const file of files) {
    const sf = program.getSourceFile(file);
    if (!sf) { result.set(file, ['the file cannot be read']); continue; }
    const { meta, stories } = objectsOf(sf);
    if (!meta) { result.set(file, ['the default export is not an object this check can read; use `const meta = { ... }; export default meta`']); continue; }
    const props = readProps(checker, meta);
    if (!props) { result.set(file, ['the component\'s props cannot be read from `meta.component`']); continue; }
    const found = judgeControls([...props].map(([name, kind]) => ({ name, kind })), settingsOf(meta));
    // A story can override the file's settings; with no props passed, only its raw and hidden entries are judged
    for (const { name, node } of stories) found.push(...judgeControls([], settingsOf(node)).map((m) => `story ${name}: ${m}`));
    if (found.length) result.set(file, found);
  }
  return result;
}
