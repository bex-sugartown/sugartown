---
**Epic:** ST-148 — Design system docs research and PRD
**Issue:** [#148](https://github.com/bex-sugartown/sugartown/issues/148)
**Status:** Done
**Priority:** Medium (set 2026-12-13). Canonical for DS usage docs: SUG-204 [#66](https://github.com/bex-sugartown/sugartown/issues/66) merged in and closed.
**Merge strategy:** (b) Single close-out — one long-lived branch, one CHANGELOG line at the end
**Visual:** no
---

# ST-148 — Design system docs research and PRD

Collect design-system docs research in `docs/briefs/ds-docs-research/` and draft the PRD from it.

## Background

Bex wants a PRD that scopes design-system documentation. The research notes come first, then the PRD. Both live in `docs/briefs/ds-docs-research/` so the research and the requirements stay together. Reference surfaces: `docs/briefs/`, `docs/briefs/design-system/`, `.claude/skills/sugartown-prd-writer`.

## Objective

After this epic, `docs/briefs/ds-docs-research/` holds the research notes and a PRD drafted with the `sugartown-prd-writer` skill. Layers touched: docs only. No Sanity schema, GROQ, React, or content change.

## Scope

- [ ] Keep `docs/briefs/ds-docs-research/` as the home for research and artifacts, with its `README.md` (layer: docs)
- [ ] Collect the research notes as markdown files in that directory (layer: docs)
- [ ] Draft the PRD in that directory with `sugartown-prd-writer` (layer: docs)
- [ ] Review the PRD and decide which follow-up epics to file (layer: docs)
- [ ] Treat the SUG-204 candidate list below as PRD input: the PRD keeps, merges or drops each one with a reason (layer: docs)

## Input from SUG-204 (merged 2026-12-13)

SUG-204 carried eight Storybook usage docs that SUG-152 (shipped) deferred until a docs-framework review. That review is this epic, so the list is input to the PRD, not a pre-approved plan. The original doc is in git at `0351410e:docs/backlog/SUG-204-ds-usage-docs-deferred-phases.md`.

| Candidate usage doc | Format in SUG-204 | Note at merge |
|---|---|---|
| Chip / Tag taxonomy | A | Was blocked on the Chip API settling; re-check |
| Card composition rules | A | |
| Responsive breakpoints | A | |
| Semantic vs primitive tokens | A | |
| Grid usage | B (MDX + stories) | |
| Component naming decisions | A | Overlaps the semantic-component-names rule (#292) |
| PageHeader pattern | B (MDX + stories) | |
| Archive page patterns | A | |
| Contributing: category-taxonomy section | edit existing story | |

Any doc the PRD keeps that adds stories follows #353's snapshot rule (one story per variant), because Chromatic stays on the free plan.

## Phases

Single phase.

## Acceptance Criteria

- [x] `git ls-files docs/briefs/ds-docs-research/` lists a `README.md` and at least one research note
- [x] A PRD file exists and is committed: `docs/briefs/design-system/ds-backbone-prd.md` (#432). Amended 2026-12-22: the PRD lives with the other DS briefs, and the research folder links to it.
- [x] Each follow-up epic the PRD proposes is filed or declined with a reason: see `docs/briefs/ds-docs-research/2026-12-22-sug-204-disposition.md`

## Human QA Walkthrough — example local pages

Not applicable — no shared CSS, token, or multi-page component changes.

## Technical notes

- **Content Write Gate:** does not fire. No Sanity writes.
- **Schema changes:** none.
- **Upstream dependencies:** none. No in-flight epic touches `docs/briefs/ds-docs-research/`.
- **Activation audits:** read `docs/briefs/design-system/PROJ-003-design-system-prd.md` before drafting, so the new PRD does not duplicate or contradict it.
- **Model & Mode:** `/model sonnet`. Document drafting needs no plan-mode handoff.

## Model & Mode [REQUIRED]

`/model sonnet`. The work is document drafting with no architecture decision.

## Non-Goals

- No design-system code, token, Storybook, or Sanity change. The PRD scopes work; it does not do it.

## Related

- **GitHub:** [#148](https://github.com/bex-sugartown/sugartown/issues/148)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
- **PRD skill:** `.claude/skills/sugartown-prd-writer`

---

## Close-out review

**Collaboration time:** 4h 25m active across 3 days, 2026-10-05 to 2026-12-21 · 34 messages from Bex · measured 2026-12-22 by `pnpm collab:time 148`.

**Code review:** N/A. Close-out step 1c covers `feat`, `fix` and `refactor` commits; this epic's commits are docs only.

### Acceptance criteria

- [x] `git ls-files docs/briefs/ds-docs-research/` lists `README.md` and two research notes (`2026-12-21-guardrails-audit.md`, `leaders-on-governance-and-contracts.md`), plus `2026-12-22-sug-204-disposition.md`.
- [x] A PRD file exists and is committed. It is `docs/briefs/design-system/ds-backbone-prd.md` (#432), not in the research folder. The criterion is amended; the README links to it.
- [x] Each follow-up the PRD proposes is filed or declined: #433 to #440, #443, #445, #447 and #450, all filed 2026-12-21. SUG-204's nine candidates are dispositioned in `2026-12-22-sug-204-disposition.md` (4 dropped, 3 merged into #438 or #440, 1 kept unfiled, 1 superseded by the Chip contract).

### What didn't work

The epic named one output location and the PRD shipped under another epic's folder. The SUG-204 keep, merge or drop table was a Scope item that no session did until close-out.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Responsive breakpoints Foundations page | implementation | declined for now: not component-specific, file when a session next changes a breakpoint |
| FigJam board update from the guardrails audit §4b | workflow-docs | declined: the draft board exists and the live board is untouched on purpose; Bex decides when to swap it |

### Friction line

The PRD went to a different folder than the epic said, so a Scope item (the SUG-204 table) stayed open until close-out.

---

## Post-ship checks

none
