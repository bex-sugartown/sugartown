---
**Epic:** ST-195 — Answer surface: Phase 0 vspec for asking the content a question
**Issue:** [#195](https://github.com/bex-sugartown/sugartown/issues/195)
**Status:** Done
**Priority:** High
**Merge strategy:** (b) Single close-out — one long-lived branch, one CHANGELOG line at the end
**Visual:** yes
**Vspec:** `docs/shipped/ST-195-answer-surface-phase-0-vspec.vspec.html`
---

# ST-195 — Answer surface: Phase 0 vspec for asking the content a question

A reader-facing surface where a visitor asks a question and sees a cited answer, designed and signed off before any code.

## Background

The north-star PRD adds a read-only content-delivery LLM. Any surface that shows its answers is a new visual format, so the Phase 0 visual spec gate applies (`CLAUDE.md` §Phase 0 visual spec gate). Site search (#39, SUG-36) has no engine or surface yet. Bex decided on 2026-12-31 that search and answers are one surface (PRD Open Decision 5), so this vspec covers both and #39 builds it.

## Objective

After this epic there is an approved vspec for the combined search and answer surface, with the six navigation-annotation items answered for its header entry point. No JSX, CSS or schema is written. The epic touches the vspec file and the epic docs only.

## Metadata plan

Not applicable, no content piece.

## Scope

- [x] Decide fold-in versus separate surface with #39 and record it — layer: docs (2026-12-31: one surface, built by #39)
- [x] Vspec: header entry point on desktop and phones, beside the logo, navigation, CTA and theme toggle — layer: design
- [x] Vspec: `/search` results grouped by type, with no-query, no-results, loading and error states — layer: design
- [x] Vspec: the surface with search results only, since #39 ships them before answers exist — layer: design
- [x] Answer the open questions in `docs/backlog/SUG-36-site-search.md` — layer: docs
- [x] Vspec: input, answer, per-sentence citations, "not covered" state, loading and error states, mobile collapse — layer: design
- [x] Vspec: AI labelling per `ai-ethics-and-operations.md` principle 13, naming sources used — layer: design
- [x] Vspec: accessibility annotations for keyboard order and screen reader announcement of answers — layer: design
- [x] Component choice audit and CSS class naming table, as `react.md` and `css-layout.md` require — layer: design

## Phases

Single phase.

## Acceptance Criteria

- [x] Vspec exists at the path above and Bex has signed off in the Phase 0 gate
- [x] Every class name in the vspec is semantic and passes the CSS reuse audit
- [x] The "not covered" state is shown, not implied
- [x] The vspec shows the surface both with and without an answer
- [x] Relationship to #39 is recorded in both epic docs

## Human QA Walkthrough — example local pages

Not applicable — no shared CSS, token, or multi-page component changes at this stage. Activation audit for the implementing epic: read `apps/web/src/App.jsx`, list every page type the surface mounts on, and build the walkthrough table per `docs/epic-template.md`.

## Technical notes

- **Content Write Gate:** does not fire.
- **Schema changes:** none.
- **Upstream dependencies:** #194 is done (2026-12-31): results can appear as a reader types; an answer costs a model call, so it runs only when asked for. The #39 decision is made. #39 is blocked on this vspec.
- **Activation audits:** read `.claude/rules/react.md` §Component choice gate and `.claude/rules/css-layout.md` §CSS class pre-implementation reuse audit (both path-scoped and not loaded at Phase 0).

## Model & Mode [REQUIRED]

`/model sonnet`: vspec authoring against an existing design system.

## Non-Goals

Any implementation code; the retrieval or model choice; write access of any kind.

## Related

- **GitHub:** [#195](https://github.com/bex-sugartown/sugartown/issues/195)
- **PRD:** `docs/briefs/north-star-ontology-second-brain-prd.md` §7b

---

## Close-out review

Code review: not applicable, the diff holds a vspec and docs. Smoke tests: skipped under step 1b (docs only); CI's run on the PR is the evidence. Schema, Chromatic and data pipeline steps: not applicable.

### Acceptance criteria

All met. Bex approved the vspec as drawn on 2026-12-31, with its class table, component audit, copy and open decisions. `validate:vspec-contrast` passes 14 of 14 pairs in both themes.

One Scope item changed with that approval: on phones the search button sits in the header, not in the menu, and the theme button moves to the menu only.

### What didn't work

Citation numbers inside a Callout measured 3.62:1 in light. The live site has the same fault; #39 Phase 1 fixes it.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Citation number colour inside a Callout | implementation | #39 Scope, Phase 1 |
| Optional `summary` on List rows | implementation | #39 Scope, Phase 1 |

### Friction line

none

---

## Post-ship checks

- none
