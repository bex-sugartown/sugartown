import { Node, Project, type SourceFile } from 'ts-morph'
import { z } from 'zod'
import { listRepoDir, readRepoFile, repoFileExists } from '../lib/file-reader.js'
import { repoPath } from '../lib/repo-root.js'

// Rules are read from the files that own them, at call time. Nothing here copies rule text
// (#330 G2; CLAUDE.md §Building a mechanism, rule 3). Adding a heading to a rule file makes it
// reachable with no change to this server.
const RULE_FILES: string[][] = [['CLAUDE.md'], ['docs', 'epic-template.md']]
const RULE_DIR = ['.claude', 'rules']
const SCHEMA_DIRS = [
  ['apps', 'studio', 'schemas', 'documents'],
  ['apps', 'studio', 'schemas', 'objects'],
  ['apps', 'studio', 'schemas', 'sections'],
]

// v1 rule names that are not a heading's slug. Each points at the heading that now holds the rule.
const LEGACY_NAMES: Record<string, string> = {
  'web-adapter-rule': 'mirrored-file-registry',
  'four-slug-queries': 'query-layer-checklist',
  'orient-before-acting': 'verify-before-citing-dont-trust-a-prior-claim',
}

export const getRuleInputSchema = {
  ruleName: z
    .string()
    .describe(
      'A heading in CLAUDE.md, .claude/rules/*.md or docs/epic-template.md, as words or a slug, e.g. "Atomic Reuse Gate" or ' +
        '"single-field-authority". Partial names match when only one heading fits; "CLAUDE.md §Heading" picks between same-named headings. Pass "list" for every rule name.'
    ),
}

export const validateFieldInputSchema = {
  fieldName: z.string().describe('Sanity schema field name to check, e.g. "cardImage"'),
  schema: z
    .string()
    .optional()
    .describe('Schema type the field would sit on, e.g. "caseStudy" — narrows the check to that type'),
}

export interface RuleSection {
  rule: string
  heading: string
  source: string
  instruction: string
}

