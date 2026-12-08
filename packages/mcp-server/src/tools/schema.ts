import { Node, Project, type ObjectLiteralExpression, type SourceFile } from 'ts-morph'
import { z } from 'zod'
import { listRepoDir, repoFileExists } from '../lib/file-reader.js'
import { repoPath } from '../lib/repo-root.js'

// Every folder that registers Sanity types. Types are found by their `name`, not their filename
// (#330 G3: v1 read documents/ only, by filename).
const SCHEMA_DIRS = [
  ['apps', 'studio', 'schemas', 'documents'],
  ['apps', 'studio', 'schemas', 'objects'],
  ['apps', 'studio', 'schemas', 'sections'],
]
const MAX_DEPTH = 8

export const getSchemaInputSchema = {
  docType: z
    .string()
    .describe('Sanity type name: a document ("article"), object ("linkItem") or section ("textSection") type'),
}

export interface ValidationCall {
  method: string
  args: string[]
}

export interface SchemaField {
  name: string
  title?: string
  type: string
  description?: string
  group?: string
  fieldset?: string
  hidden?: string
  deprecatedReason?: string
  required: boolean
  hasCustomValidation: boolean
  validation: ValidationCall[]
  arrayOf?: string[]
  fields?: SchemaField[]
  unparsed?: boolean
  /** Source text of a field that could not be resolved to an object, so the gap is visible. */
  unparsedSource?: string
}

export interface SchemaResult {
  docType: string
  kind: 'document' | 'object' | 'section'
  file: string
  title?: string
  type: string
  fields: SchemaField[]
  arrayOf?: string[]
}

interface TypeLocation {
  name: string
  kind: SchemaResult['kind']
  file: string[]
}

const KIND_BY_DIR: Record<string, SchemaResult['kind']> = { documents: 'document', objects: 'object', sections: 'section' }

function newProject(): Project {
  return new Project({ useInMemoryFileSystem: false, skipAddingFilesFromTsConfig: true })
}

function addSchemaFile(project: Project, segments: string[]): SourceFile {
  const source = project.addSourceFileAtPath(repoPath(...segments))
  project.resolveSourceFileDependencies()
  return source
}

/** Follows identifiers, imports, `as`/parentheses and define*() wrappers to the expression they stand for. */
function resolveExpr(node: Node, depth = 0): Node {
  if (depth > MAX_DEPTH) return node
  if (Node.isIdentifier(node)) {
    for (const def of node.getDefinitionNodes()) {
      if (Node.isVariableDeclaration(def)) {
        const init = def.getInitializer()
        if (init) return resolveExpr(init, depth + 1)
      }
    }
    return node
  }
  if (Node.isAsExpression(node) || Node.isParenthesizedExpression(node) || Node.isSatisfiesExpression(node)) {
    return resolveExpr(node.getExpression(), depth + 1)
  }
  if (Node.isCallExpression(node) && /^define(Type|Field|ArrayMember)$/.test(node.getExpression().getText())) {
    const arg = node.getArguments()[0]
    if (arg) return resolveExpr(arg, depth + 1)
  }
  return node
}

/** Own properties plus spread-in ones (`{...tldrField, fieldset: 'tldr'}`); own properties win. */
function flatProps(obj: ObjectLiteralExpression, depth = 0): Map<string, Node> {
  const props = new Map<string, Node>()
  for (const p of obj.getProperties()) {
    if (Node.isSpreadAssignment(p) && depth < MAX_DEPTH) {
      const target = resolveExpr(p.getExpression())
      if (Node.isObjectLiteralExpression(target)) {
        for (const [k, v] of flatProps(target, depth + 1)) props.set(k, v)
      }
    } else if (Node.isPropertyAssignment(p)) {
      const init = p.getInitializer()
      if (init) props.set(p.getName(), init)
    }
  }
  return props
}

function asString(node: Node | undefined): string | undefined {
  if (!node) return undefined
  const value = resolveExpr(node)
  if (Node.isStringLiteral(value) || Node.isNoSubstitutionTemplateLiteral(value)) return value.getLiteralText()
  if (Node.isTrueLiteral(value) || Node.isFalseLiteral(value) || Node.isNumericLiteral(value)) return value.getText()
  return node.getText()
}

/** Array elements, with `...spread` and identifier arrays expanded. */
function arrayElements(node: Node | undefined, depth = 0): Node[] | undefined {
  if (!node || depth > MAX_DEPTH) return undefined
  const value = resolveExpr(node)
  if (!Node.isArrayLiteralExpression(value)) return undefined
  return value.getElements().flatMap((el) => {
    if (Node.isSpreadElement(el)) return arrayElements(el.getExpression(), depth + 1) ?? [el]
    return [el]
  })
}

/** Walks a `(Rule) => Rule.required().max(60).error('...')`-shaped validation chain. */
function parseValidationChain(node: Node | undefined): { calls: ValidationCall[]; hasCustom: boolean } {
  if (!node || !Node.isArrowFunction(node)) return { calls: [], hasCustom: false }
  const body = node.getBody()
  let current: Node | undefined = Node.isCallExpression(body)
    ? body
    : body.getFirstDescendant((d) => Node.isCallExpression(d))

  const chain: Node[] = []
  while (current && Node.isCallExpression(current)) {
    chain.unshift(current)
    const callee = current.getExpression()
    current = Node.isPropertyAccessExpression(callee) ? callee.getExpression() : undefined
  }

  const calls: ValidationCall[] = []
  let hasCustom = false
  for (const call of chain) {
    if (!Node.isCallExpression(call)) continue
    const callee = call.getExpression()
    const method = Node.isPropertyAccessExpression(callee) ? callee.getName() : callee.getText()
    if (method === 'custom') hasCustom = true
    const args = call.getArguments().map((a) => {
      const v = resolveExpr(a)
      if (Node.isStringLiteral(v) || Node.isNoSubstitutionTemplateLiteral(v)) return v.getLiteralText()
      if (Node.isNumericLiteral(v)) return v.getText()
      return '<expr>'
    })
    calls.push({ method, args })
  }
  return { calls, hasCustom }
}

