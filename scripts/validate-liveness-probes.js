#!/usr/bin/env node
/**
 * validate-liveness-probes.js — does each gate actually FIRE?
 *
 * ST-95's rebuild of the "liveness" idea SUG-284 removed on 2026-08-15
 * (`docs/reviews/post-mortem/2026-08-15-governance-layer-buildup-and-unwind.md`
 * §7, item 1). Deliberately NOT a revival of the old
 * `zArchive/2026-08-sug284-governance-layer/scripts/validate-enforcement-liveness.js`
 * — that file grew to 25 probes plus a control register, a coverage tally, and
 * a generated index with zero consumers. This is the minimal version: probes
 * only, nothing else. No `nextRead` dates, no register row, no published count.
 *
 * The mechanism is unchanged, because the mechanism was never the problem —
 * the machinery built around it was. For each gate: run it clean (must exit
 * 0), introduce a deliberate violation, run it again (must exit non-zero). A
 * gate that stays green against known-bad input is inert, whatever its
 * configuration says. Wiring is a property of configuration; liveness is a
 * property of behaviour, and the only way to check behaviour is to exercise
 * it.
 *
 * Seven probes chosen 2026-08-21, plus validate:contrast added 2026-10-13 (#160) (`docs/backlog/ST-95-liveness-probes-only.md`
 * §Scope) — all local/file-based, no production-data risk. Three gates
 * considered and excluded, with reasons, live in that doc: Chromatic
 * (deliberately non-blocking today, SUG-263), the Storybook frozen-globals
 * convention (no exit code, not a scripted validator), and the deleted root
 * `validate-tokens.js` (INC-004, nothing left to probe).
 *
 * Five Sanity-backed validators (urls, filters, taxonomy, content, schema-parity) judge
 * data fetched at run time, so they cannot be probed by breaking a repo file (SUG-269, #93).
 * Each one's judging logic is a pure function in a `lib/*-rules.cjs` module that the
 * validator itself imports; `ruleProbe` feeds that same function a clean and a broken
 * fixture. Some findings are warning-level in the validator (exit 0); those probes prove
 * the rule reports them, not the exit code.
 *
 * Usage:
 *   pnpm validate:liveness-probes
 *
 * Exit codes:
 *   0 — every probed gate failed its deliberate violation (i.e. every gate is live)
 *   1 — at least one gate stayed green against a known-bad input, or a probe errored
 */

import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import { spawnSync } from 'child_process'
import { createRequire } from 'module'
import { requiredSections, requiredSubsections } from './check-epic-doc.js'
import { judgeCoverage } from './check-reviewed-trailer.js'
import { summariseReview } from '../apps/web/scripts/stats/code-health.js'
import { judgeCeiling } from './check-audit-ceiling.js'
import { judgeBundle } from './check-bundle-budget.js'
import { runKnip, flattenKnip } from './check-knip.js'
import { judgeTraffic } from './check-traffic.js'
import { summariseDay } from '../apps/web/scripts/stats/traffic.js'
import { draftsFrom, updateFailing } from '../apps/web/scripts/stats/perf-audits.js'
import { staleStamp } from '../apps/studio/functions/stamp-ai-image/stamp-record.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

// ─── Cleanup stack ───────────────────────────────────────────────────────────
// Every mutation pushes its undo here. Runs in `finally` and on signals, so an
// interrupted run does not leave a violation behind in the working tree.

const cleanups = []

function cleanupAll() {
  while (cleanups.length) {
    const undo = cleanups.pop()
    try {
      undo()
    } catch (err) {
      console.error(`   ⚠️   cleanup failed: ${err.message}`)
    }
  }
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    cleanupAll()
    process.exit(130)
  })
}

/** Create a temp file, registering its removal. Creates parent dirs as needed. */
function tempFile(relPath, contents) {
  const full = resolve(ROOT, relPath)
  const dir = dirname(full)
  const dirExisted = existsSync(dir)
  mkdirSync(dir, { recursive: true })
  writeFileSync(full, contents, 'utf8')
  cleanups.push(() => {
    rmSync(full, { force: true })
    // Only remove the directory if this probe created it.
    if (!dirExisted) rmSync(dir, { recursive: true, force: true })
  })
  return full
}

/**
 * Mutate an existing tracked file, registering byte-exact restoration.
 *
 * Throws when the transform is a no-op. Without this, a stale needle writes
 * the file back byte-identical, the gate runs on a clean tree and exits 0,
 * and the harness reports the GATE as inert — when the truth is the PROBE's
 * needle went stale. That misattribution invites a future session to weaken
 * a gate that was working fine. Fail loudly as an invalid probe instead.
 */
function mutateFile(relPath, transform) {
  const full = resolve(ROOT, relPath)
  const original = readFileSync(full, 'utf8')
  const mutated = transform(original)
  if (mutated === original) {
    throw new Error(
      `probe transform was a no-op on ${relPath} — the injection needle is stale, ` +
        `so this probe would prove nothing. Fix the probe, not the gate.`
    )
  }
  cleanups.push(() => writeFileSync(full, original, 'utf8'))
  writeFileSync(full, mutated, 'utf8')
  return full
}

/** Run a command, returning its exit code and combined output. */
function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    cwd: opts.cwd || ROOT,
    encoding: 'utf8',
    env: { ...process.env, ...(opts.env || {}) },
    maxBuffer: 32 * 1024 * 1024,
  })
  return { code: res.status ?? 1, out: `${res.stdout || ''}${res.stderr || ''}` }
}

/**
 * Standard probe: run the gate clean, then run it against a deliberate violation.
 *
 * The control run is not ceremony. Without it, "the gate exited non-zero" is
 * indistinguishable from "the gate never ran" — a probe invoking a script that
 * does not exist at that path would also exit non-zero, and read as detection
 * rather than as a broken invocation. So: clean run MUST exit 0 (the gate
 * works and the invocation is real), and the violating run MUST exit non-zero
 * (the gate detects the violation). Anything else is an invalid probe,
 * reported as an error rather than a pass.
 */
function gateProbe({ cmd, args, breakIt, success }) {
  const control = run(cmd, args)
  if (control.code !== 0) {
    return {
      live: false,
      invalid: true,
      detail:
        `control run failed — \`${cmd} ${args.join(' ')}\` exits ${control.code} on a CLEAN tree, ` +
        `so this probe cannot distinguish a live gate from a broken invocation. ` +
        `Output: ${control.out.trim().slice(-300)}`,
    }
  }
  breakIt()
  const violated = run(cmd, args)
  return {
    live: violated.code !== 0,
    detail: violated.code !== 0 ? success : violated.out.trim().slice(-400),
    out: violated.out,
  }
}

/**
 * Rule probe, for validators that judge remote Sanity data (SUG-269, #93).
 *
 * Those validators cannot be probed by breaking a repo file: failing them means
 * writing bad data to the production dataset. Their judging logic is a pure
 * function in apps/web/scripts/lib/*.cjs, which the validator itself imports.
 * This feeds that same function a clean fixture (must report nothing: the
 * control) and a broken one (must report a finding). Same contract as gateProbe:
 * a failing control makes the probe invalid, not passed.
 */
function ruleProbe({ judge, clean, broken, fires, success }) {
  const control = judge(clean)
  if (fires(control)) {
    return {
      live: false,
      invalid: true,
      detail: 'control run reported a finding on the CLEAN fixture, so this probe cannot tell a live rule from a noisy one',
    }
  }
  const violated = judge(broken)
  return {
    live: fires(violated),
    detail: fires(violated) ? success : 'the rule reported nothing on a known-bad fixture',
  }
}

const requireCjs = createRequire(import.meta.url)

// ─── Architectural boundary probes (INC-011 / SUG-254) ───────────────────────
//
// One probe per enforced scope, generated from the same SCOPES map the ESLint
// configs consume — so a scope added there without a probe is impossible, and
// a probe cannot drift from the rule it claims to test. This is the gate with
// direct incident history: four rules declared, none firing, for 176 days
// while reporting green.

const { SCOPES, patternsFor } = createRequire(import.meta.url)(
  resolve(ROOT, 'packages/eslint-config/boundary-rules.js')
)

/** A concrete import specifier that the given no-restricted-imports group forbids. */
function specimenFor(group) {
  const SPECIMENS = {
    '**/apps/**': '../../apps/web/src/main',
    '**/apps/studio/**': '../../apps/studio/schemas/index',
    '**/packages/design-system/**': '../../packages/design-system/src/index',
    '@sugartown/design-system': '@sugartown/design-system',
    '@sanity/**': '@sanity/client',
    sanity: 'sanity',
    groq: 'groq',
  }
  const hit = group.find((g) => g in SPECIMENS)
  if (!hit) {
    throw new Error(
      `no specimen import known for group [${group.join(', ')}] — add one to SPECIMENS ` +
        `so this rule is actually exercised rather than silently skipped`
    )
  }
  return SPECIMENS[hit]
}