export interface RuleList {
  rules: { rule: string; source: string }[]
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[`*_'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function ruleFiles(): string[][] {
  const fromDir = repoFileExists(...RULE_DIR)
    ? listRepoDir(...RULE_DIR)
        .filter((e) => !e.isDirectory && e.name.endsWith('.md'))
        .map((e) => [...RULE_DIR, e.name])
    : []
  return [...RULE_FILES.filter((f) => repoFileExists(...f)), ...fromDir]
}

/** Splits markdown into heading sections (levels 2–4), ignoring headings inside fenced code. */
export function parseSections(markdown: string, source: string): RuleSection[] {
  const lines = markdown.split('\n')
  const heads: { index: number; level: number; text: string }[] = []
  let fenced = false
  lines.forEach((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
    if (fenced) return
    const m = /^(#{2,4})\s+(.+?)\s*$/.exec(line)
    if (m) heads.push({ index, level: m[1].length, text: m[2] })
  })
  return heads.map((h, i) => {
    const next = heads.slice(i + 1).find((n) => n.level <= h.level)
    const body = lines.slice(h.index + 1, next ? next.index : lines.length).join('\n').trim()
    return { rule: slugify(h.text), heading: h.text, source: `${source} §${h.text}`, instruction: body }
  })
}

export function allRuleSections(): RuleSection[] {
  return ruleFiles().flatMap((segments) => parseSections(readRepoFile(...segments), segments.join('/')))
}

export class RuleNotFoundError extends Error {
  constructor(public readonly ruleName: string, candidates: string[]) {
    super(
      candidates.length > 1
        ? `"${ruleName}" matches ${candidates.length} rules; pass one of these exactly: ${candidates.join(', ')}`
        : `Unknown rule "${ruleName}". Call with ruleName "list" for every rule name.`
    )
  }
}

export function findRule(ruleName: string, sections: RuleSection[]): RuleSection {
  // "CLAUDE.md §Heading" or "CLAUDE.md:Heading" picks one of several same-named headings.
  const qualified = /^(.+?\.md)\s*(?:§|:)\s*(.+)$/.exec(ruleName.trim())
  if (qualified) {
    const [, file, heading] = qualified
    sections = sections.filter((s) => s.source.startsWith(`${file} §`))
    ruleName = heading
  }
  const wanted = LEGACY_NAMES[ruleName] ?? slugify(ruleName)
  const exact = sections.filter((s) => s.rule === wanted)
  if (exact.length === 1) return exact[0]
  const pool = exact.length > 1 ? exact : sections.filter((s) => s.rule.includes(wanted))
  if (pool.length === 1) return pool[0]
  throw new RuleNotFoundError(ruleName, pool.map((s) => s.source))
}

export function getRule(ruleName: string): RuleSection | RuleList {
  const sections = allRuleSections()
  if (ruleName.trim().toLowerCase() === 'list') {
    return { rules: sections.map((s) => ({ rule: s.rule, source: s.source })) }
  }
  return findRule(ruleName, sections)
}

export interface DeprecatedField {
  field: string
  schema: string
  reason: string
  file: string
}

function isDefineTypeArg(node: Node): boolean {
  const parent = node.getParent()
  return !!parent && Node.isCallExpression(parent) && parent.getExpression().getText() === 'defineType'
}

/** The `name` of the defineType that contains this node: the type get_schema knows it by. */
function enclosingTypeName(node: Node): string | undefined {
  for (let current = node.getParent(); current; current = current.getParent()) {
    if (Node.isObjectLiteralExpression(current) && isDefineTypeArg(current)) {
      const name = current.getProperty('name')
      const init = name && Node.isPropertyAssignment(name) ? name.getInitializer() : undefined
      return init && Node.isStringLiteral(init) ? init.getLiteralValue() : undefined
    }
  }
  return undefined
}

/** Pure: every field in one schema file that declares `deprecated: { reason }`. */
export function deprecatedFieldsIn(source: SourceFile, file: string): DeprecatedField[] {
  const found: DeprecatedField[] = []
  source.forEachDescendant((node) => {
    if (!Node.isObjectLiteralExpression(node)) return
    // A deprecated defineType is a deprecated type, not a field.
    if (isDefineTypeArg(node)) return
    const deprecated = node.getProperty('deprecated')
    const name = node.getProperty('name')
    if (!deprecated || !name || !Node.isPropertyAssignment(deprecated) || !Node.isPropertyAssignment(name)) return
    const nameInit = name.getInitializer()
    if (!nameInit || !Node.isStringLiteral(nameInit)) return
    const depInit = deprecated.getInitializer()
    let reason = 'Deprecated.'
    if (depInit && Node.isObjectLiteralExpression(depInit)) {
      const r = depInit.getProperty('reason')
      const rInit = r && Node.isPropertyAssignment(r) ? r.getInitializer() : undefined
      if (rInit && (Node.isStringLiteral(rInit) || Node.isNoSubstitutionTemplateLiteral(rInit))) {
        reason = rInit.getLiteralValue()
      }
    }
    const fallback = file.replace(/^.*\//, '').replace(/\.ts$/, '')
    found.push({ field: nameInit.getLiteralValue(), schema: enclosingTypeName(node) ?? fallback, reason, file })
  })
  return found
}

/** Every field in the Studio schemas that declares `deprecated: { reason }`. */
export function deprecatedFields(): DeprecatedField[] {
  const project = new Project({ useInMemoryFileSystem: false, skipAddingFilesFromTsConfig: true })
  const found: DeprecatedField[] = []
  for (const dir of SCHEMA_DIRS) {
    if (!repoFileExists(...dir)) continue
    for (const entry of listRepoDir(...dir)) {
      if (entry.isDirectory || !entry.name.endsWith('.ts')) continue
      const source = project.addSourceFileAtPath(repoPath(...dir, entry.name))
      found.push(...deprecatedFieldsIn(source, [...dir, entry.name].join('/')))
    }
  }
  return found
}

export interface ValidateFieldResult {
  valid: boolean
  reason?: string
  deprecatedOn?: { schema: string; reason: string; file: string }[]
}

export function validateField(
  fieldName: string,
  schema?: string,
  known: DeprecatedField[] = deprecatedFields()
): ValidateFieldResult {
  const hits = known.filter((d) => d.field === fieldName && (!schema || d.schema === schema))
  if (hits.length === 0) return { valid: true }
  return {
    valid: false,
    reason: hits[0].reason,
    deprecatedOn: hits.map(({ schema: s, reason, file }) => ({ schema: s, reason, file })),
  }
}
