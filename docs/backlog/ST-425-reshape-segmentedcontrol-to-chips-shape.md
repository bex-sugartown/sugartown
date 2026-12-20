---
**Epic:** ST-425 — Reshape SegmentedControl to Chip's shape
**Issue:** [#425](https://github.com/bex-sugartown/sugartown/issues/425)
**Status:** Backlog
**Priority:** 🟣 Soon
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** yes
**Vspec:** `docs/drafts/ST-425/ST-425-reshape-segmentedcontrol-to-chips-shape.vspec.html`
---

# ST-425 — Reshape SegmentedControl to Chip's shape

SegmentedControl keeps its own component and group behaviour, and takes Chip's surface: border, fill, radius, resting cue and selected state, with no bezels.

## Background

#400 decided on 2026-12-19 that SegmentedControl stays separate from Chip, because it is a group (arrow-key selection, one active value) and Chip is one element. The visual reshape was out of that epic's scope and was never filed. Today `SegmentedControl.module.css` already shares some Chip values (1px `--st-chip-border`, `--st-state-hover-glow`, `--st-state-pressed-shade`) and differs on others (`--st-radius-xs` where Chip uses `--st-radius-tag`, transparent fill, muted rest label). Consumers: `CwvSnapshot.jsx`, `ViewToggle.jsx`, `ArchivePage.jsx`. It runs after #424 so it matches Chip's final Tag and Badge look.

## Objective

After this epic, a SegmentedControl option looks like a selectable Chip: same border, fill, radius, resting cue (ST-361: an interactive control rests on a text-colour border) and selected state, with no bezel or inset track. Group behaviour, the `pill` and `icon` variants and the API stay. Layers touched: DS CSS, SegmentedControl stories and docs, vspec. No schema, GROQ or content change.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] **Comparison table (Phase 0 vspec).** `SegmentedControl.module.css` against `Chip.module.css` after #424: border, fill, radius, padding, min-height, type, rest, hover, pressed, selected, focus and forced-colours, each Shared or Differs with file and line — layer: vspec
- [ ] **Target look per variant.** What `pill` (connected CWV toggle) and `icon` (archive grid/list/graph) become, annotated for rest, hover, selected, pressed and focus — layer: vspec
- [ ] **CSS reshape.** Move the shared values onto Chip's tokens, remove bezel or track styling, keep the `pill` connected-group layout if the vspec keeps it — layer: DS CSS
- [ ] **Stories and docs.** Update SegmentedControl stories and subtitles to the rule #424 writes, and add the cross-reference note to Chip's docs that a SegmentedControl is a set of exclusive views and a Chip is one toggle or tag (#413 carried this) — layer: Storybook stories
- [ ] **Regression check on consumers.** CWV toggle on `/platform/governance`, archive view toggle, any `ViewToggle` page, in both themes — layer: frontend

## Phases

| Phase | Ships | Gate |
|---|---|---|
| 0 Vspec | Comparison table and target look | Bex signs off the vspec (Tier 1) |
| 1 Reshape | CSS, stories, docs, consumer checks | None |

## Acceptance Criteria

- [ ] The vspec lists each Chip property with Shared or Differs and a file and line for both components.
- [ ] After the reshape, the computed border, fill, radius, font and selected colours of a SegmentedControl option equal a selectable Chip's in both themes, except where the vspec names a deliberate difference, checked by computed-style comparison.
- [ ] The component API and keyboard behaviour are unchanged: `git diff` touches no `SegmentedControl.tsx` props, and the existing arrow-key story assertions pass.
- [ ] Hover, pressed and forced-colours behaviour still follow the interaction-state contract (#262).
- [ ] `pnpm validate:snapshots`, `pnpm validate:story-titles`, `pnpm --filter storybook test:a11y`, `pnpm --filter storybook storybook:build` and `pnpm test:smoke` pass.
- [ ] Chromatic: one human-approved pass, or a deferral recorded (close-out step 4).

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.

## Technical notes

- **Content Write Gate:** does not fire; no content change.
- **Schema changes:** none.
- **Upstream dependencies:** blocked on #424 (Tag and Badge decisions and the story rule). #415 is done. #417 lists SegmentedControl's seven own classes for its allowlist; if this epic renames them, update that triage. Check `docs/backlog/` for in-flight epics touching `SegmentedControl.module.css` and record why each is or is not blocking.
- **Activation audits:** (1) `git grep -n "<SegmentedControl" -- apps packages` for every consumer. (2) Read both CSS files side by side for the comparison table. (3) Read `docs/shipped/ST-361-chip-badge-and-tag-audit.md` for the resting-cue rule.
- **Component choice:** the vspec states why this stays a separate component (#400) and reuses Chip tokens rather than adding a Chip variant or a new class family (`docs/conventions/` component-choice gate).
- **Model & Mode:** `/model sonnet`.

## Model & Mode [REQUIRED]

`/model sonnet`: CSS and story edits against a signed-off vspec; no architecture decision.

## Non-Goals

- Making SegmentedControl a Chip variant: decided against in #400 because group behaviour does not belong in a single-element component.
- Changing the component API, the `pill` and `icon` variant names or keyboard behaviour.
- Reworking Chip itself: that is #424.

## Related

- **GitHub:** [#425](https://github.com/bex-sugartown/sugartown/issues/425)
- **Runs after:** #424. **Prior work:** #400, #413, #415, #361, #262
- **Epic template:** `docs/epic-template.md`
