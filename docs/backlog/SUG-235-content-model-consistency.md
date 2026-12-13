# SUG-235 — Content-model consistency: related fields, glossary sources, pages in the graph, person.bio

**Issue:** [#77](https://github.com/bex-sugartown/sugartown/issues/77) (ST-77). Canonical since 2026-12-13.
**Merged in:** SUG-236 [#78](https://github.com/bex-sugartown/sugartown/issues/78) (pages as knowledge-graph nodes, person.bio annotations). Closed as merged into this issue.
**Status:** Backlog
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

- [ ] **D1 Related-field name.** Converge `related` and `relatedContent` on one name and allowed-type policy, or record why they differ. `series.parts` is likely a different concept (ordered members, not "see also"); confirm. — layer: schema
- [ ] **D2 Glossary sources.** Move `glossaryTerm.sources[]` to `citationItem`, with a migration of existing terms, or record why glossary sources stay simpler. — layer: schema/migration
- [ ] **D3 Pages in the graph.** Classify each page metadata field as displayed or data-only (SUG-236's required review). Then add `page` and its `related` edges to `graph.js`, and any display the review approves. — layer: build/schema
- [ ] **D4 person.bio marks.** Remove `citationRef` and `glossaryTermRef` from the marks `person.bio` allows, or add the backing arrays. Check first whether any person document uses them. — layer: schema
- [ ] **Deploy.** `npx sanity schema deploy` from `apps/studio/` after any schema change (close-out step 2). — layer: schema

## Phases

| Phase | Scope items | Ships | Gate | Done |
|---|---|---|---|---|
| 1 Decisions | D1, D2, D3 review, D4 check | Four decisions recorded here | Bex approves the decisions | [ ] |
| 2 Apply | D1, D2, D3 collector, D4, Deploy | Schema, migration and graph changes | Content Write Gate if a migration rewrites content | [ ] |

## Non-Goals

- Rendering page metadata on pages, unless D3's review approves it (then it needs a vspec first).
- Reopening SUG-186's `relatedTerms` / `relatedTags` / `related` split (shipped).
- Any change to `series.parts` beyond the D1 decision.

## Acceptance Criteria

- Each of D1 to D4 has a decision and reason in this doc.
- `pnpm validate:content` passes after any migration.
- If D3 is applied, `stats.json`'s `siteGraph` contains page nodes (checked by a GROQ count against published pages).
- Schema deployed if any schema file changed.
