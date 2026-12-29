#!/usr/bin/env node
/**
 * Dead-reference validator (SUG-231 post-mortem, 2026-07-22).
 *
 * Three checks. The first two are "this file contradicts itself" checks. Neither compares the web and
 * package copies of a component — parity between two files is a relation the
 * rest of the toolchain cannot see, and SUG-231 §Behavioural parity records why
 * automating it is disproportionate. These check ONE file against ITSELF, which
 * is tractable, and both survive SUG-224 deleting the second copy.
 *
 *   Check 1 — styles.X referenced but .X not defined in the sibling module.
 *             Caught Table's `styles.wide`: applied for variant="wide", defined
 *             in neither stylesheet, silently dropped by .filter(Boolean).
 *
 *   Check 2 — a destructured prop never referenced again in the file.
 *             Caught FilterBar's `onClearAll`, which sat behind an
 *             `// eslint-disable-next-line no-unused-vars` — the suppression was
 *             a signed confession that someone noticed and moved on.
 *
 *   Check 3 — a class in an apps/web module stylesheet that no importer names (#584).
 *             Found six in one platform stylesheet (#232), left behind by edits.
 *             A stylesheet whose importer builds class names at run time
 *             (`styles[expr]`), or passes the whole object on, is skipped and
 *             listed: a wrong failure on valid code is worse than a miss.
 *
 * All three failure modes are invisible to lint, TypeScript and Chromatic: the code
 * is valid, the types check, and the rendered output is stable — just wrong.
 *
 * Exit 1 on any finding. Allowlist genuinely-intentional cases in KNOWN_DEAD
 * (checks 1 and 2) or KNOWN_UNUSED (check 3) with a reason, the same burn-down shape as validate-style-mirror's KNOWN_DRIFT.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')

const ROOTS = [
  'apps/web/src/design-system/components',
  'packages/design-system/src/components',
]

// Pre-existing dead references, grandfathered so this check can be wired into
// pre-commit without a blind fix pass. The check BLOCKS on anything not listed
// here — a new dead reference fails immediately. Same shape as
// validate-style-mirror's KNOWN_DRIFT. As each is resolved, DELETE it.
//
// Format: 'File.ext styles.name' or 'File.ext prop:name'.
//
// ── Correct by design, not a burn-down item ──────────────────────────────────
//   Container's `bleed` size means "no max-width constraint", so the absence of
//   a rule IS the implementation — Container.module.css says so in a comment.
//   Listed rather than fixed because making it honest (`bleed: ''` in
//   SIZE_CLASS) is a change to a mirrored pair for zero behavioural gain.
//
// ── Genuine burn-down (found by this check on first run, 2026-07-22) ─────────
//   Accordion `.accordionNumbered` / `.itemOpen` — resolved by ST-252 (2026-11-24):
//   `.itemOpen` is now defined (pink bottom rule); the `.accordionNumbered`
//   reference was removed, since `.triggerNumbered` carries the numbered layout.
//   Sidebar `.sidebar` — resolved: the reference no longer exists (#584).
const KNOWN_DEAD = new Set([
  'Container.tsx styles.bleed',   // by design — see above
])

// Check 3: classes no importer names that must stay. Key: 'File.module.css .name'.
// Each entry needs a reason. Retire the check if this passes 10 entries (#584).
const KNOWN_UNUSED = new Map([])

const WEB_SRC = 'apps/web/src'

// Props that are legitimately declared but not referenced in the body.
const PROP_EXEMPT = new Set([
  'children',   // often only spread or implicitly rendered
  'className',  // frequently forwarded via a computed list built elsewhere
  'key',        // React-reserved, stripped before render
])

function walk(dir, out = []) {
  let entries
  try { entries = readdirSync(dir) } catch { return out }
  for (const e of entries) {
    const p = join(dir, e)
    if (statSync(p).isDirectory()) walk(p, out)
    else out.push(p)
  }
  return out
}

/**
 * Every class name the stylesheet defines.
 *
 * Deliberately over-matches: it takes any `.identifier` token, so classes
 * nested in @media blocks (`.responsive` in Stack) and compound selectors
 * (`.toneSubdued.zebra` in Table) both count as defined. Over-matching risks a
 * missed dead reference; under-matching would produce false failures on valid
 * code, which is far worse for a blocking check.
 */
