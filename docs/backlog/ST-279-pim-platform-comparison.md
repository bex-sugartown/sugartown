---
**Epic:** ST-279 — PIM platform comparison
**Issue:** [#279](https://github.com/bex-sugartown/sugartown/issues/279)
**Status:** Backlog
**Priority:** not set (scope to be confirmed at activation)
**Merge strategy:** (a) Merge-as-you-go — commits on `main`, one CHANGELOG line at the end
**Visual:** yes
**Vspec:** `docs/drafts/ST-279/ST-279-pim-platform-comparison.vspec.html`
---

# ST-279 — PIM platform comparison

A PIM (product information management) version of the ST-177 CMS comparison: one FigJam board in Pink Moon light, a "same job, different name" table and a "where they differ" table, every cell checked against vendor documentation.

## Background

ST-177 (#177) built the CMS comparison and recorded its layout as a template, `docs/briefs/platform-comparison-template.md`, for PIM and the other content-data platforms. ST-177's Non-Goals deferred PIM to its own epic; Bex approved filing it on 2026-11-29.

## Objective

After this epic there is a PIM comparison board, a committed SVG in `docs/diagrams/`, and a red-pen claim table, built from the template. Layers: design (FigJam) and docs. Not touched: Sanity, React, Studio, the live site.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] Pick the platform columns and the "same job" rows, starting from the template's PIM examples: product model, attribute families, variants and options, enrichment workflow, channel syndication — layer: docs. Phase 1.
- [ ] Vspec from `docs/conventions/vspec-template.html`, reusing ST-177's colour and font mapping — layer: docs. Phase 1.
- [ ] FigJam board, committed SVG and red-pen claim table, every cell sourced to a vendor page fetched during the epic — layer: design, docs. Phase 2.

## Phases

| Phase | Scope | Gate |
|---|---|---|
| 1 | Columns, row set, vspec | Phase 0 vspec sign-off |
| 2 | Board, SVG, red-pen table | none |

## Acceptance Criteria

- [ ] The board keeps the template's four "differ" rows, or the epic records why one was replaced.
- [ ] Every cell in the red-pen table cites a vendor documentation URL fetched during the epic; no blank Evidence cell.
- [ ] The SVG is committed to `docs/diagrams/` before any upload or publish.

## Human QA Walkthrough — example local pages

Not applicable — no site pages change.

## Technical notes

- **Activation audit:** read `docs/briefs/platform-comparison-template.md`, `docs/diagrams/redpen-cms-platform-comparison.md` and the ST-177 shipped doc for the build method and what went wrong.
- **Activation audit, columns:** confirm the platform list with Bex. Candidates: Akeneo, Salsify, inRiver, commercetools product model, Shopify product model.
- **Content Write Gate:** does not fire; no Sanity writes. **Schema changes:** none.
- **Technical diagram red-pen gate:** applies in full.

## Model & Mode [REQUIRED]

`/model sonnet`: diagram building, vendor-doc research and a claim table; no architecture decision.

## Non-Goals

- Publishing the board or any write-up; that needs its own decision.
- Changing the CMS comparison.

## Related

- **Relates to:** [#177](https://github.com/bex-sugartown/sugartown/issues/177) (ST-177, CMS comparison)
- **Template:** `docs/briefs/platform-comparison-template.md`
