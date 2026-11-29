---
**Epic:** ST-280 — DAM platform comparison
**Issue:** [#280](https://github.com/bex-sugartown/sugartown/issues/280)
**Status:** Backlog
**Priority:** not set (scope to be confirmed at activation)
**Merge strategy:** (a) Merge-as-you-go — commits on `main`, one CHANGELOG line at the end
**Visual:** yes
**Vspec:** `docs/drafts/ST-280/ST-280-dam-platform-comparison.vspec.html`
---

# ST-280 — DAM platform comparison

A DAM (digital asset management) version of the ST-177 CMS comparison: one FigJam board in Pink Moon light, a "same job, different name" table and a "where they differ" table, every cell checked against vendor documentation.

## Background

ST-177 (#177) built the CMS comparison and recorded its layout as a template, `docs/briefs/platform-comparison-template.md`, for DAM and the other content-data platforms. ST-177's Non-Goals deferred DAM to its own epic; Bex approved filing it on 2026-11-29.

## Objective

After this epic there is a DAM comparison board, a committed SVG in `docs/diagrams/`, and a red-pen claim table, built from the template. Layers: design (FigJam) and docs. Not touched: Sanity, React, Studio, the live site.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] Pick the platform columns and the "same job" rows, starting from the template's DAM examples: asset model, metadata schema, renditions, rights and expiry, search, delivery — layer: docs. Phase 1.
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
- **Activation audit, columns:** confirm the platform list with Bex. Candidates: AEM Assets, Bynder, Cloudinary, Sanity Media Library, Contentful assets.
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