// Each scope's real lint invocation, run through pnpm --filter (not turbo), so
// no cache can replay a pass computed before the probe existed.
const BOUNDARY_SCOPE_META = {
  'packages/design-system': { pkg: '@sugartown/design-system', probe: 'src/__liveness_boundary_probe__.ts' },
  'packages/mcp-server': { pkg: '@sugartown/mcp-server', probe: 'src/__liveness_boundary_probe__.ts' },
  'packages/storybook-docs': { pkg: '@sugartown/storybook-docs', probe: 'src/__liveness_boundary_probe__.ts' },
  // Two probes: apps/web lints `.js`/`.jsx` and `.ts`/`.tsx` through separate
  // parsers, and the TS files went unlinted until SUG-258 (#86).
  'apps/web': {
    pkg: 'web',
    probe: ['src/__liveness_boundary_probe__.js', 'src/__liveness_boundary_probe__.tsx'],
  },
}

const BOUNDARY_PROBES = Object.keys(SCOPES).flatMap((scope) => {
  const meta = BOUNDARY_SCOPE_META[scope]
  const files = meta ? [meta.probe].flat() : [undefined]
  return files.map((file) => boundaryProbe(scope, meta, file, files.length > 1))
})

function boundaryProbe(scope, meta, file, labelFile) {
  const patterns = patternsFor(scope)
  return {
    gate: labelFile ? `boundary: ${scope} (${file.split('.').pop()})` : `boundary: ${scope}`,
    why: `every boundary rule for ${scope} must reject a forbidden import (INC-011)`,
    run() {
      if (!meta) {
        return {
          live: false,
          invalid: true,
          detail:
            `scope "${scope}" is in SCOPES but has no entry in BOUNDARY_SCOPE_META, ` +
            `so its rules are unprobed. Add one — an enforced scope with no liveness ` +
            `probe is the state this harness exists to prevent.`,
        }
      }
      const result = gateProbe({
        cmd: 'pnpm',
        args: ['--filter', meta.pkg, 'lint'],
        success: `all ${patterns.length} rule(s) fired`,
        breakIt: () =>
          tempFile(
            `${scope}/${file}`,
            patterns.map((p) => `import '${specimenFor(p.group)}'\n`).join('') +
              'export const probe = 1\n'
          ),
      })
      if (result.invalid || !result.live) return result

      // Exit code alone proves *a* rule fired, not that each one did — the
      // check that would have caught ESLint's last-wins override merge
      // silently dropping one rule while another on the same file kept
      // working. Normalise punctuation: ESLint's stylish formatter strips the
      // trailing period from a rule message, so a naive substring match never
      // hits and every rule reads as silent.
      const norm = (s) => s.replace(/\s+/g, ' ').replace(/\.\s*$/, '').trim()
      const reported = norm(result.out || '')
      const missing = patterns.filter((p) => !reported.includes(norm(p.message)))
      if (missing.length) {
        return {
          live: false,
          detail:
            `lint failed, but ${missing.length} of ${patterns.length} rule(s) never reported. ` +
            `Silent: ${missing.map((p) => JSON.stringify(p.message.slice(0, 60))).join(', ')}. ` +
            `A scope where some rules fire and others vanish is partial enforcement, not ` +
            `enforcement.`,
        }
      }
      return { live: true, detail: `all ${patterns.length} rule(s) fired` }
    },
  }
}

// ─── Probes ──────────────────────────────────────────────────────────────────
//
// Each probe: { gate, why, run() -> { live, detail, invalid? } }
//
// `live: true`  — the gate failed its deliberate violation, as it should
// `live: false` — the gate stayed green: it is inert. This is the signal.
// `invalid`     — the probe itself is broken; never counted as a pass
//
// Invocations match how the gate is actually run by `.husky/pre-commit`
// (tokens, tokens:strict, style-mirror, dead-refs, css-names — all five are
// pre-commit-only today, not a CI step; see ST-95's Scope note on that gap)
// or `.github/workflows/ci.yml` (`pnpm lint`, which also covers the boundary
// probes above).

const EPIC_PROBE_DOC = 'scripts/__liveness_probe_epic__.md'

/** A complete epic doc: one filled section per [REQUIRED] template heading. */
function completeEpicDoc(visual) {
  const lines = ['---', `**Visual:** ${visual}`]
  if (visual === 'yes') lines.push('**Vspec:** `docs/drafts/LIVENESS-probe.vspec.html`')
  lines.push('---', '', '# LIVENESS-PROBE — probe epic', '')
  for (const name of requiredSections()) lines.push(`## ${name}`, '', 'Probe content.', '')
  return lines.join('\n')
}

/** A complete close-out: every close-out section and subsection from the template, filled. */
function completeCloseOutDoc() {
  const lines = ['# LIVENESS-PROBE — probe close-out', '']
  for (const [name, subs] of requiredSubsections()) {
    lines.push(`## ${name}`, '')
    if (subs.length === 0) lines.push('Probe content.', '')
    for (const sub of subs) {
      lines.push(`### ${sub}`, '')
      if (sub.toLowerCase() === 'follow-ups') {
        lines.push('| Follow-up | Kind | Where it went |', '|---|---|---|', '| probe item | implementation | #1 |', '')
      } else lines.push('Probe content.', '')
    }
  }
  return lines.join('\n')
}

// validate:urls — apps/web/scripts/lib/urls-rules.js (an ES module since #354; loaded below with the filters rules)
function urlsProbes() {
  const emptyData = {
    pages: [], articles: [], caseStudies: [], nodes: [], releaseNotes: [], archivePages: [],
    pagesNoSlug: [], articlesNoSlug: [], caseStudiesNoSlug: [], nodesNoSlug: [], releaseNotesNoSlug: [],
    navItems: [],
  }
  const doc = (_id, slug) => ({ _id, _type: 'page', title: _id, slug })
  const judge = (data) => loaded(urlsRulesModule).judgeUrls(data)
  const clean = { ...emptyData, pages: [doc('a', 'about'), doc('b', 'contact')] }
  return [
    {
      gate: 'validate:urls (duplicate URL)',
      why: 'two documents resolving to one canonical path must be reported as an error (exit 1)',
      run: () =>
        ruleProbe({
          judge, clean,
          broken: { ...emptyData, pages: [doc('a', 'about'), doc('b', 'about')] },
          fires: (r) => r.errors > 0 && r.duplicates.length > 0,
          success: 'reported the duplicate canonical URL',
        }),
    },
    {
      gate: 'validate:urls (reserved slug)',
      why: 'a page slug that shadows an archive route must be reported as an error (exit 1)',
      run: () =>
        ruleProbe({
          judge, clean,
          broken: { ...emptyData, pages: [doc('a', 'articles')] },
          fires: (r) => r.errors > 0 && r.reservedCollisions.length > 0,
          success: 'reported the reserved-namespace collision',
        }),
    },
    {
      // A missing slug is a WARNING in validate-urls.js (exit 0), by design and unchanged by
      // this epic. The probe proves the rule reports it; it cannot prove the exit code.
      gate: 'validate:urls (missing slug)',
      why: 'a published document with no slug must be reported (warning-level, exits 0)',
      run: () =>
        ruleProbe({
          judge, clean,
          broken: { ...emptyData, pagesNoSlug: [{ _id: 'x', _type: 'page', title: 'No slug' }] },
          fires: (r) => r.missingSlug.length > 0,
          success: 'reported the missing slug',
        }),
    },
    {
      // Nav items reach judgeUrls already resolved by the live resolveNavLink (#23). The clean
      // side uses a code-routed path, so it also proves routes.js accepts those. Warning-level.
      gate: 'validate:urls (nav link)',
      why: 'a nav item that resolves to no URL must be reported (warning-level, exits 0)',
      run: () => {
        const nav = (url) => [{ title: 'Primary', items: [{ label: 'Item', url, children: [] }] }]
        return ruleProbe({
          judge,
          clean: { ...clean, navItems: nav('/platform/governance') },
          broken: { ...clean, navItems: nav(null) },
          fires: (r) => r.navWarnings.length > 0,
          success: 'reported the nav item with no URL',
        })
      },
    },
  ]
}

// validate:filters — apps/web/scripts/lib/filters-rules.js
// An ES module since #216: it imports the app's own src/lib/filterModel.js, so it is
// loaded with import(), not requireCjs. A load failure is held and thrown inside each
// probe's run, so it is reported as a failing probe rather than crashing the runner.
const loadModule = (path) => import(pathToFileURL(resolve(ROOT, path)).href).catch((err) => ({ __loadError: err }))
const filtersRulesModule = await loadModule('apps/web/scripts/lib/filters-rules.js')
const appFilterModelModule = await loadModule('apps/web/src/lib/filterModel.js')
const appQueriesModule = await loadModule('apps/web/src/lib/queries.js')
const urlsRulesModule = await loadModule('apps/web/scripts/lib/urls-rules.js')
const graphRulesModule = await loadModule('apps/web/scripts/lib/graph-rules.js')
const loaded = (mod) => {
  if (mod.__loadError) throw mod.__loadError
  return mod
}