function definedClasses(css) {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const names = new Set()
  for (const m of withoutComments.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) names.add(m[1])
  return names
}

/**
 * Strip JS comments before scanning.
 *
 * Without this, prose describing a removed reference re-triggers the check —
 * Table.jsx's comment explaining why `styles.wide` was deleted was itself
 * reported as a dead `styles.wide` reference on the first run of this script.
 */
function stripJsComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1')
}

function checkStyleRefs(file, src, findings) {
  const cssPath = file.replace(/\.(jsx?|tsx?)$/, '.module.css')
  let css
  try { css = readFileSync(cssPath, 'utf8') } catch { return } // no sibling module
  const defined = definedClasses(css)
  const seen = new Set()
  for (const m of src.matchAll(/\bstyles\.([A-Za-z_]\w*)/g)) {
    const name = m[1]
    if (seen.has(name) || defined.has(name)) continue
    seen.add(name)
    const key = `${basename(file)} styles.${name}`
    if (KNOWN_DEAD.has(key)) { grandfathered.add(key); continue }
    findings.push({
      file, kind: 'dead-style-ref',
      msg: `styles.${name} is referenced but .${name} is not defined in ${basename(cssPath)}`,
    })
  }
}

function checkDeadProps(file, src, findings) {
  // Match the destructured params of an exported component function.
  const fnRe = /export\s+(?:default\s+)?function\s+([A-Z]\w*)\s*\(\s*\{([^}]*)\}/g
  for (const m of src.matchAll(fnRe)) {
    const [, fnName, paramBlock] = m
    const bodyStart = m.index + m[0].length
    const body = src.slice(bodyStart)

    for (const raw of paramBlock.split(',')) {
      const part = raw.trim()
      if (!part || part.startsWith('...')) continue
      // `name`, `name = default`, `name: alias`
      const nameMatch = part.match(/^([A-Za-z_]\w*)\s*(?::\s*([A-Za-z_]\w*))?/)
      if (!nameMatch) continue
      const local = nameMatch[2] || nameMatch[1]
      if (PROP_EXEMPT.has(local)) continue

      const used = new RegExp(`\\b${local}\\b`).test(body)
      if (used) continue
      const key = `${basename(file)} prop:${local}`
      if (KNOWN_DEAD.has(key)) { grandfathered.add(key); continue }
      findings.push({
        file, kind: 'dead-prop',
        msg: `${fnName}() destructures \`${local}\` but never references it — the prop is inert`,
      })
    }
  }
}

