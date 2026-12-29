# SUG-235 — Content-model consistency: related fields, glossary sources, pages in the graph, person.bio

**Issue:** [#77](https://github.com/bex-sugartown/sugartown/issues/77) (ST-77). Canonical since 2026-12-13.
**Merged in:** SUG-236 [#78](https://github.com/bex-sugartown/sugartown/issues/78) (pages as knowledge-graph nodes, person.bio annotations). Closed as merged into this issue.
**Status:** Done (2026-12-29)
**Collaboration:** 4h 47m active across 3 days, 2026-11-06 to 2026-12-29 · 42 messages from Bex · measured 2026-12-29 by `pnpm collab:time 77`
**Priority:** Low. Nothing reader-facing is broken today; these are consistency decisions.
**Aligned:** 2026-12-13
**Merge strategy:** (a) Merge-as-you-go.
**Visual:** no. Decisions D1 to D3 change schema and the graph collector, not rendered pages. If D3 approves any page display, that display needs a Phase 0 vspec before code.
**Prior versions:** in git at `0351410e`: `docs/backlog/SUG-235-schema-normalize-related-content-fields.md`, `SUG-236-pages-as-knowledge-graph-nodes.md`. Both carried the Linear descriptions verbatim from SUG-210's close-out follow-ons (`docs/shipped/SUG-210-content-pipeline-rules-consolidation.md`).

---

## Model & Mode

Opus plan-first for D1 (a schema naming decision across seven types); `/model sonnet` for the rest.

## Background

SUG-210 left four schema follow-ons, split across two Linear issues. Re-checked against the schema on 2026-12-13:

| Item | State today (file:line) |
|---|---|
| "See also" field has three names | `related` on article `:174`, node `:342`, caseStudy `:389`, page `:245`; `relatedContent` on glossaryTerm `:116`; `parts` on series `:44` |
| glossaryTerm uses its own source shape | `glossaryTerm.sources[]` (`:132`) is `{text, url}`; article, node, caseStudy, page and releaseNote use `citations[]` with the shared `citationItem` |
| Pages are not knowledge-graph nodes | `page.related` exists (`page.ts:245`). The graph collector reads only `article`, `caseStudy` and `node` (`apps/web/scripts/stats/graph.js:101`) |
| `page.relatedTerms` | Retired by #136 (2026-09-25); no longer part of this work |
| person.bio can hold orphan annotations | `person.bio` uses `standardPortableText` (`person.ts:89`), which allows `citationRef` and `glossaryTermRef` marks; `person` has no `citations[]` to resolve a `citationRef` against |

## Objective

After this epic, each of the four items has a recorded decision, and each decision that calls for a change is applied: schema, migration if needed, schema deploy, and the graph collector.

## Scope

- [x] **D1 Related-field name.** Converge `related` and `relatedContent` on one name and allowed-type policy, or record why they differ. `series.parts` is likely a different concept (ordered members, not "see also"); confirm. — layer: schema
- [x] **D2 Glossary sources.** Move `glossaryTerm.sources[]` to `citationItem`, with a migration of existing terms, or record why glossary sources stay simpler. — layer: schema/migration
- [x] **D3 Pages in the graph.** Classify each page metadata field as displayed or data-only (SUG-236's required review). Then add `page` and its `related` edges to `graph.js`, and any display the review approves. — layer: build/schema
- [x] **D4 person.bio marks.** Remove `citationRef` and `glossaryTermRef` from the marks `person.bio` allows, or add the backing arrays. Check first whether any person document uses them. — layer: schema
- [x] **Deploy.** `npx sanity schema deploy` from `apps/studio/` after any schema change (close-out step 2). — layer: schema

## Decisions

Approved by Bex on 2026-12-29. Counts are from the public API on the same day.

| # | Decision | Reason |
|---|---|---|
| D1 | Keep both names, `related` and `relatedContent` | They accept different things. `related` takes articles, case studies and nodes; `relatedContent` on a glossary term also takes pages, people, projects and tools. `series.parts` is a third idea: ordered members, not "see also" |
| D2 | Glossary terms keep `sources` | It is a plain list. `citations` are numbered notes that a mark in the text points at. 62 of 96 terms would need rewriting |
| D3 | Pages stay out of the knowledge graph | 0 of 11 pages has a `related` item, and 2 have a category (one of those also has a project), so most would be loose dots |
| D4 | Remove `citationRef` and `glossaryTermRef` from `person.bio` | A person has no `citations`, and the one person document uses neither mark |

**D3 review: which page fields are shown.** From `docs/briefs/data/ontology.json`, which records whether a query follows each reference.

| Field on `page` | Today |
|---|---|
| `authors`, `tools`, `series` | A query follows it |
| `categories`, `tags`, `projects`, `related`, `parent` | Data only: no query uses it |

The data-only fields stay. They cost nothing, and 2 pages have a category set.

## Phases

| Phase | Scope items | Ships | Gate | Done |
|---|---|---|---|---|
| 1 Decisions | D1, D2, D3 review, D4 check | Four decisions recorded here | Bex approves the decisions | [x] |
| 2 Apply | D1, D2, D3 collector, D4, Deploy | Schema, migration and graph changes | Content Write Gate if a migration rewrites content | [x] |

## Non-Goals

- Rendering page metadata on pages, unless D3's review approves it (then it needs a vspec first).
- Reopening SUG-186's `relatedTerms` / `relatedTags` / `related` split (shipped).
- Any change to `series.parts` beyond the D1 decision.

## Acceptance Criteria

- Each of D1 to D4 has a decision and reason in this doc.
- `pnpm validate:content` passes after any migration.
- If D3 is applied, `stats.json`'s `siteGraph` contains page nodes (checked by a GROQ count against published pages).
- Schema deployed if any schema file changed.

---

## Close-out review

Reviewed: code-review medium c42f6265^..HEAD; found 1, fixed 1, declined 0

### Acceptance criteria

| Criterion | Evidence |
|---|---|
| Each decision has a reason here | §Decisions |
| `pnpm validate:content` after a migration | N/A: no content was migrated |
| `siteGraph` contains pages | N/A: D3 leaves pages out |
| Schema deployed | See Schema deploy below |

What changed: `person.bio` now uses `uncitedPortableText`. Its marks went from link, citation and glossary to link only; the shared `standardPortableText` still has all three (both read back from the built schema). A test in `packages/mcp-server` holds the schema lookup tool to the same member list. `docs/briefs/data/ontology.json` has one reference field fewer, 89.

**Schema deploy.** Deployed from this branch on 2026-12-29, because CI on the PR compares the branch with the deployed schema. `main` therefore differs from the deployed schema on the `person` type until the next ship. The daily stats PR skips that check (#552).

### What didn't work

The first version built the list with `.map()`. It worked in Studio, but the schema lookup tool reads the source and could no longer say what a bio may contain. Rewritten as plain lists.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Glossary terms offer the citation mark too, with nowhere to point | implementation | #601 |

### Friction line

A schema list built in code instead of written out broke a tool that reads the source.

---

## Post-ship checks

| Check | How |
|---|---|
| `main` matches the deployed schema again | `pnpm validate:schema-parity` on `main` after the ship |