// validate:links and validate:graph-agreement (ST-321 S5, S6) — apps/web/scripts/lib/graph-rules.js
function graphProbes() {
  const graph = {
    generatedAt: '2026-12-01T00:00:00Z',
    nodes: [
      { id: 'item:node:a', type: 'item', href: '/nodes/a' },
      { id: 'category:c', type: 'category', href: '/categories/c' },
    ],
    edges: [{ source: 'item:node:a', target: 'category:c', kind: 'membership' }],
  }
  const item = (over = {}) => ({ _id: 'a', _type: 'node', slug: 'a', _updatedAt: '2026-11-01T00:00:00Z', projects: [], categories: ['c'], tags: [], ...over })
  const taxonomy = [{ _id: 'c', _type: 'category', slug: 'c', referencedBy: ['a'] }]
  const links = (data) => loaded(graphRulesModule).judgeLinks(data)
  const agree = (data) => loaded(graphRulesModule).judgeAgreement(data)
  const cleanLinks = { graph, taxonomy, glossary: [{ _id: 't', slug: 'term' }], allowlist: [] }
  return [
    {
      gate: 'validate:links (orphan)',
      why: 'a taxonomy page that no published content references must be reported (exit 1)',
      run: () =>
        ruleProbe({
          judge: links, clean: cleanLinks,
          broken: { ...cleanLinks, taxonomy: [{ ...taxonomy[0], referencedBy: [] }] },
          fires: (r) => r.orphans.length > 0,
          success: 'reported the orphaned category',
        }),
    },
    {
      gate: 'validate:links (dead link)',
      why: 'a graph node linking to a path no route serves must be reported (exit 1)',
      run: () =>
        ruleProbe({
          judge: links, clean: cleanLinks,
          broken: { ...cleanLinks, graph: { ...graph, nodes: [...graph.nodes, { id: 'item:node:x', type: 'item', href: '/no-such-route/x' }] } },
          fires: (r) => r.deadLinks.length > 0,
          success: 'reported the link to a missing route',
        }),
    },
    {
      gate: 'validate:links (stale allowlist)',
      why: 'an allowlisted orphan that content now references must be reported, so the baseline only shrinks (warning, exit 0, #552)',
      run: () =>
        ruleProbe({
          judge: links, clean: cleanLinks,
          broken: { ...cleanLinks, allowlist: [{ kind: 'category', slug: 'c' }] },
          fires: (r) => r.staleAllowlist.length > 0 && r.errors === 0,
          success: 'reported the stale allowlist entry',
        }),
    },
    {
      gate: 'validate:graph-agreement (edge with no content reference)',
      why: 'a graph edge that no published content backs must be reported (exit 1)',
      run: () =>
        ruleProbe({
          judge: agree, clean: { graph, items: [item()] },
          broken: { graph, items: [item({ categories: [] })] },
          fires: (r) => r.errors > 0 && r.extraEdges.length > 0,
          success: 'reported the unbacked edge',
        }),
    },
    {
      gate: 'validate:graph-agreement (content reference with no edge)',
      why: 'a taxonomy reference in content that the graph has no edge for must be reported (exit 1)',
      run: () =>
        ruleProbe({
          judge: agree, clean: { graph, items: [item()] },
          broken: { graph, items: [item({ tags: ['t'] })] },
          fires: (r) => r.errors > 0 && r.missingEdges.length > 0,
          success: 'reported the missing edge',
        }),
    },
  ]
}

function filtersProbes() {
  const rules = () => loaded(filtersRulesModule)
  const archive = { _id: 'ap1', title: 'Articles', slug: 'articles', contentTypes: ['article'], filterConfig: { facets: [] } }
  return [
    {
      gate: 'validate:filters (null archivePage)',
      why: 'an archive route with no archivePage document must fail the filter model (exit 1)',
      run: () =>
        ruleProbe({
          judge: ({ page, items }) => rules().judgeArchive(page, items),
          clean: { page: archive, items: [] },
          broken: { page: null, items: [] },
          fires: (v) => v.fails && v.modelError !== null,
          success: 'reported the missing archivePage',
        }),
    },
    {
      gate: 'validate:filters (WP key in query)',
      why: 'a purged WP-era key in a GROQ query string must be reported (exit 1)',
      run: () =>
        ruleProbe({
          judge: (q) => rules().detectWpKeysInString(q),
          clean: '*[_type == "tag"]{ _id, name }',
          broken: '*[_type == "tag"]{ _id, wp_tag }',
          fires: (found) => found.length > 0,
          success: 'reported wp_tag in the query string',
        }),
    },
    {
      gate: 'validate:filters (WP key in model)',
      why: 'a purged WP-era key in the filter model output must be reported (exit 1)',
      run: () =>
        ruleProbe({
          judge: (model) => rules().detectWpKeys(model),
          clean: { archive: { id: 'ap1' }, facets: [{ id: 'tag', options: [] }] },
          broken: { archive: { id: 'ap1' }, facets: [{ id: 'tag', options: [{ gem_status: 'x' }] }] },
          fires: (found) => found.length > 0,
          success: 'reported gem_status in the model',
        }),
    },
    {
      gate: "validate:filters (judges the app's model)",
      why: 'the gate must build filter models with src/lib/filterModel.js, not a copy of it (#216)',
      // An identity check, not a clean/broken fixture pair: the property is that the
      // gate's builder IS the app's function. A copy, however faithful, reports inert.
      run: () => {
        const same = rules().buildFilterModel === loaded(appFilterModelModule).buildFilterModel
        return {
          live: same,
          detail: same
            ? "builds models with the app's own buildFilterModel"
            : 'filters-rules.js no longer re-exports buildFilterModel from src/lib/filterModel.js, so the gate judges a copy',
        }
      },
    },
    {
      gate: "validate:filters (fetches with the app's queries)",
      why: 'the gate must fetch with the archive and facet queries in src/lib/queries.js, not copies of them (#245)',
      // Two checks. filters-rules.js must hand out the app's own query strings, and
      // validate-filters.js must import them from there rather than declaring its own.
      // Strings compare by value, so the source check is what catches a local copy.
      run: () => {
        const names = ['archivePageWithFilterConfigQuery', 'facetsRawQuery']
        const app = loaded(appQueriesModule)
        const drifted = names.filter((n) => typeof app[n] !== 'string' || rules()[n] !== app[n])
        const src = readFileSync(resolve(ROOT, 'apps/web/scripts/validate-filters.js'), 'utf8')
        const importBlock = src.match(/import\s*\{([^}]*)\}\s*from\s*'\.\/lib\/filters-rules\.js'/)?.[1] ?? ''
        const localCopies = names.filter(
          (n) => new RegExp(`\\b(const|let|var)\\s+${n}\\b`).test(src) || !new RegExp(`\\b${n}\\b`).test(importBlock),
        )
        const live = drifted.length === 0 && localCopies.length === 0
        return {
          live,
          detail: live
            ? "fetches with the app's own archive and facet queries"
            : [
                drifted.length ? `filters-rules.js does not re-export the app's ${drifted.join(', ')}` : null,
                localCopies.length ? `validate-filters.js does not take ${localCopies.join(', ')} from filters-rules.js alone` : null,
              ].filter(Boolean).join('; ') + ', so the gate fetches with a copy',
        }
      },
    },
  ]
}

