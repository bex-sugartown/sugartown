---
**Epic:** ST-292 — TL;DR and intro content: industry audit and unified pattern
**Issue:** [#292](https://github.com/bex-sugartown/sugartown/issues/292)
**Status:** Done
**Priority:** High
**Aligned:** 2026-12-02
<!-- Chromatic: pending -->
**Chromatic:** deferred to the ship step by Bex, 2026-12-02 (CSS, Callout component and story changed in `94987906`).
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** yes
**Vspec:** `docs/drafts/ST-292/ST-292-tldr-and-intro-content-industry-audit-and-unified-pattern.vspec.html`
---

# ST-292 — TL;DR and intro content: industry audit and unified pattern

TL;DR and intro summary content is stored and rendered inconsistently across Sanity documents and components. Audit where it lives and how it renders, benchmark it against industry intro-content patterns, then ship one schema-backed design-system pattern and move every existing use onto it.

## Background

- **Current state:** No schema field holds a TL;DR. Checked 2026-11-30 by grepping `apps/studio/schemas` for `tldr`, `summary`, `excerpt`, `keyTakeaways`, `dek`, `lede`. The closest fields are `excerpt` on `article`, `node`, `caseStudy` and `post`, and `summary` on `releaseNote`. The grep found no `tl;dr` string in `apps/web/src`, `apps/studio/schemas` or `packages/design-system/src`. TL;DR text is therefore hand-authored inside body Portable Text. Depending on the piece it may be a callout, a heading followed by paragraphs, a bold lead-in or a list, and each of those renders differently. Bex reports it is "all over the place".
- **Prior decision, SUG-135 (shipped v0.25.4, commit `77fbeb88`):** set one canonical shape, a `textSection` with `heading: "TL;DR"` and a blockquote body, and ruled out a schema field and a `calloutSection`. `docs/write-node-prompt.md:45` then describes a different shape: a `textSection` with no heading, a subtitle h3 and a TL;DR blockquote. Two documented shapes is a likely cause of the drift. Bex decided 2026-12-02 that Phase 1 audits SUG-135's shape as one candidate against a schema field; the recommendation must say why SUG-135's no-schema reason no longer holds, if it picks a field.
- **Why now:** Intro summaries are what readers, search snippets and answer engines (AEO/GEO) read first. Until one pattern exists, every new article, node and case study invents its own.
- **Reference surfaces:** article, node, case study and release note detail pages. The `excerpt` and `summary` fields also feed cards and meta descriptions, so the audit must decide whether a TL;DR is the same thing as an excerpt.

## Objective

When this epic closes, every TL;DR on the site uses one documented pattern. That pattern is chosen from an industry audit of intro content (TL;DR boxes, key takeaways, standfirsts, deks, summary callouts), covering how each looks, where it sits, how it is labelled, and how it is marked up for accessibility and structured data. Layers touched:

| Layer | What changes |
|---|---|
| Sanity schema | One TL;DR field or section type, or a documented reuse of an existing one. The audit decides which. |
| GROQ | The detail queries project it. |
| React and design system | One component, which reuses a DS primitive if one fits. |
| Content | Existing TL;DRs in body PT move onto the new pattern, through the Content Write Gate. |

Out of scope: taxonomy descriptions. Page-builder `page` documents are in scope: the audit found a TL;DR on `page-ai-ethics` (Phase 1 decisions).

## Metadata plan

Not applicable, no content piece.

## Start audit

2026-12-02, `check-epic-doc.js --drift`: one rule file changed since 2026-11-30.

- `CLAUDE.md` (#287): a figure or status claim names the command or check that produced it. The epic already records the inventory GROQ query. Fix: every count and every status cell in `inventory.md` and `industry-audit.md` names its query or fetch (URL and date).
- `../conventions/`: no commits since 2026-11-30.
- §Pre-Execution checklist: build items (interaction surface, Component-Reuse Manifest, Atomic Reuse, token cross-check, dark mode, schema scope, composition overlap, registry) are answered at Phase 2 sign-off, because Phase 1 picks the pattern they apply to. App.jsx pre-flight runs in the render inventory. Kill criterion, removal scope, ID scheme, diagram gate: N/A, the epic builds no process, removes nothing, adds no IDs or diagrams. Scope and Non-Goals checked against each other: no conflict. No acceptance criterion needs the live site.
- Declined before: SUG-135 Non-Goals "No schema changes" and "No new calloutSection instances". Reopened as a candidate comparison per Background.

## Phase 1 decisions

Bex, 2026-12-02, from `docs/drafts/ST-292/inventory.md` and `industry-audit.md` (local drafts).

| Decision | Chosen | Evidence |
|---|---|---|
| Pattern | A `tldr` field on each in-scope type, rendered by one component as a labelled summary block after the title block. `<section aria-labelledby>` with a text label, not a blockquote. Prose. Studio warning above 60 words, never trimmed. SUG-135's no-schema ruling is overturned: its section shape left placement and markup to authors, and 13 of 24 TL;DRs drifted from it. | inventory: 24 candidates in 4 shapes, 11 on SUG-135's shape; audit: NN/g and Smashing labelled summaries (17 and 47 words) |
| Excerpt | `excerpt` keeps feeding cards, meta description and JSON-LD `description`. `tldr` maps to JSON-LD `abstract` only. | audit: 6 of 10 sites reuse the visible summary as meta; Google Article docs list neither key |
| Case study | Same field, optional, rendered above the Challenge callout when filled. No case study copy is written by the agent. | inventory: 0 of 8 case studies have a TL;DR |
| Page type | In scope: `page` gets the field and `page-ai-ethics` migrates. `page-cv-resume`'s "Summary" is a resume profile, not a TL;DR, and stays. | inventory rows for both |
| Over-cap | 15 of 24 candidates run past 60 words (inventory Words column). They migrate verbatim and show the warning. | inventory |

## Migration log

| Batch | Shape | Docs | Approved | Written | Check |
|---|---|---|---|---|---|
| 1 | A, section headed TL;DR | 11 (2 draft-only) | Bex 2026-12-02 (CWV h3 kept; KG paragraph stays in body) | 2026-12-02, drafts only | read-back query: `tldr` set, style normal, `markDefs`/`marks` present, no section headed TL;DR left; local page render checked |
| 1, follow-up | italics | 4 | Bex 2026-12-02: remove an italic mark covering a whole TL;DR, keep partial italics | 2026-12-02 | local render: 0 `em` in the TL;DR |
| 2 | B, inline TL;DR heading | 7 | Bex 2026-12-02 | 2026-12-02, drafts | read-back: no TL;DR heading left; local render of claude-vs-devtools (below the Nomenclature notice, not in On this page) |
| 3 | C and D, label typed into the text | 5 (1 draft-only) | Bex 2026-12-02 (release node: both paragraphs) | 2026-12-02, drafts; leading line breaks trimmed on which-chatbot | read-back: typed label gone from the start of every TL;DR |
| 4 | E, callout titled TL;DR | 2 (1 draft-only) | Bex 2026-12-02 | 2026-12-02, drafts | local render of /ai-ethics |

**Acceptance count, 2026-12-02:** `docs/drafts/ST-292/acceptance-check.mjs` (run from `apps/studio` with `sanity exec`) over the 25 candidates, reading each document's latest version: 25 hold `tldr`; 0 have a TL;DR label left in a section heading, callout title or body block.

**Publishing order:** these drafts remove the old TL;DR from the body. Publish them only after the Phase 3 code is live, or the live site shows no TL;DR on those pages.

## Scope

- [x] **Content inventory, layer: content (read-only).** List every published and draft document carrying TL;DR or intro-summary content. For each, record the doc type, `_id`, title, where the text lives (`excerpt`, `summary`, a body block style, a callout, a section type) and the exact label used ("TL;DR", "TLDR", "Key takeaways", "In short", none). Write it to `docs/drafts/ST-292/inventory.md`.
- [x] **Render inventory, layer: frontend (read-only).** For each storage shape in the inventory, name the component that renders it and add a screenshot to the inventory, one per distinct look.
- [x] **Industry audit, layer: research.** Benchmark 8 to 12 editorial and docs sites (for example NN/g, Smashing, Stripe docs, GOV.UK, The Verge, Wikipedia, MDN, Every) on placement, label, visual treatment, length, list vs prose, landmark or ARIA role, and structured-data use. Every row cites a URL fetched on the day, per `feedback_primary_source_claim_tables`. Write it to `docs/drafts/ST-292/industry-audit.md` with one recommended pattern.
- [x] **Vspec, layer: design.** Approved as drawn by Bex 2026-12-02. Copy `docs/conventions/vspec-template.html` to the vspec path in the header. Show the recommended pattern on an article, a node and a case study, in both themes, with one long and one short TL;DR. Production class names only.
- [x] **Schema, layer: schema.** Done 2026-12-02, `20bebf6b`, deployed. Add the field or section type the vspec settled, with its description and validation (length cap from the audit). Run `npx sanity schema deploy`.
- [x] **Query and render, layer: query and frontend.** Done 2026-12-02, `94987906`, `bbae2b82`. Project the field in the article, node, case study and page detail queries and render it with the one component. Add `tldr` as JSON-LD `abstract` in the prerender builders (`apps/web/scripts/prerender-content.mjs`); `description` stays on `excerpt`.
- [x] **Inset component, layer: design system.** Done 2026-12-02, `db5a1acd`, `c3c5ac18`, registry `e90e07e8`. Added 2026-12-02 by Bex's decision (vspec sections 5 to 7, re-approved the same day). New DS component `Inset` with variants `summary` (the TL;DR) and `quote`; `Blockquote` retires into `Inset variant="quote"` across its 4 uses (PageSections PT, richTextComponents, GlossaryTermPage, its story); the Callout `summary` variant from `94987906` is removed. Look unchanged in both cases.
- [x] **Content migration, layer: content.** Done 2026-12-02 as drafts, 4 batches (Migration log). Move each inventory row onto the new pattern. Each batch is shown as a before/after table under the Content Write Gate. Drafts only (Human-Publishes Rule).
- [x] **Authoring rule, layer: tooling and docs.** Done 2026-12-02: `aa7af275` (export:draft), `af3b2eea` (5 writing docs), `2a06b225` (draft template). Update `/st-write-blog`, `/st-write-node` and `/st-write-casestudy` so new pieces use the field, plus `docs/write-node-prompt.md:45` and `docs/conventions/content-authoring-guide.md` (which still teaches SUG-135's blockquote TL;DR). These are rule-file edits, so the Instruction & Rule File Write Gate applies.

## Phases

| Phase | Scope items | Ships | Gate |
|---|---|---|---|
| 1. Audit | Content inventory, render inventory, industry audit | The three files in `docs/drafts/ST-292/`, plus a recommendation | Bex picks the pattern |
| 2. Phase 0 vspec | Vspec | An approved vspec | Phase 0 visual spec gate |
| 3. Build | Schema, query and render, Inset component | The field deployed and rendering through Inset, Blockquote retired, smoke green | none |
| 4. Migrate | Content migration, authoring rule | Every inventory row on the new pattern, as drafts; skills updated | Content Write Gate per batch; rule-file diff approval |

## Acceptance Criteria

- [x] `inventory.md` lists every document whose body or summary fields contain a TL;DR-style intro. The GROQ query that produced it is recorded in the file, so a re-run returns the same set.
- [x] `industry-audit.md` has at least 8 sites, each row with a fetched URL and date, and ends with one recommendation that names its tradeoff.
- [x] Bex approves the vspec before any JSX, CSS or schema TypeScript is committed.
- [x] The schema is deployed, and an MCP write to the new field succeeds.
- [x] A GROQ count of inventory documents still holding a TL;DR in body PT returns 0 after migration, and every one holds it in the new field.
- [x] Every content patch had its before/after proposal approved first. Nothing was published by the agent.
- [x] Detail pages for article, node and case study render the TL;DR identically in both themes, checked in the browser.
- [x] `pnpm test:smoke` passes. `validate:content`, `validate:tokens` and `validate:contrast` pass.

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.

## Technical notes

- **Content Write Gate fires** on every migration batch. The Human-Publishes Rule applies to the drafts it creates.
- **Inventory query, an activation audit.** A naive `pt::text(...) match "TL*DR"` query on 2026-11-30 gave inconsistent results: a count of 0 alongside a loose match on 9 nodes and a release note. GROQ `match` tokenises on punctuation, so "TL;DR" splits. Before trusting any count, fetch the bodies of the 9 loose matches and confirm by eye. Then write a query that matches `"tl"` and `"dr"` as separate tokens, or export `pt::text` and grep it locally. Include drafts (`perspective: raw`).
- **Excerpt vs TL;DR.** `excerpt` feeds cards and meta descriptions. The audit must settle whether a TL;DR replaces it, derives from it, or is separate. Before deciding, read `queries.js` for every `excerpt` projection and `apps/web/scripts/` prerender for meta description sources.
- **Component reuse.** Before proposing a new component, run the Component choice gate in `.claude/rules/react.md`. A Callout variant may cover it. Before naming classes, run the CSS class pre-implementation reuse audit (`.claude/rules/css-layout.md`).
- **Structured data.** If the audit recommends marking the TL;DR as `abstract` or `description` in JSON-LD, read the prerender JSON-LD builders first.
- **PT shape.** Any PT written by migration carries `markDefs: []` and `marks: []`, and array fields use `[_key==...]` paths.
- **Upstream dependencies:** none known. At activation, check `docs/backlog/` for in-flight epics touching detail page templates or the `excerpt` field.

### Schema field proposal

Settled in Phase 1. The candidate shape for review:

| Field | What it is | Example value | Why it matters |
|-------|-----------|---------------|----------------|
| `tldr` (array of short PT blocks or strings, capped) | The reader-facing short summary shown at the top of a detail page | "Three rules stop an AI agent shipping unreviewed copy: …" | One place to author it means one look on the site, and a clean field for AEO/GEO |

## Model & Mode [REQUIRED]

`/model opus` with plan mode for the Pre-Execution Gate. The audit-to-pattern decision is high-ambiguity and crosses schema, query, component and content.

## Non-Goals

- Rewriting TL;DR copy. Migration moves text verbatim. Copy edits go through `/st-red-pen` separately.
- Taxonomy, tool, project and series `description` fields. They are entity descriptions, not intros.
- Meta descriptions and SEO fields. Settled in Phase 1: the TL;DR does not feed them. The one structured-data change, JSON-LD `abstract`, is a stated Scope item under Query and render.
- Publishing. The agent stops at drafts.
- Renaming the `--st-blockquote-*` tokens. Inset reads them as they are. (Scope gained the Inset item on 2026-12-02; Non-Goals re-read, no conflict.)

## Close-out review

| **Collaboration** | 2h 40m active across 2 days, 2026-11-30 to 2026-12-02 · 8 messages from Bex · measured 2026-12-02 by `pnpm collab:time 292` |

### Acceptance criteria

| Criterion | Evidence |
|---|---|
| Inventory lists every TL;DR document, with the query | `docs/drafts/ST-292/inventory.md`: export query and classifier recorded; 27 hits in 117 documents, 25 candidates; correction for 2 misfiled rows recorded in the file |
| Industry audit, 8 or more sites, fetched URL and date | `industry-audit.md`: 10 sites fetched 2026-12-02 by curl; 4 refused (403) and listed; recommendation names its tradeoff |
| Vspec approved before JSX, CSS or schema | Phase 0 approved 2026-12-02 before `20bebf6b`; Inset revision re-approved before `db5a1acd` |
| Schema deployed; MCP write succeeds | `npx sanity schema deploy` 2026-12-02 (1/1). Writes were made with the Sanity client (`sanity exec`), not an MCP write tool; the MCP check was `documents_validate` on 4 migrated drafts: 4 valid against the deployed schema (custom word-count rule not run by that tool) |
| GROQ count of TL;DRs left in body PT is 0 | `docs/drafts/ST-292/acceptance-check.mjs`, 2026-12-02: 25 of 25 hold `tldr`; 0 with a TL;DR label left (latest version of each, drafts included) |
| Every patch approved first; nothing published | 4 batch proposals and the italics change, each approved in an AskUserQuestion before writing (Migration log); 25 drafts, 0 published |
| Article, node, case study identical in both themes | Local dev, 2026-12-02: computed styles identical across all three types in light and dark (3px rule rgb(255,36,125); 16px inset; label rgb(185,28,104) light / rgb(255,77,153) dark, 11px IBM Plex Mono; body 18px roman). Case study checked with a TL;DR injected into the dev response, as none has one |
| Smoke and validators pass | `pnpm test:smoke` 84 passed (after the Inset change); `validate:content` exit 0 (after #303); `validate:tokens`, `validate:contrast` pass; `test:unit` 30 pass; `test:export-draft` 10 pass |

### Visual QA

Approved by Bex 2026-12-02. Comparison table: `docs/drafts/ST-292/vqa.md` (design-reviewer agent plus computed styles on local dev, both themes); every row Match after `d322d87f` replaced four raw rem values with tokens. Final `pnpm test:smoke` after that fix: 84 passed.

### What didn't work

- The epic's Background missed SUG-135, which had already standardised TL;DRs; the start review found it. The Background claim came from a grep for field names, not from reading earlier epics.
- The inventory classifier read a callout `title` as a section heading, so 2 rows were misfiled until the callout check found them.
- The component plan changed after Phase 0 sign-off (Callout variant, then Inset), costing a revert, a vspec redraw and a second approval.
- A commit landed out of order (web before design system) and was redone before anything was pushed.
- Batch 1 left the TL;DR quote in the body on 5 pieces whose old section also held body text, so it showed twice once published (Bex found it on sanity-table-authoring-ux). The write script chained two `.unset()` calls on one patch and the Sanity client kept only the second. The acceptance check looked for leftover TL;DR labels, not repeated text, so it passed. Fixed 2026-12-02: one combined unset per piece (`docs/drafts/ST-292/migration-batch-1-fix.plan.json`), published on Bex's instruction; `docs/drafts/ST-292/duplicate-check.mjs` over all 25 now reports 0 duplicates, and the live page shows the TL;DR once.
- The 60-word cap was set from the audit, but 15 of 24 existing TL;DRs exceed it, so the warning shows on most migrated pieces.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| `validate:content` crashed: image rules read AI tools from the wrong file | implementation | #303, fixed and closed in this epic |
| Glossary lead definition renders as a quotation | implementation | #304 |
| `component-registry.json` still lists Blockquote | implementation | #105 (already open: the file is generated and stale by 30 components) |
| Publish the 25 migrated drafts | content | declined as an issue: it is a Post-ship check below, owed by Bex after the code is live |
| Long TL;DRs (15 of 24 over 60 words) | content | declined: copy edits are a Non-Goal; `/st-red-pen` per piece when Bex wants |

### Friction line

An epic's Background stated "no pattern exists" from a grep, and an earlier shipped epic (SUG-135) had already decided the pattern.

## Post-ship checks

- [x] **Publish the 25 migrated drafts only after the code is live** — 2026-12-02: code live (bundle carries the tldr queries), then 21 already-live pieces published on Bex's instruction via `publish_documents`. The 4 never-published drafts (fire alarm, control group, witness, platforms-are-adjacent) stay drafts for their own review. (person-only, Bex in Studio). Published before the deploy, those pages lose their TL;DR, because the old body copy is removed and the live site does not yet render the field. List: `docs/drafts/ST-292/migration-batch-{1..4}.md`.
- [x] After publishing, open one node, one article and /ai-ethics on sugartown.io — 2026-12-02: all three show the TL;DR region, 0 TL;DR links in On this page, the claude-vs-devtools TL;DR sits below its Nomenclature notice, the old AI Ethics callout is gone: the TL;DR block shows after the metadata card, and "TL;DR" is not in On this page.
- [x] View source of one published node: the JSON-LD block carries `abstract` — 2026-12-03, after the `d8971c59` deploy: `curl` of /nodes/claude-vs-devtools-a-cautionary-tale-of-assumed-striping shows `"abstract":"Claude had full access to style.css…"`. (owed: the prerendered HTML updates at the next Netlify build) (prerender, `c3c5ac18`).

## Related

- **GitHub:** [#292](https://github.com/bex-sugartown/sugartown/issues/292)
- **Epic template:** `docs/epic-template.md`. Complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time.