function parseArrayOf(node: Node | undefined): string[] | undefined {
  const elements = arrayElements(node)
  if (!elements) return node ? ['<expr>'] : undefined
  const types = elements
    .map((el) => resolveExpr(el))
    .map((el) => (Node.isObjectLiteralExpression(el) ? asString(flatProps(el).get('type')) : undefined))
    .filter((t): t is string => !!t)
  return types.length > 0 ? types : undefined
}

function unparsedField(el: Node): SchemaField {
  return {
    name: '<unparsed>',
    type: '<unparsed>',
    required: false,
    hasCustomValidation: false,
    validation: [],
    unparsed: true,
    unparsedSource: el.getText().slice(0, 120),
  }
}

function parseFields(node: Node | undefined): SchemaField[] | undefined {
  const elements = arrayElements(node)
  if (!elements) return undefined
  return elements.map((el) => {
    const value = resolveExpr(el)
    return Node.isObjectLiteralExpression(value) ? parseFieldObject(value) : unparsedField(el)
  })
}

function parseFieldObject(obj: ObjectLiteralExpression): SchemaField {
  const props = flatProps(obj)
  const { calls, hasCustom } = parseValidationChain(props.get('validation'))
  const deprecated = props.get('deprecated') ? resolveExpr(props.get('deprecated')!) : undefined

  const field: SchemaField = {
    name: asString(props.get('name')) ?? '<unnamed>',
    title: asString(props.get('title')),
    type: asString(props.get('type')) ?? '<unknown>',
    description: asString(props.get('description')),
    group: asString(props.get('group')),
    fieldset: asString(props.get('fieldset')),
    hidden: asString(props.get('hidden')),
    deprecatedReason:
      deprecated && Node.isObjectLiteralExpression(deprecated) ? asString(flatProps(deprecated).get('reason')) : undefined,
    required: calls.some((c) => c.method === 'required'),
    hasCustomValidation: hasCustom,
    validation: calls,
  }

  const arrayOf = parseArrayOf(props.get('of'))
  if (arrayOf) field.arrayOf = arrayOf
  const nested = parseFields(props.get('fields'))
  if (nested) field.fields = nested
  return field
}

/** Finds every `defineType({ name })` in the schema folders. */
export function listTypes(): TypeLocation[] {
  const project = newProject()
  const types: TypeLocation[] = []
  for (const dir of SCHEMA_DIRS) {
    if (!repoFileExists(...dir)) continue
    const kind = KIND_BY_DIR[dir[dir.length - 1]]
    for (const entry of listRepoDir(...dir)) {
      if (entry.isDirectory || !entry.name.endsWith('.ts')) continue
      const source = project.addSourceFileAtPath(repoPath(...dir, entry.name))
      source.forEachDescendant((node) => {
        if (!Node.isCallExpression(node) || node.getExpression().getText() !== 'defineType') return
        const arg = node.getArguments()[0]
        if (!arg || !Node.isObjectLiteralExpression(arg)) return
        const nameProp = arg.getProperty('name')
        const init = nameProp && Node.isPropertyAssignment(nameProp) ? nameProp.getInitializer() : undefined
        if (init && Node.isStringLiteral(init)) types.push({ name: init.getLiteralText(), kind, file: [...dir, entry.name] })
      })
    }
  }
  return types.sort((a, b) => a.name.localeCompare(b.name))
}

/** Document type names, kept for the startup check in index.ts. */
export function listDocTypes(): string[] {
  return listTypes()
    .filter((t) => t.kind === 'document')
    .map((t) => t.name)
}

export class DocTypeNotFoundError extends Error {
  constructor(public readonly docType: string, public readonly validTypes: string[]) {
    super(`Unknown type "${docType}". Valid types: ${validTypes.join(', ')}`)
  }
}

export function getSchema(docType: string): SchemaResult {
  const types = listTypes()
  const location = types.find((t) => t.name === docType)
  if (!location) throw new DocTypeNotFoundError(docType, types.map((t) => t.name))

  const project = newProject()
  const source = addSchemaFile(project, location.file)
  let typeObj: ObjectLiteralExpression | undefined
  source.forEachDescendant((node, traversal) => {
    if (!Node.isCallExpression(node) || node.getExpression().getText() !== 'defineType') return
    const arg = node.getArguments()[0]
    if (arg && Node.isObjectLiteralExpression(arg) && asString(flatProps(arg).get('name')) === docType) {
      typeObj = arg
      traversal.stop()
    }
  })
  if (!typeObj) throw new Error(`Found "${docType}" in ${location.file.join('/')} but could not parse its defineType(...) call.`)

  const props = flatProps(typeObj)
  const result: SchemaResult = {
    docType,
    kind: location.kind,
    file: location.file.join('/'),
    title: asString(props.get('title')),
    type: asString(props.get('type')) ?? 'document',
    fields: parseFields(props.get('fields')) ?? [],
  }
  const arrayOf = parseArrayOf(props.get('of'))
  if (arrayOf) result.arrayOf = arrayOf
  return result
}