// validate:taxonomy — apps/web/scripts/lib/taxonomy-rules.cjs
function taxonomyProbes() {
  const judge = (data) => requireCjs(resolve(ROOT, 'apps/web/scripts/lib/taxonomy-rules.cjs')).judgeTaxonomy(data)
  const empty = { docs: [], toolDocs: [], tagDocs: [], personDocs: [], projectDocs: [], contentRefs: [] }
  const cleanDoc = { _id: 'd1', _type: 'article', title: 'A', slug: 'a', categoryCount: 1, toolIds: ['t1'], tagIds: ['g1'] }
  const clean = {
    ...empty,
    docs: [cleanDoc],
    toolDocs: [{ _id: 't1', name: 'Tool', slug: 'tool' }],
    tagDocs: [{ _id: 'g1', name: 'Tag', slug: 'tag' }],
    personDocs: [{ _id: 'p1', name: 'Person', slug: 'person' }],
    projectDocs: [{ _id: 'j1', name: 'Project', slug: 'project' }],
    contentRefs: [{ _id: 'd1', _type: 'article', authorIds: ['p1'], projectIds: ['j1'] }],
  }
  const probe = (gate, why, mutate, fires, success) => ({
    gate,
    why,
    run: () => ruleProbe({ judge, clean, broken: mutate(clean), fires, success }),
  })
  return [
    probe('validate:taxonomy (dangling tool)', 'a tools[] ref to a missing tool doc must be an error (exit 1)',
      (c) => ({ ...c, docs: [{ ...cleanDoc, toolIds: ['missing-tool'] }] }),
      (r) => r.errors > 0 && r.toolErrors.length > 0, 'reported the dangling tool ref'),
    probe('validate:taxonomy (dangling tag)', 'a tags[] ref to a missing tag doc must be an error (exit 1)',
      (c) => ({ ...c, docs: [{ ...cleanDoc, tagIds: ['missing-tag'] }] }),
      (r) => r.errors > 0 && r.dangling.length > 0, 'reported the dangling tag ref'),
    probe('validate:taxonomy (dangling author)', 'an authors[] ref to a missing person doc must be an error (exit 1)',
      (c) => ({ ...c, contentRefs: [{ _id: 'd1', _type: 'article', authorIds: ['missing-person'], projectIds: [] }] }),
      (r) => r.errors > 0 && r.danglingPersonRefs.length > 0, 'reported the dangling author ref'),
    // Category counts are WARNINGS in validate-taxonomy.js (exit 0), by design and unchanged by
    // this epic. These probes prove the rule reports them; they cannot prove the exit code.
    probe('validate:taxonomy (0 categories)', 'a document with 0 categories must be reported (warning-level, exits 0)',
      (c) => ({ ...c, docs: [{ ...cleanDoc, categoryCount: 0 }] }),
      (r) => r.uncategorized.length > 0, 'reported the uncategorized document'),
    probe('validate:taxonomy (3 categories)', 'a document with more than 2 categories must be reported (warning-level, exits 0)',
      (c) => ({ ...c, docs: [{ ...cleanDoc, categoryCount: 3 }] }),
      (r) => r.overCategorized.length > 0, 'reported the over-categorized document'),
  ]
}

// validate:content — apps/web/scripts/lib/content-rules.cjs
function contentProbes() {
  const rules = () => requireCjs(resolve(ROOT, 'apps/web/scripts/lib/content-rules.cjs'))
  const doc = {
    _id: 'c1', _type: 'article', title: 'A', slug: 'a', excerpt: 'x',
    authorRefs: ['p1'], categoryRefs: [], tagRefs: [], projectRefs: [], toolRefs: [],
    toolCount: 1, categoryCount: 1, tagCount: 3, authorCount: 1, seo: null,
  }
  const clean = {
    content: [doc],
    taxonomies: [{ _id: 'p1', _type: 'person', name: 'P', slug: 'p' }],
    pages: [],
    archivePages: [{ _id: 'ap1', title: 'Articles', slug: 'articles', contentTypes: ['article'] }],
    portableTextDocs: [],
    // A typed nav item that resolves, so the nav probe's control proves resolveNavLink() is used (#332).
    nav: [{ title: 'Primary', items: [{ label: 'Work', linkType: 'internal', internalPage: { _type: 'page', slug: 'work' } }] }],
    missingTitle: [],
    missingSlug: [],
  }
  const probe = (gate, why, mutate, fires, success, opts) => ({
    gate,
    why,
    run: () =>
      ruleProbe({ judge: (d) => rules().judgeContent(d, opts), clean, broken: mutate(clean), fires, success }),
  })
  return [
    probe('validate:content (duplicate slug)', 'two documents of one type sharing a slug must be an error (exit 1)',
      (c) => ({ ...c, content: [doc, { ...doc, _id: 'c2' }] }),
      (r) => r.errors > 0 && r.duplicateSlugs.length > 0, 'reported the duplicate slug'),
    probe('validate:content (empty archive types)', 'an archivePage with an empty contentTypes array must be an error (exit 1)',
      (c) => ({ ...c, archivePages: [{ ...c.archivePages[0], contentTypes: [] }] }),
      (r) => r.errors > 0 && r.archiveResults.some((a) => a.kind === 'empty'), 'reported the empty contentTypes'),
    probe('validate:content (invalid archive type)', 'an archivePage with an unknown content type must be an error (exit 1)',
      (c) => ({ ...c, archivePages: [{ ...c.archivePages[0], contentTypes: ['bogus'] }] }),
      (r) => r.errors > 0 && r.archiveResults.some((a) => a.kind === 'invalid'), 'reported the invalid contentType'),
    probe('validate:content (strict: no author)', '--strict must turn a document with no author into an error (exit 1)',
      (c) => ({ ...c, content: [{ ...doc, authorCount: 0 }] }),
      (r) => r.errors > 0 && r.missingAuthors.length > 0, 'reported the missing author as an error', { strict: true }),
    // Warning-level in validate-content.js (exit 0), by design and unchanged by this epic. These
    // probes prove the rule reports the finding; they cannot prove the exit code.
    probe('validate:content (orphaned ref)', 'a reference to a missing document must be reported (warning-level, exits 0)',
      (c) => ({ ...c, content: [{ ...doc, authorRefs: ['ghost'] }] }),
      (r) => r.orphans.length > 0, 'reported the orphaned reference'),
    probe('validate:content (missing slug)', 'a document with no slug must be reported (warning-level, exits 0)',
      (c) => ({ ...c, missingSlug: [{ _id: 'x', _type: 'article', title: 'No slug' }] }),
      (r) => r.missingSlug.length > 0, 'reported the missing slug'),
    probe('validate:content (nav missing URL)', 'a typed nav item whose page has no slug must be reported (warning-level, exits 0; #332)',
      (c) => ({ ...c, nav: [{ title: 'Primary', items: [{ label: 'Work', linkType: 'internal', internalPage: { _type: 'page' } }] }] }),
      (r) => r.navIssues.some((n) => n.kind === 'missingUrl'), 'reported the unresolved nav item'),
    probe('validate:content (manual SEO title)', 'autoGenerate off with no seo.title must be reported (warning-level, exits 0; #332)',
      (c) => ({ ...c, content: [{ ...doc, seo: { autoGenerate: false, title: '' } }] }),
      (r) => r.seoGaps.some((g) => g.issues.includes('missing seo.title')), 'reported the missing manual title'),
    probe('validate:content (HTML entity)', 'a literal HTML entity in a Portable Text span must be reported (warning-level, exits 0)',
      (c) => ({
        ...c,
        portableTextDocs: [{ _id: 'c1', _type: 'article', title: 'A', slug: 'a',
          bodyBlocks: [{ _type: 'block', children: [{ _type: 'span', text: 'Tom &amp; Jerry' }] }] }],
      }),
      (r) => r.entityHits.length > 0, 'reported the literal entity'),
    probe('validate:content (typed citation)', 'a typed [N] in a Portable Text span must be reported (warning-level, exits 0)',
      (c) => ({
        ...c,
        portableTextDocs: [{ _id: 'c1', _type: 'article', title: 'A', slug: 'a', citationCount: 1,
          markBlocks: [[{ defs: [], spans: [{ _type: 'span', text: 'A claim. [1]', marks: [] }] }]] }],
      }),
      (r) => r.citationIssues.some((d) => d.hits.some((h) => h.kind === 'typed')), 'reported the typed citation'),
    probe('validate:content (dangling citation)', 'a table-cell [N] with no citations[] entry must be reported (warning-level, exits 0)',
      (c) => ({
        ...c,
        portableTextDocs: [{ _id: 'c1', _type: 'article', title: 'A', slug: 'a', citationCount: 1,
          tableCells: [[['Cell. [4]']]] }],
      }),
      (r) => r.citationIssues.some((d) => d.hits.some((h) => h.kind === 'dangling')), 'reported the dangling citation'),
  ]
}