/** Class names a stylesheet defines, without quoted strings and `:global(...)` names. */
function localClasses(css) {
  return definedClasses(css.replace(/(['"]).*?\1/g, '').replace(/url\([^)]*\)/g, '').replace(/:global\([^()]*(?:\([^()]*\)[^()]*)*\)/g, ''))
}

/** Names taken by `composes:`, keyed by the stylesheet that defines them. */
function collectComposed(sheets) {
  const composed = new Map()
  for (const [file, css] of sheets) {
    for (const m of css.matchAll(/composes:\s*([\w\s-]+?)(?:\s+from\s+['"]([^'"]+)['"])?\s*;/g)) {
      const target = m[2] ? resolve(dirname(file), m[2]) : file
      if (!composed.has(target)) composed.set(target, new Set())
      for (const name of m[1].trim().split(/\s+/)) composed.get(target).add(name)
    }
  }
  return composed
}

/** What one importer does with the module object: the names it reads, and whether it does anything else with it. */
function readUsage(src, local) {
  const names = new Set()
  let opaque = false
  for (const m of src.matchAll(new RegExp(`(?<![\\w.$])${local}\\b`, 'g'))) {
    const rest = src.slice(m.index + local.length)
    const named = rest.match(/^\s*\??\.\s*([A-Za-z_$][\w$]*)/) || rest.match(/^\s*(?:\?\.)?\[\s*(['"])([\w-]+)\1\s*\]/)
    if (named) names.add(named[2] ?? named[1])
    else if (!/^\s+from\s/.test(rest)) opaque = true
  }
  return { names, opaque }
}

function checkUnusedClasses(findings) {
  const files = walk(resolve(REPO_ROOT, WEB_SRC))
  const sheets = new Map(
    files.filter((f) => f.endsWith('.module.css'))
      .map((f) => [f, readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')]),
  )
  const composed = collectComposed(sheets)
  const importers = new Map([...sheets.keys()].map((f) => [f, []]))
  for (const f of files.filter((f) => /\.(jsx?|tsx?)$/.test(f) && !/\.d\.ts$/.test(f))) {
    const src = stripJsComments(readFileSync(f, 'utf8'))
    for (const m of src.matchAll(/import\s+(?:(?:\*\s+as\s+)?(\w+)\s+from\s+)?['"](\.[^'"]+\.module\.css)['"]/g)) {
      importers.get(resolve(dirname(f), m[2]))?.push(m[1] ? readUsage(src, m[1]) : { names: new Set(), opaque: false })
    }
  }

  const skipped = []
  for (const [file, css] of sheets) {
    const uses = importers.get(file)
    if (uses.length === 0 && !composed.has(file)) {
      findings.push({ file, kind: 'unused-sheet', msg: 'nothing imports this stylesheet' })
      continue
    }
    if (uses.some((u) => u.opaque)) { skipped.push(file); continue }
    for (const name of localClasses(css)) {
      if (composed.get(file)?.has(name) || uses.some((u) => u.names.has(name))) continue
      const key = `${basename(file)} .${name}`
      if (KNOWN_UNUSED.has(key)) { grandfathered.add(key); continue }
      findings.push({ file, kind: 'unused-class', msg: `.${name} is defined but no file that imports this stylesheet uses it` })
    }
  }
  return { checked: sheets.size - skipped.length, skipped }
}

console.log('\n🔎  Sugartown Dead-Reference Validator')
console.log('══════════════════════════════════════════════\n')

const findings = []
const grandfathered = new Set()
let scanned = 0

for (const root of ROOTS) {
  const files = walk(resolve(REPO_ROOT, root)).filter(
    (f) => /\.(jsx|tsx)$/.test(f) && !/\.stories\./.test(f) && !/\.d\.ts$/.test(f),
  )
  for (const f of files) {
    const src = stripJsComments(readFileSync(f, 'utf8'))
    scanned++
    checkStyleRefs(f, src, findings)
    checkDeadProps(f, src, findings)
  }
}

console.log(`   Scanned ${scanned} component files across:`)
for (const r of ROOTS) console.log(`     ${r}`)
const unused = checkUnusedClasses(findings)
console.log(`   Checked ${unused.checked} stylesheets in ${WEB_SRC} for unused classes.`)
if (unused.skipped.length) {
  console.log(`   Skipped ${unused.skipped.length}, whose class names are built at run time:`)
  for (const f of unused.skipped) console.log(`     ${f.replace(REPO_ROOT + '/', '')}`)
}
console.log('')

function reportGrandfathered() {
  if (grandfathered.size === 0) return
  console.log(`   ⚠️   ${grandfathered.size} known finding(s) allowed by KNOWN_DEAD or KNOWN_UNUSED:`)
  for (const k of [...grandfathered].sort()) console.log(`        ${k}`)
  console.log('        (each has its reason in this script)\n')
}

const stale = [...KNOWN_DEAD, ...KNOWN_UNUSED.keys()].filter((k) => !grandfathered.has(k))

if (findings.length === 0) {
  reportGrandfathered()
  if (stale.length) {
    console.log(`   ℹ️   ${stale.length} allowlist entr(y/ies) no longer match anything — delete them:`)
    for (const k of stale.sort()) console.log(`        ${k}`)
    console.log('')
  }
  console.log('✅  No new dead style references, unused props or unused classes found.\n')
  process.exit(0)
}

reportGrandfathered()

for (const f of findings) {
  console.log(`   ❌  ${f.file.replace(REPO_ROOT + '/', '')}`)
  console.log(`       ${f.msg}`)
}

console.log(`\n❌  ${findings.length} finding(s).\n`)
console.log('   Each is code that looks live but does nothing. Fix by either')
console.log('   removing it or implementing what it promises.')
console.log('   If a case is genuinely intentional, add it to KNOWN_DEAD (or')
console.log('   KNOWN_UNUSED for a class) in this script with a reason.\n')
process.exit(1)
