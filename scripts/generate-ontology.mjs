#!/usr/bin/env node
/**
 * generate-ontology.mjs: the content ontology, derived from the code (#197).
 *
 * Reads every schema in apps/studio/schemas/ and every query in apps/web/src/lib/queries.js and
 * writes docs/briefs/data/ontology.json: each type (node), each reference field (edge), and how
 * far that edge gets (tier). Never edit the output by hand.
 *
 *   pnpm generate:ontology    write the file
 *   pnpm validate:ontology    fail if the committed file differs from a fresh generation
 *
 * Tiers:
 *   query-supported  a query in queries.js follows the reference (`->`)
 *   id-only          a query matches on the reference's id but never follows it
 *   schema-only      the field exists; no query uses it
 *   orphaned         no query ever returns the type that holds the field
 * An edge inside a shared object (linkItem, navItem) counts as followed when any query follows it in
 * any place that object is used.
 * Whether a page then shows the data is not derivable here: that is the "displayed" column a person
 * keeps in docs/briefs/sugartown-ontology-map.md.
 *
 * How the tier is measured: the queries are run, with Sanity's own groq-js, against one made-up
 * document per type in which every reference field is filled and labelled. The labels followed are
 * the edges the queries support. Conditions other than `_type` are treated as true, and every branch
 * of coalesce() and select() is taken, so a tier never depends on the made-up values.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { parse, evaluate } from 'groq-js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUTPUT = 'docs/briefs/data/ontology.json'
const SCHEMAS = 'apps/studio/schemas/index.ts'
const QUERIES = 'apps/web/src/lib/queries.js'

/** The real schema objects. define*() return their argument; every other package import is a stub. */
async function loadSchemas() {
  const stub = {
    name: 'stub-packages',
    setup(b) {
      b.onResolve({ filter: /^[^./]/ }, (a) => (a.kind === 'entry-point' ? undefined : { path: a.path, namespace: 'stub' }))
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
        loader: 'js',
        contents: `const any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any })
          module.exports = Object.create(new Proxy({}, { get: (_, k) => (/^define(Type|Field|ArrayMember)$/.test(String(k)) ? (x) => x : k === '__esModule' ? false : any) }))`,
      }))
    },
  }
  const { outputFiles } = await build({
    entryPoints: [resolve(ROOT, SCHEMAS)], bundle: true, write: false, format: 'esm', platform: 'node', jsx: 'automatic', logLevel: 'error', plugins: [stub],
  })
  const mod = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`)
  const types = mod.schemaTypes ?? mod.default
  if (!Array.isArray(types) || types.length < 20) throw new Error(`${SCHEMAS} did not yield the type list`)
  return types
}

const refTargets = (field) => [field.to].flat().filter(Boolean).map((t) => t.type).sort()

/**
 * A filled-in value for one field. `at` is the nearest named type plus the path inside it, so a
 * reference inside a shared object is one edge of that object, not one per document that uses it.
 */
function fill(field, at, types, edges, open, member = false) {
  const { type } = field
  if (type === 'reference') {
    const targets = refTargets(field)
    const id = `${at.owner}.${at.path}`
    const known = edges.get(id)
    if (known) known.to = [...new Set([...known.to, ...targets])].sort()
    else edges.set(id, { from: at.owner, field: at.path, to: targets })
    // In an array, Sanity stores a named member's name as its _type.
    return [{ _type: (member && field.name) || 'reference', _key: 'r', _ref: id }]
  }
  if (type === 'array') return (field.of ?? []).flatMap((m) => fill(m, { ...at, path: `${at.path}[]` }, types, edges, open, true)).filter((v) => v !== undefined)
  if (type === 'block') {
    const marks = (field.marks?.annotations ?? []).map((a) => object(a, a.name ?? a.type, { ...at, path: `${at.path}.markDefs` }, types, edges, open))
    const inline = (field.of ?? []).flatMap((m) => fill(m, { ...at, path: `${at.path}.children` }, types, edges, open))
    return [{ _type: 'block', _key: 'b', style: 'normal', markDefs: marks, children: [{ _type: 'span', _key: 's', text: 'x', marks: [] }, ...inline] }]
  }
  if (type === 'object' || type === 'image' || type === 'file') {
    return [{ ...object(field, field.name ?? type, at, types, edges, open), ...(type === 'object' ? {} : { asset: { _type: 'reference', _ref: 'asset' } }) }]
  }
  if (types.has(type)) {
    if (open.includes(type)) return []
    if (types.get(type).type === 'array') return fill(types.get(type), { owner: type, path: '' }, types, edges, [...open, type])
    return [object(types.get(type), type, { owner: type, path: '' }, types, edges, [...open, type])]
  }
  if (type === 'slug') return [{ _type: 'slug', current: 'x' }]
  if (type === 'boolean') return [true]
  if (type === 'number') return [1]
  return ['x']
}

function object(schema, name, at, types, edges, open) {
  const out = { _type: name, _key: name }
  for (const f of schema.fields ?? []) {
    const path = [at.path, schema.type !== 'document' && at.path && schema.name && at.path.endsWith('.markDefs') ? `${name}.${f.name}` : f.name].filter(Boolean).join('.')
    const values = fill(f, { owner: at.owner, path }, types, edges, open)
    out[f.name] = f.type === 'array' || values.length > 1 ? values : values[0]
  }
  return out
}

/** Keeps `_type` conditions, makes every other condition true. */
function relax(node) {
  if (node.type === 'And' || node.type === 'Or') return { ...node, left: relax(node.left), right: relax(node.right) }
  if (node.type === 'Not') return attributes(node).includes('_type') ? node : { type: 'Value', value: true }
  if (node.type === 'Group') return { ...node, base: relax(node.base) }
  const onType = node.type === 'OpCall' && [node.left, node.right].some((s) => s.type === 'AccessAttribute' && s.name === '_type')
  return onType ? node : { type: 'Value', value: true }
}

/** Rewrites a query so that every reference it could follow is followed. */
function openUp(node, filters) {
  if (Array.isArray(node)) return node.map((n) => openUp(n, filters))
  if (!node || typeof node !== 'object') return node
  const out = Object.fromEntries(Object.entries(node).map(([k, v]) => [k, openUp(v, filters)]))
  if (out.type === 'Filter') {
    const expr = relax(out.expr)
    const names = new Set()
    collectIdUses(node.expr, names)
    if (names.size) filters.push({ names, tree: { type: 'Filter', base: { type: 'Everything' }, expr } })
    return { ...out, expr }
  }
  if (out.type === 'ObjectConditionalSplat') return { ...out, condition: relax(out.condition) }
  if (out.type === 'FuncCall' && out.name === 'coalesce') return { type: 'Array', elements: out.args.map((value) => ({ type: 'ArrayElement', value, isSplat: false })) }
  if (out.type === 'Select') {
    const values = [...out.alternatives.map((a) => a.value), ...(out.fallback ? [out.fallback] : [])]
    return { type: 'Array', elements: values.map((value) => ({ type: 'ArrayElement', value, isSplat: false })) }
  }
  return out
}

const childNodes = (node) => Object.values(node ?? {}).flat().filter((v) => v && typeof v === 'object')
const attributes = (node) => [...(node.type === 'AccessAttribute' ? [node.name] : []), ...childNodes(node).flatMap(attributes)]

/** Field names matched by id in a filter: `series._ref == ^._id`, `$id in categories[]._ref`. */
function collectIdUses(node, names) {
  if (node.type === 'OpCall') {
    for (const side of [node.left, node.right]) {
      const used = attributes(side)
      if (used.includes('_ref')) used.filter((n) => n !== '_ref').forEach((n) => names.add(n))
    }
  }
  childNodes(node).forEach((n) => collectIdUses(n, names))
}

export async function buildOntology() {
  const all = await loadSchemas()
  const types = new Map(all.map((t) => [t.name, t]))
  const edges = new Map()
  const docs = new Map()
  for (const t of all) {
    const value = object(t, t.name, { owner: t.name, path: '' }, types, edges, [t.name])
    if (t.type === 'document') docs.set(t.name, { ...value, _id: t.name })
  }

  const queries = Object.entries(await import(pathToFileURL(resolve(ROOT, QUERIES)).href))
    .filter(([, v]) => typeof v === 'string' && /^\s*[*{]/.test(v))
  if (queries.length < 20) throw new Error(`${QUERIES} yielded only ${queries.length} queries`)
  const contentTypes = types.get('archivePage').fields.find((f) => f.name === 'contentTypes').options.list.map((o) => o.value ?? o)
  const params = { contentTypes, slug: 'x', version: 'x', taxonomyId: 'x' }

  const followed = new Set()
  const reached = new Set()
  const idMatched = new Set()
  for (const [name, source] of queries) {
    const filters = []
    let tree
    try { tree = openUp(parse(source, { params }), filters) } catch (e) { throw new Error(`${name}: ${e.message}`) }
    for (const f of filters) {
      const selected = await (await evaluate(f.tree, { dataset: [...docs.values()], params })).get()
      for (const d of selected) for (const n of f.names) idMatched.add(`${d._type}.${n}`)
    }
    // Once per type, with that type first so a `[0]` cannot hide the others. Each run also resolves a
    // reference that allows several types to a different one of them.
    for (const [run, [type, doc]] of [...docs].entries()) {
      const rest = [...docs.values()].filter((d) => d !== doc)
      const dataset = [doc, ...rest]
      const dereference = async ({ _ref }) => {
        const edge = edges.get(_ref)
        if (!edge) return null
        followed.add(_ref)
        edge.to.forEach((t) => reached.add(t))
        return docs.get(edge.to[run % edge.to.length]) ?? null
      }
      await (await evaluate(tree, { dataset, params, dereference })).get()
      const own = await (await evaluate(tree, { dataset: [doc], params, dereference })).get()
      if (hasContent(own)) reached.add(type)
    }
  }

  const holders = usage(all, types)
  const tier = (id, e) => {
    if (followed.has(id)) return 'query-supported'
    if (idMatched.has(id.replace(/\[\]$/, ''))) return 'id-only'
    const owners = types.get(e.from).type === 'document' ? [e.from] : holders.get(e.from) ?? []
    return owners.some((o) => reached.has(o)) ? 'schema-only' : 'orphaned'
  }
  return {
    note: 'GENERATED by scripts/generate-ontology.mjs (pnpm generate:ontology). Do not edit. Human view: docs/briefs/sugartown-ontology-map.md',
    tiers: {
      'query-supported': 'A query in queries.js follows the reference.',
      'id-only': 'A query matches on the reference id but never follows it.',
      'schema-only': 'The field exists; no query in queries.js uses it.',
      orphaned: 'No query in queries.js returns a document that holds this field.',
    },
    nodes: all
      .map((t) => ({ name: t.name, title: t.title ?? t.name, kind: t.type === 'document' ? 'document' : 'object', ...(t.type === 'document' ? { queried: reached.has(t.name) } : { usedBy: holders.get(t.name) ?? [] }) }))
      .sort(by('name')),
    edges: [...edges].map(([id, e]) => ({ id, from: e.from, field: e.field, to: e.to, tier: tier(id, e) })).sort(by('id')),
  }
}

// Plain character order: localeCompare can differ between this machine and CI.
const by = (key) => (a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0)

const hasContent = (v) => (Array.isArray(v) ? v.length > 0 : v && typeof v === 'object' ? ('_id' in v || '_type' in v || 'slug' in v ? true : Object.values(v).some(hasContent)) : false)

/** For each object type, the document types that hold it, through any depth of other objects. */
function usage(all, types) {
  const out = new Map()
  const visit = (field, doc, seen) => {
    if (types.has(field.type) && !seen.has(field.type)) {
      seen.add(field.type)
      if (!out.has(field.type)) out.set(field.type, new Set())
      out.get(field.type).add(doc)
      visit({ ...types.get(field.type), type: 'object' }, doc, seen)
    }
    for (const f of [...(field.fields ?? []), ...(field.of ?? []), ...(field.marks?.annotations ?? [])]) visit(f, doc, seen)
  }
  for (const t of all.filter((t) => t.type === 'document')) visit({ ...t, type: 'object' }, t.name, new Set())
  return new Map([...out].map(([k, v]) => [k, [...v].sort()]))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const fresh = JSON.stringify(await buildOntology(), null, 2) + '\n'
  const path = resolve(ROOT, OUTPUT)
  if (!process.argv.includes('--check')) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, fresh)
    const { nodes, edges } = JSON.parse(fresh)
    console.log(`✅  ontology: ${nodes.length} types, ${edges.length} reference fields → ${OUTPUT}`)
  } else {
    let committed = ''
    try { committed = readFileSync(path, 'utf8') } catch { /* missing file reads as fully out of date */ }
    if (committed === fresh) console.log('✅  ontology: the committed file matches the schemas and queries')
    else {
      const [a, b] = [committed, fresh].map((t) => { try { return new Map([...JSON.parse(t).nodes.map((n) => [`type ${n.name}`, JSON.stringify(n)]), ...JSON.parse(t).edges.map((e) => [e.id, `${e.to.join('|')} (${e.tier})`])]) } catch { return new Map() } })
      console.error(`❌  ontology: ${OUTPUT} is out of date`)
      for (const k of new Set([...a.keys(), ...b.keys()])) if (a.get(k) !== b.get(k)) console.error(`   ${k}\n     - ${a.get(k) ?? 'absent'}\n     + ${b.get(k) ?? 'absent'}`)
      console.error('   Fix: run `pnpm generate:ontology` and commit the file.')
      process.exit(1)
    }
  }
}