// validate:content check M — apps/web/scripts/lib/image-rules.cjs (#284). Uses the real
// loadImageConfig(), so a schema the parse can no longer read fails here too.
function imageProbes() {
  const rules = () => requireCjs(resolve(ROOT, 'apps/web/scripts/lib/image-rules.cjs'))
  const stamps = [{ _key: 's1', width: 480, file: { asset: { _ref: 'file-x' } } }]
  // The one copy was made from image-x with ChatGPT (#302).
  const isStale = (img) => staleStamp(img, { 'file-x': ['image-x|chatgpt|'] }) !== null
  const flagged = {
    _key: 'i1', _type: 'richImage', asset: { asset: { _ref: 'image-x' } },
    alt: 'AI-generated illustration of a robot at a desk.', caption: 'The robot, made with ChatGPT.',
    aiGenerated: true, aiTool: 'chatgpt', provenanceFiles: stamps,
  }
  const plain = { _key: 'i2', _type: 'galleryImage', asset: { asset: { _ref: 'image-y' } }, alt: 'A desk lamp.', caption: 'The lamp in question.', aiGenerated: false }
  const hero = { _key: 'h1', _type: 'heroSection', backgroundImage: { asset: { _ref: 'image-z' }, alt: 'A pink sky.' } }
  const doc = (images, extra = []) => ({ _id: 'c1', _type: 'article', title: 'A', slug: { current: 'a' }, sections: [hero, ...extra], body: images })
  const clean = [doc([flagged, plain])]
  const has = (rule, level) => (r) => r.findings.some((f) => f.rule === rule && (!level || f.level === level))
  const probe = (gate, why, broken, fires, success, opts) => ({
    gate,
    why,
    run: () => ruleProbe({
      judge: (d) => rules().judgeImages(d, rules().loadImageConfig(), { isStale, ...opts }),
      clean, broken, fires, success,
    }),
  })
  return [
    probe('validate:content M (missing alt)', 'an image with no alt text must be an error (exit 1), sitewide',
      [doc([{ ...plain, alt: null }, flagged])],
      (r) => r.errors > 0 && has('alt-missing', 'error')(r), 'reported the missing alt as an error'),
    probe('validate:content M (hero missing alt)', 'a hero background with no alt text must be an error (exit 1)',
      [doc([flagged, plain], [{ ...hero, _key: 'h2', backgroundImage: { asset: { _ref: 'image-z' }, alt: '' } }])],
      (r) => r.errors > 0 && has('alt-missing', 'error')(r), 'reported the hero background'),
    probe('validate:content M (card image missing alt)', 'a card image with no alt text must be an error (exit 1; #592)',
      [doc([flagged, plain], [{ _key: 'c1', _type: 'cardBuilderItem', image: { asset: { _ref: 'image-w' } } }])],
      (r) => r.findings.some((f) => f.kind === 'cardImage' && f.rule === 'alt-missing'), 'reported the card image'),
    probe('validate:content M (share image missing alt)', 'a share image with no alt text must be an error (exit 1; #592)',
      [{ ...doc([flagged, plain]), seo: { openGraph: { image: { asset: { _ref: 'image-v' }, alt: '' } } } }],
      (r) => r.findings.some((f) => f.kind === 'shareImage' && f.rule === 'alt-missing'), 'reported the share image'),
    probe('validate:content M (caption missing tool)', 'a flagged image whose caption does not name its tool must be reported (warning-level, exits 0)',
      [doc([{ ...flagged, caption: 'The robot at work.' }, plain])],
      has('caption-no-tool'), 'reported the caption with no tool'),
    probe('validate:content M (alt over limit)', 'alt text one character over the schema .max() must be reported (warning-level, exits 0)',
      [doc([{ ...plain, alt: 'x'.repeat(rules().loadImageConfig().limits.galleryImage.alt + 1) }, flagged])],
      has('alt-too-long'), 'reported the over-long alt'),
    probe('validate:content M (stamped copies out of date)', 'a flagged image whose tool changed after stamping must be reported (warning-level, exits 0)',
      [doc([{ ...flagged, aiTool: 'claude', caption: 'The robot, made with Claude.' }, plain])],
      has('stamps-stale'), 'reported the out-of-date copies'),
    probe('validate:content M (--doc: caption copies alt)', 'under --doc, a caption that copies the alt text must be an error (exit 1)',
      [doc([{ ...plain, caption: 'A desk lamp' }, flagged])],
      (r) => r.errors > 0 && has('caption-copies-alt', 'error')(r), 'reported the copied caption as an error', { strict: true }),
  ]
}

// validate:schema-parity — apps/studio/scripts/lib/schema-parity-rules.cjs
function schemaParityProbes() {
  const rules = () => requireCjs(resolve(ROOT, 'apps/studio/scripts/lib/schema-parity-rules.cjs'))
  const type = (name, ...fields) => ({ name, type: 'document', fields: fields.map((f) => ({ name: f, type: 'string' })) })
  const clean = { local: [type('article', 'title', 'slug')], deployed: [type('article', 'title', 'slug')] }
  const drift = (gate, why, broken, success) => ({
    gate,
    why,
    run: () =>
      ruleProbe({
        judge: ({ local, deployed }) => rules().diffWorkspace(local, deployed),
        clean, broken,
        fires: (r) => r.drifted,
        success,
      }),
  })
  const record = (name) => ({ _id: `_.schemas.${name}`, workspace: { name }, schema: '[]' })
  return [
    drift('validate:schema-parity (type added locally)', 'a type that exists locally but is not deployed must be drift (exit 1)',
      { local: [type('article', 'title', 'slug'), type('tool', 'name')], deployed: clean.deployed }, 'reported the undeployed type'),
    drift('validate:schema-parity (type removed locally)', 'a type that is deployed but removed locally must be drift (exit 1)',
      { local: clean.local, deployed: [type('article', 'title', 'slug'), type('tool', 'name')] }, 'reported the type pending deletion'),
    drift('validate:schema-parity (field changed)', 'a type whose definition differs from the deployed one must be drift (exit 1)',
      { local: [type('article', 'title', 'slug', 'excerpt')], deployed: clean.deployed }, 'reported the changed type'),
    {
      gate: 'validate:schema-parity (no deployed record)',
      why: 'a workspace with no matching deployed schema record must not be matched (exit 1)',
      run: () =>
        ruleProbe({
          judge: ({ workspace, records }) => rules().matchDeployedRecord(workspace, records),
          clean: { workspace: 'default', records: [record('default')] },
          broken: { workspace: 'default', records: [record('other'), record('another')] },
          fires: (r) => r.record === undefined,
          success: 'reported the unmatched workspace',
        }),
    },
  ]
}

// ─── vqa:flow fixture (#387) ─────────────────────────────────────────────────
// A page ten viewports tall, opened from disk, so the probes need no server.

const FLOW_PROBE_DIR = 'scripts/.liveness-flow'
const FLOW_PROBE_OUT = resolve(ROOT, FLOW_PROBE_DIR, 'out')
const FLOW_PROBE = { cmd: 'node', args: ['scripts/vqa-screenshots.mjs', '--flow', `${FLOW_PROBE_DIR}/flow.json`, '--out', FLOW_PROBE_OUT] }

const resetFlowProbeOutput = () => rmSync(FLOW_PROBE_OUT, { recursive: true, force: true })

function writeFlowProbe(flow) {
  const page = tempFile(
    `${FLOW_PROBE_DIR}/page.html`,
    `<!doctype html><script>document.documentElement.dataset.theme = localStorage.getItem('st-theme')</script>
<body style="margin:0"><a href="#next">Next</a><div style="height:8980px"></div>`
  )
  tempFile(`${FLOW_PROBE_DIR}/flow.json`, JSON.stringify({ start: pathToFileURL(page).href, steps: [], ...flow }))
  cleanups.push(resetFlowProbeOutput)
}

