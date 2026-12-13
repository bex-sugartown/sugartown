---
**Epic:** ST-148 — Design system docs research and PRD
**Issue:** [#148](https://github.com/bex-sugartown/sugartown/issues/148)
**Status:** Backlog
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

- [ ] `git ls-files docs/briefs/ds-docs-research/` lists a `README.md` and at least one research note
- [ ] A PRD file exists in `docs/briefs/ds-docs-research/` and is committed
- [ ] Each follow-up epic the PRD proposes is filed with `/new-epic` or declined with a reason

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