const PROBES = [
  {
    gate: 'validate:tokens',
    why: 'an undefined var(--st-*) reference must not resolve',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:tokens'],
        success: 'rejected the undefined token',
        breakIt: () =>
          tempFile(
            'apps/web/src/__liveness_probe__.css',
            '.probe { color: var(--st-this-token-does-not-exist-liveness-probe); }\n'
          ),
      }),
  },

  {
    gate: 'validate:tokens:strict',
    why: 'a raw hex colour in component CSS must be rejected',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:tokens:strict'],
        success: 'rejected the raw hex',
        breakIt: () => tempFile('apps/web/src/__liveness_probe__.css', '.probe { color: #ff00aa; }\n'),
      }),
  },

  {
    gate: 'lint:css',
    why: 'a longhand reset by a later shorthand must be rejected (#675)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['lint:css'],
        success: 'rejected the overridden text-decoration-color',
        breakIt: () =>
          tempFile(
            'apps/web/src/__liveness_probe__.css',
            '.probe {\n  text-decoration-color: red;\n  text-decoration: underline;\n}\n'
          ),
      }),
  },

  {
    gate: 'validate:contrast',
    why: 'a chip border token at about 1.7:1 against its surface must be rejected (#160)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:contrast'],
        success: 'rejected the 1.7:1 chip border',
        breakIt: () =>
          mutateFile('apps/web/src/design-system/styles/tokens.css', (css) =>
            css.replace(
              '--st-chip-border: var(--st-color-neutral-450);',
              '--st-chip-border: var(--st-color-neutral-300);'
            )
          ),
      }),
  },

  {
    gate: 'validate:contrast (CWV track)',
    why: 'a CWV badge colour at 4.09:1 on its translucent track over the stat tile must be rejected (#349)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:contrast'],
        success: 'rejected the amber-700 warn badge',
        breakIt: () =>
          mutateFile('apps/web/src/design-system/styles/theme.pink-moon.css', (css) =>
            css.replace(/(--st-cwv-warn-fg:\s*)var\(--st-color-amber-800\)/, '$1var(--st-color-amber-700)')
          ),
      }),
  },

  {
    gate: 'validate:states',
    why: 'a clickable component with a hover rule and no pressed or focus rule must be rejected (ST-252 post-mortem)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:states'],
        success: 'rejected the component with hover only',
        breakIt: () => {
          tempFile(
            'packages/design-system/src/components/LivenessProbe/LivenessProbe.module.css',
            '.probe:hover { color: red; }\n'
          )
          tempFile(
            'packages/design-system/src/components/LivenessProbe/LivenessProbe.tsx',
            'export const LivenessProbe = () => <button>probe</button>\n'
          )
        },
      }),
  },

  {
    gate: 'validate:states (hover guard)',
    why: 'a :hover rule outside @media (hover: hover) must be rejected, because it sticks after a tap on touch (#267)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:states'],
        success: 'rejected the unguarded hover rule',
        breakIt: () => tempFile('apps/web/src/__liveness_hover_probe__.css', '.probe:hover { color: red; }\n'),
      }),
  },

  {
    gate: 'validate:vspec-contrast',
    why: 'a vspec pair under its minimum (a grey label at about 2.5:1) must be rejected (#263)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:vspec-contrast'],
        success: 'rejected the low-contrast pair',
        breakIt: () => {
          tempFile(
            'docs/drafts/__liveness_probe__.vspec.html',
            '<!doctype html><html data-theme="light-pink-moon"><head><link rel="stylesheet" href="../../apps/web/src/design-system/styles/tokens.css"><link rel="stylesheet" href="../../apps/web/src/design-system/styles/theme.pink-moon.css"></head><body><div data-cell="probe"><span style="color:#999999">low</span></div></body></html>\n'
          )
          tempFile(
            'docs/drafts/__liveness_probe__.contrast.json',
            JSON.stringify({ vspec: '__liveness_probe__.vspec.html', pairs: [{ name: 'grey label', cell: 'probe', sub: 'span', prop: 'color', min: 4.5 }] })
          )
        },
      }),
  },

  {
    gate: 'validate:tokens (raw fallback)',
    why: 'a non-colour raw fallback such as var(--st-space-4, 1rem) must be rejected',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:tokens'],
        success: 'rejected the raw fallback',
        breakIt: () =>
          tempFile('apps/web/src/__liveness_probe__.css', '.probe { padding: var(--st-space-4, 1rem); }\n'),
      }),
  },

  {
    gate: 'validate:tokens (heading bundle)',
    why: 'a heading size token typed outside type.module.css must be rejected (ST-227)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:tokens'],
        success: 'rejected the hand-typed heading size',
        breakIt: () =>
          tempFile('apps/web/src/__liveness_probe__.css', '.probe { font-size: var(--st-font-heading-2); }\n'),
      }),
  },

  {
    gate: 'validate:tokens (label bundle)',
    why: 'a label size token typed outside type.module.css must be rejected (ST-227)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:tokens'],
        success: 'rejected the hand-typed label size',
        breakIt: () =>
          tempFile('apps/web/src/__liveness_probe__.css', '.probe { font-size: var(--st-label-size); }\n'),
      }),
  },

  {
    gate: 'validate:tokens (focus ring)',
    why: 'a focus outline that bypasses --st-focus-ring and --st-color-focus must be rejected (ST-227)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:tokens'],
        success: 'rejected the hand-typed focus ring',
        breakIt: () =>
          tempFile(
            'apps/web/src/__liveness_probe__.css',
            '.probe:focus-visible { outline: 2px solid var(--st-color-brand-primary); }\n'
          ),
      }),
  },

  {
    gate: 'validate:style-mirror',
    why: 'drift between the two copies of a mirrored style file must be caught (the drift risk INC-004\'s orphaned root validate-tokens.js used to leave uncovered)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:style-mirror'],
        success: 'caught the mirror drift',
        breakIt: () =>
          mutateFile(
            'packages/design-system/src/styles/globals.css',
            (src) => `${src}\n/* liveness probe — deliberate mirror drift */\n`
          ),
      }),
  },

  {
    gate: 'validate:snapshots',
    why: 'a second snapshotted story in a file must be caught (#353: snapshots are opt-in, one per story file)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-snapshots.js'],
        success: 'caught the second snapshotted story',
        breakIt: () =>
          mutateFile(
            'packages/design-system/src/components/Meter/Meter.stories.tsx',
            (src) => `${src}\nexport const LivenessProbe = { parameters: { chromatic: { disableSnapshot: false } } }\n`
          ),
      }),
  },

  {
    gate: 'validate:snapshots',
    why: 'a snapshot total over the cap must be caught (#155)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-snapshots.js'],
        success: 'caught the total over the cap',
        breakIt: () =>
          mutateFile('apps/storybook/snapshot-allowlist.json', (src) => src.replace(/"maxTotal": \d+/, '"maxTotal": 1')),
      }),
  },

  {
    gate: 'validate:snapshots',
    why: 'a snapshotted story in the docs-only folder must be caught: chromatic.sh never builds for it (#155)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-snapshots.js'],
        success: 'caught the snapshotted docs story',
        breakIt: () =>
          mutateFile(
            'apps/storybook/.storybook/stories/Welcome.stories.tsx',
            (src) => `${src}\nexport const LivenessProbe = { parameters: { chromatic: { disableSnapshot: false } } }\n`
          ),
      }),
  },

  {
    gate: 'validate:snapshots',
    why: 'a second chromatic viewport must be caught: each one costs a snapshot the total misses (#155)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-snapshots.js'],
        success: 'caught the second viewport',
        breakIt: () =>
          mutateFile('packages/design-system/src/components/Meter/Meter.stories.tsx', (src) => `${src}\nexport const livenessProbe = { chromatic: { viewports: [375, 768] } }\n`),
      }),
  },

  {
    gate: 'validate:snapshots',
    why: 'an import from the docs-only stories folder must be caught: chromatic.sh ignores changes there (#155)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-snapshots.js'],
        success: 'caught the import from the docs-only folder',
        breakIt: () =>
          mutateFile('packages/design-system/src/components/Meter/Meter.stories.tsx', (src) => `${src}\nimport '../../../../../apps/storybook/.storybook/stories/_PreviewFrame'\n`),
      }),
  },

  {
    gate: 'validate:story-titles',
    why: 'a story titled outside the six sidebar categories must be caught (#420)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-story-titles.js'],
        success: 'caught the Legacy/ title',
        breakIt: () =>
          mutateFile(
            'packages/design-system/src/components/Meter/Meter.stories.tsx',
            (src) => src.replace("title: 'Components/Meter'", "title: 'Legacy/Meter'")
          ),
      }),
  },

  {
    gate: 'validate:variant-css',
    why: 'a new badge, pill or chip class outside Chip must be caught (#417)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-variant-css.js'],
        success: 'caught the new .statusPill class',
        breakIt: () =>
          mutateFile(
            'packages/design-system/src/components/Meter/Meter.module.css',
            (src) => src + '\n.statusPill { color: red; }\n'
          ),
      }),
  },

  {
    gate: 'typecheck (apps/web)',
    // The tag name is a regex group so `ds:usage` does not count this file as a render site.
    why: 'a prop a design-system component does not declare must be caught in a .jsx caller (#473, #503)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'typecheck'],
        success: 'caught the undeclared prop on Button',
        breakIt: () =>
          mutateFile(
            'apps/web/src/components/RouteErrorBoundary.jsx',
            (src) => src.replace(/<(Button) /, '<$1 notAProp="x" ')
          ),
      }),
  },

  {
    gate: 'validate:ds-props (undeclared aria attribute)',
    why: 'an aria-* attribute the component drops must be caught, because TypeScript skips hyphenated names (#510)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-ds-props.js'],
        success: 'caught the undeclared aria attribute on Button',
        breakIt: () =>
          mutateFile(
            'apps/web/src/components/RouteErrorBoundary.jsx',
            (src) => src.replace(/<(Button) /, '<$1 aria-notaprop="x" ')
          ),
      }),
  },

  {
    gate: 'validate:ds-props (untyped forbidden prop)',
    why: 'a badge Chip given an untyped href, as Sanity data is, must be caught (#473)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-ds-props.js'],
        success: 'caught the untyped href on a badge',
        breakIt: () =>
          mutateFile(
            'apps/web/src/components/ContentCard.jsx',
            (src) => src.replace(/<(Chip) variant="badge" /, '<$1 variant="badge" href={card.href} ')
          ),
      }),
  },

  {
    gate: 'validate:story-structure',
    why: 'a component story file with no Default must be caught (#434)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-story-structure.js'],
        success: 'caught the missing Default story',
        breakIt: () =>
          mutateFile(
            'packages/design-system/src/components/Chip/Chip.stories.tsx',
            (src) => src.replace('export const Default', 'export const Defaulted')
          ),
      }),
  },

  {
    gate: 'vqa:flow (missing step)',
    why: 'a flow step that matches nothing must stop the run and be named (#387)',
    run: () => {
      const step = 'No such link'
      writeFlowProbe({ steps: [{ text: 'Next' }] })
      const probe = gateProbe({
        ...FLOW_PROBE,
        success: 'stopped at the missing step and named it',
        breakIt: () => {
          resetFlowProbeOutput()
          writeFlowProbe({ steps: [{ text: step }] })
        },
      })
      return probe.live && !probe.out.includes(step) ? { ...probe, live: false, detail: `did not name the step: ${probe.out.slice(-300)}` } : probe
    },
  },

  {
    gate: 'vqa:flow (capture cap)',
    why: 'a flow over maxCaptures must stop at the cap and say TRUNCATED (#387)',
    run: () => {
      writeFlowProbe({ maxCaptures: 3, scrollSlices: 10 })
      const res = run(FLOW_PROBE.cmd, FLOW_PROBE.args)
      const pngs = existsSync(FLOW_PROBE_OUT) ? readdirSync(FLOW_PROBE_OUT).filter((f) => f.endsWith('.png')).length : 0
      const live = res.code === 0 && pngs === 3 && res.out.includes('TRUNCATED at 3')
      return { live, detail: live ? 'wrote exactly 3 captures and said TRUNCATED' : `${pngs} captures, exit ${res.code}: ${res.out.trim().slice(-300)}` }
    },
  },

  {
    gate: 'validate:ontology',
    why: 'a reference field added to a schema without regenerating the ontology must be caught (#197)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/generate-ontology.mjs', '--check'],
        success: 'caught the new reference field',
        breakIt: () =>
          mutateFile(
            'apps/studio/schemas/documents/series.ts',
            (src) => src.replace('fields: [', "fields: [\n    {name: 'livenessProbe', type: 'reference', to: [{type: 'tag'}]},")
          ),
      }),
  },

  {
    gate: 'validate:registry-stories',
    why: 'a registry row that lists a story the files do not have must be caught (#421)',
    run: () =>
      gateProbe({
        cmd: 'node',
        args: ['scripts/validate-registry-stories.js'],
        success: 'caught the wrong story cell',
        breakIt: () =>
          mutateFile(
            'docs/conventions/component-registry.md',
            (src) => src.replace('✅ Patterns/AlphaFilter', '⚠️ no story')
          ),
      }),
  },

  {
    gate: 'validate:dead-refs',
    why: 'a styles.X with no matching CSS class must be caught',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:dead-refs'],
        success: 'caught the dead style reference',
        breakIt: () => {
          tempFile(
            'packages/design-system/src/components/LivenessProbe/LivenessProbe.module.css',
            '.real { display: block; }\n'
          )
          tempFile(
            'packages/design-system/src/components/LivenessProbe/LivenessProbe.tsx',
            [
              "import styles from './LivenessProbe.module.css'",
              '',
              'export function LivenessProbe() {',
              '  return <div className={styles.thisClassDoesNotExist} />',
              '}',
              '',
            ].join('\n')
          )
        },
      }),
  },

  {
    gate: 'validate:dead-refs (unused class)',
    why: 'a class in a page stylesheet that no page uses must be caught (#584)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:dead-refs'],
        success: 'caught the unused class',
        breakIt: () =>
          mutateFile(
            'apps/web/src/pages/SitemapPage.module.css',
            (src) => `${src}\n.livenessProbe {\n  display: block;\n}\n`
          ),
      }),
  },

  {
    gate: 'validate:css-names',
    why: 'a content-type-scoped class name in pages/ must be blocked',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['--filter', 'web', 'validate:css-names'],
        success: 'blocked the tax* prefix',
        breakIt: () =>
          tempFile(
            'apps/web/src/pages/__liveness_probe__.module.css',
            '.taxProbeLiveness { display: block; }\n'
          ),
      }),
  },

  // Epic-doc completeness (ST-129). The probe doc is built from the template's
  // own [REQUIRED] headings, so a template change the checker misses fails here.
  {
    gate: 'check-epic-doc: required section',
    why: 'a doc missing a [REQUIRED] template section must fail',
    run: () => {
      tempFile(EPIC_PROBE_DOC, completeEpicDoc('no'))
      return gateProbe({
        cmd: 'node',
        args: ['scripts/check-epic-doc.js', EPIC_PROBE_DOC],
        success: 'rejected the missing Acceptance Criteria',
        breakIt: () =>
          mutateFile(EPIC_PROBE_DOC, (src) => src.replace('## Acceptance Criteria\n\nProbe content.\n', '')),
      })
    },
  },

  {
    gate: 'check-epic-doc: vspec path',
    why: 'a Visual: yes doc with no vspec path must fail',
    run: () => {
      tempFile(EPIC_PROBE_DOC, completeEpicDoc('yes'))
      return gateProbe({
        cmd: 'node',
        args: ['scripts/check-epic-doc.js', EPIC_PROBE_DOC],
        success: 'rejected the missing vspec path',
        breakIt: () => mutateFile(EPIC_PROBE_DOC, (src) => src.replace(/^\*\*Vspec:\*\*.*\n/m, '')),
      })
    },
  },

  // Drift stage: an epic aligned in the future has no rule changes after it; one aligned
  // in 2000 must be told about the rule files changed since.
  {
    gate: 'check-epic-doc: --drift',
    why: 'an epic aligned before the rules last changed must report drift',
    run: () => {
      tempFile(EPIC_PROBE_DOC, completeEpicDoc('no').replace('---\n', '---\n**Aligned:** 2999-01-01\n'))
      return gateProbe({
        cmd: 'node',
        args: ['scripts/check-epic-doc.js', EPIC_PROBE_DOC, '--drift'],
        success: 'reported rule files changed since 2000-01-01',
        breakIt: () => mutateFile(EPIC_PROBE_DOC, (src) => src.replace('2999-01-01', '2000-01-01')),
      })
    },
  },

  // Close-out stage (ST-130), built from the template's close-out sections.
  {
    gate: 'check-epic-doc: close-out review',
    why: 'a close-out missing a required section must fail',
    run: () => {
      tempFile(EPIC_PROBE_DOC, completeCloseOutDoc())
      return gateProbe({
        cmd: 'node',
        args: ['scripts/check-epic-doc.js', EPIC_PROBE_DOC, '--stage', 'close-out'],
        success: 'rejected the missing Post-ship checks',
        breakIt: () => mutateFile(EPIC_PROBE_DOC, (src) => src.replace(/## Post-ship checks\n\nProbe content\.\n/, '')),
      })
    },
  },

  {
    gate: 'check-epic-doc: follow-up routing',
    why: 'a follow-up with no issue and no decline must fail',
    run: () => {
      tempFile(EPIC_PROBE_DOC, completeCloseOutDoc())
      return gateProbe({
        cmd: 'node',
        args: ['scripts/check-epic-doc.js', EPIC_PROBE_DOC, '--stage', 'close-out'],
        success: 'rejected the unrouted follow-up',
        breakIt: () => mutateFile(EPIC_PROBE_DOC, (src) => src.replace('| probe item | implementation | #1 |', '| probe item | implementation | later |')),
      })
    },
  },

  // Review coverage (#313). The script judges git history, so the probe feeds its pure
  // judge a fixture range: one feat commit, reviewed (clean) and with the trailer stripped.
  {
    gate: 'check-reviewed-trailer',
    why: 'a feat commit with no Reviewed: trailer covering it must be reported',
    run: () => {
      const feat = { sha: 'aaaa1111aaaa', subject: 'feat(probe): x', body: 'feat(probe): x', merge: false }
      const closer = (body) => ({ sha: 'bbbb2222bbbb', subject: 'docs(probe): close', body, merge: false })
      return ruleProbe({
        judge: judgeCoverage,
        clean: [feat, closer('docs(probe): close\n\nReviewed: code-review medium aaaa1111^..HEAD; found 1, fixed 1, declined 0')],
        broken: [feat, closer('docs(probe): close')],
        fires: (r) => r.uncovered.length > 0,
        success: 'reported the unreviewed feat commit',
      })
    },
  },

  // ST-316: the codeHealth collector's published coverage figure must drop below 100%
  // when a feat commit in its range carries no Reviewed: trailer.
  {
    gate: 'stats-code-health',
    why: 'the published review coverage must count an unreviewed feat commit',
    run: () => {
      const feat = { sha: 'cccc3333cccc', subject: 'feat(probe): y', body: 'feat(probe): y', merge: false }
      const closer = (body) => ({ sha: 'dddd4444dddd', subject: 'docs(probe): close', body, merge: false })
      return ruleProbe({
        judge: (commits) => summariseReview(judgeCoverage(commits)),
        clean: [feat, closer('docs(probe): close\n\nReviewed: code-review medium cccc3333^..HEAD; found 2, fixed 2, declined 0')],
        broken: [feat, closer('docs(probe): close')],
        fires: (r) => r.coveragePct !== 100,
        success: 'coverage fell below 100% for the unreviewed feat commit',
      })
    },
  },

  // #314 budgets. The ceiling and bundle probes feed the pure judges a fixture one over
  // the limit; the knip probe writes a real unused file and runs knip itself.
  {
    gate: 'audit-ceiling',
    why: 'one high advisory over the ceiling, or a lapsed allowlist entry, must fail',
    run: () => {
      const adv = { id: 'GHSA-probe-0000-0000', severity: 'high', module: 'probe', title: 'probe', path: 'apps__web>probe' }
      const over = ruleProbe({
        judge: ({ list, config }) => judgeCeiling(list, config, '2026-12-04'),
        clean: { list: [adv], config: { ceiling: 1, allow: [] } },
        broken: { list: [adv, { ...adv, id: 'GHSA-probe-1111-1111' }], config: { ceiling: 1, allow: [] } },
        fires: (r) => !r.ok,
        success: 'failed one advisory over the ceiling',
      })
      if (!over.live) return over
      return ruleProbe({
        judge: ({ list, config }) => judgeCeiling(list, config, '2026-12-04'),
        clean: { list: [adv], config: { ceiling: 0, allow: [{ id: adv.id, reason: 'probe', reviewBy: '2027-01-01' }] } },
        broken: { list: [adv], config: { ceiling: 0, allow: [{ id: adv.id, reason: 'probe', reviewBy: '2026-12-01' }] } },
        fires: (r) => !r.ok,
        success: 'failed one advisory over the ceiling, and a lapsed allowlist entry',
      })
    },
  },
  {
    gate: 'bundle-budget',
    why: 'an entry chunk one byte over the budget must fail',
    run: () => ruleProbe({
      judge: (bytes) => judgeBundle(bytes, { entryGzipBytes: 1000 }),
      clean: 1000,
      broken: 1001,
      fires: (r) => r.over,
      success: 'failed a padded chunk one byte over budget',
    }),
  },
  {
    gate: 'perf:audits',
    why: 'a Lighthouse audit that starts failing must become one draft (#326)',
    run: () => {
      const lhr = (score) => ({
        fetchTime: '2026-12-28T06:00:00.000Z',
        categories: { accessibility: { auditRefs: [{ id: 'heading-order', group: 'a11y-navigation' }] } },
        audits: { 'heading-order': { title: 'Heading order', scoreDisplayMode: 'binary', score } },
      })
      return ruleProbe({
        judge: (score) => draftsFrom(updateFailing({}, [{ url: 'https://sugartown.io/', formFactor: 'mobile', result: lhr(score) }]), {}, {}),
        clean: 1,
        broken: 0,
        fires: (drafts) => drafts.length === 1 && drafts[0].id === 'heading-order',
        success: 'drafted the failing heading-order audit',
      })
    },
  },
  {
    gate: 'check:traffic',
    why: 'a day with no page visits must raise the traffic alert (#278)',
    run: () => {
      const day = (n, visits) => summariseDay(`2026-12-${String(n).padStart(2, '0')}`,
        visits ? [{ key: 'https://sugartown.io/', count: visits }] : [])
      const before = Array.from({ length: 14 }, (_, i) => day(i + 1, 50))
      return ruleProbe({
        judge: (visits) => judgeTraffic([...before, day(15, visits)], '2026-12-15'),
        clean: 50,
        broken: 0,
        fires: (alert) => alert?.kind === 'drop',
        success: 'raised the alert for a day with no visits',
      })
    },
  },
  {
    gate: 'check:traffic (stopped)',
    why: 'three days without a count must raise an alert (#278)',
    run: () => ruleProbe({
      judge: (today) => judgeTraffic([summariseDay('2026-12-10', [])], today),
      clean: '2026-12-12',
      broken: '2026-12-13',
      fires: (alert) => alert?.kind === 'stopped',
      success: 'raised the alert on the third day without a count',
    }),
  },
  {
    gate: 'knip',
    why: 'a file nothing imports must appear in the knip report',
    run: () => {
      const rel = 'apps/web/src/lib/__knip-liveness-probe.js'
      const listed = () => flattenKnip(runKnip(ROOT)).some((f) => f.file === rel)
      if (listed()) return { live: false, invalid: true, detail: `${rel} already reported before the probe wrote it` }
      tempFile(rel, 'export const knipLivenessProbe = 1\n')
      return listed()
        ? { live: true, detail: 'reported the unused probe file' }
        : { live: false, detail: 'knip did not report a file nothing imports' }
    },
  },

  {
    gate: 'validate:banned-words',
    why: 'a banned word in an instruction file must be rejected (#89)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['validate:banned-words'],
        success: 'rejected the banned word',
        breakIt: () => tempFile('docs/conventions/__liveness_probe__.md', 'This rule is load-bearing.\n'),
      }),
  },

  {
    gate: 'validate:postmortem-status',
    why: 'a post-mortem fix row left `open` must be rejected (post-mortem 2026-12-19, fix 8)',
    run: () =>
      gateProbe({
        cmd: 'pnpm',
        args: ['validate:postmortem-status'],
        success: 'rejected the open row',
        breakIt: () =>
          tempFile(
            'docs/reviews/post-mortem/2099-01-01-liveness-probe.md',
            '| # | Fix | Where it lives | Priority | Status |\n|---|---|---|---|---|\n| 1 | x | y | z | open |\n',
          ),
      }),
  },

  // Sanity-backed validators (SUG-269, #93). Each judges data fetched at run time, so the
  // probe feeds the validator's own pure rule function a fixture instead of breaking a file.
  ...urlsProbes(),
  ...graphProbes(),
  ...filtersProbes(),
  ...taxonomyProbes(),
  ...contentProbes(),
  ...imageProbes(),
  ...schemaParityProbes(),

  // Architectural boundary rules — one probe per enforced scope, generated
  // from SCOPES above. INC-011 / SUG-254.
  ...BOUNDARY_PROBES,
]

// ─── Main ────────────────────────────────────────────────────────────────────

function main() {
  console.log('\n🔬  Sugartown Liveness Probes')
  console.log('══════════════════════════════════════════════\n')
  console.log('   Each gate is run against a deliberate violation.')
  console.log('   A gate that stays green against known-bad input is inert.\n')

  const live = []
  const inert = []
  const invalid = []

  for (const probe of PROBES) {
    let result
    try {
      result = probe.run()
    } catch (err) {
      result = { live: false, invalid: true, detail: `probe threw: ${err.message}` }
    } finally {
      // Restore immediately, so probes never contaminate each other.
      cleanupAll()
    }

    if (result.invalid) {
      invalid.push({ ...probe, ...result })
      console.log(`   ⚠️   ${probe.gate.padEnd(32)} PROBE INVALID — cannot vouch for this gate`)
    } else if (result.live) {
      live.push({ ...probe, ...result })
      console.log(`   ✅  ${probe.gate.padEnd(32)} ${result.detail}`)
    } else {
      inert.push({ ...probe, ...result })
      console.log(`   ❌  ${probe.gate.padEnd(32)} STAYED GREEN against a known violation`)
    }
  }

  console.log('\n──────────────────────────────────────────────\n')
  console.log(`   ✅  ${live.length} gate(s) proven live`)
  if (invalid.length) console.log(`   ⚠️   ${invalid.length} probe(s) invalid`)
  console.log(`   ${inert.length > 0 ? '❌' : '✅'}  ${inert.length} gate(s) inert\n`)

  if (invalid.length > 0) {
    console.log('   Invalid probes — the probe is broken, so the gate is UNVERIFIED:\n')
    for (const { gate, detail } of invalid) {
      console.log(`   ⚠️   ${gate}`)
      console.log(`        ${detail}\n`)
    }
    console.log('   Fix the probe. An unverified gate must never be reported as live.\n')
    return 1
  }

  if (inert.length > 0) {
    console.log('   Inert gates — declared, wired, and not firing:\n')
    for (const { gate, why, detail } of inert) {
      console.log(`   ✗  ${gate}`)
      console.log(`        expected: ${why}`)
      console.log(`        got:      ${detail}\n`)
    }
    console.log('──────────────────────────────────────────────')
    console.log('\n   This is the INC-011 / SUG-254 failure shape: a gate that is present')
    console.log('   in config and absent in behaviour. Fix the gate — do not remove the probe.\n')
    return 1
  }

  console.log('   Every probed gate failed its deliberate violation, as it should.\n')
  return 0
}

let exitCode = 1
try {
  exitCode = main()
} finally {
  cleanupAll()
}
process.exit(exitCode)
