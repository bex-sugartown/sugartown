---
**Epic:** ST-425 — Rebuild SegmentedControl on Chip and IconButton, as a Pattern
**Issue:** [#425](https://github.com/bex-sugartown/sugartown/issues/425)
**Status:** Backlog
**Priority:** 🟣 Soon
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** yes
**Vspec:** `docs/drafts/ST-425/ST-425-rebuild-segmentedcontrol-on-chip-and-iconbutton.vspec.html`
---

# ST-425 — Rebuild SegmentedControl on Chip and IconButton, as a Pattern

SegmentedControl keeps the group behaviour (one active value, arrow keys, links or buttons) and stops owning button CSS: its `chip` options (variant renamed from `pill`, vspec decision 1) render as Chips and its `icon` options as IconButtons. It becomes a Pattern.

## Background

#400 decided on 2026-12-19 that SegmentedControl stays separate from Chip, because it is a group (arrow-key selection, one active value) and Chip is one element. The visual reshape was out of that epic's scope and was never filed. Decided 2026-12-20 (Bex, in chat): the `icon` variant stays in SegmentedControl but renders each option with IconButton, which already has a `selected` toggle with `aria-pressed`; and once options are built from Chip and IconButton the written rule in `.claude/rules/storybook.md` (Patterns are composites built from components) makes it a Pattern, moved in the same phase as the rebuild. Today `SegmentedControl.module.css` already shares some Chip values (1px `--st-chip-border`, `--st-state-hover-glow`, `--st-state-pressed-shade`) and differs on others (`--st-radius-xs` where Chip uses `--st-radius-tag`, transparent fill, muted rest label). Consumers: `CwvSnapshot.jsx`, `ViewToggle.jsx`, `ArchivePage.jsx`. It runs after #424 so it matches Chip's final Tag and Badge look.

## Objective

After this epic, a `chip`-variant option is a selectable Chip and an `icon` option is an IconButton, so both carry Chip-family border, fill, radius, resting cue (ST-361: an interactive control rests on a text-colour border) and selected state, with no bezel or inset track. SegmentedControl's own button CSS is gone; it keeps only group layout and behaviour. An option with an `href` still renders as a link. The story title moves to `Patterns/SegmentedControl`. Layers touched: DS component and CSS, IconButton (an `href` path, or a link wearing IconButton's look: the vspec decides), SegmentedControl stories and docs, registry, vspec. No schema, GROQ or content change.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] **Comparison table (Phase 0 vspec).** `SegmentedControl.module.css` against `Chip.module.css` after #424: border, fill, radius, padding, min-height, type, rest, hover, pressed, selected, focus and forced-colours, each Shared or Differs with file and line — layer: vspec
- [ ] **Target look per variant.** What the `chip` variant (connected CWV toggle) and `icon` (archive grid/list/graph) become, annotated for rest, hover, selected, pressed and focus — layer: vspec
- [ ] **Rebuild on Chip and IconButton.** `chip`-variant options render as Chip (`variant="tag" size="sm"`, joined, no hover lift), `icon` options as IconButton with `selected`; remove `.pillSegment`, `.iconBtn` and their state rules; keep group layout and keyboard behaviour. Link options (`href`) keep working — layer: DS component, DS CSS
- [ ] **IconButton link path.** IconButton renders only `<button>`. Either add `href` support (a link through the DS link seam, as Chip does) or render links in IconButton's look. The vspec records the choice and the Component choice audit — layer: DS component
- [ ] **Move to Patterns.** Change the story `title` to `Patterns/SegmentedControl`, update the `docs/conventions/component-registry.md` row and every doc link to the old story path — layer: Storybook, docs
- [ ] **Stories, Snapshot and docs.** Stories follow the rule #424 writes: one story per state or variant, subtitles that name a variant. Add `Snapshot (Chromatic)` with one row per variant (pill, icon, sort direction) and remove the snapshot flag from `PillSortDirection` so the one-snapshot-per-component Chromatic rule (#353) holds. Add the note to Chip's and SegmentedControl's docs that a SegmentedControl is a set of exclusive views and a Chip is one toggle or tag (carried from #413) — layer: Storybook stories
- [ ] **Regression check on consumers.** CWV toggle on `/platform/governance`, archive view toggle, any `ViewToggle` page, in both themes — layer: frontend

## Phases

| Phase | Ships | Gate |
|---|---|---|
| 0 Vspec | Comparison table and target look | Bex signs off the vspec (Tier 1) |
| 1 Rebuild | Component rebuild, IconButton link path, Pattern move, stories, Snapshot, docs, consumer checks | None |

## Acceptance Criteria

- [ ] The vspec lists each Chip property with Shared or Differs and a file and line for both components.
- [ ] `SegmentedControl.module.css` no longer declares a border, fill, radius or selected rule for an option (`grep -nE "border|background|radius" SegmentedControl.module.css` shows group layout only), and each option renders a Chip or IconButton.
- [ ] The sidebar lists SegmentedControl under Patterns, and `pnpm validate:story-titles` and `pnpm validate:registry-stories` pass.
- [ ] `Snapshot (Chromatic)` has one row per variant and is the only snapshotted SegmentedControl story, checked by `pnpm validate:snapshots`.
- [ ] A link option still navigates: ViewToggle's archive and graph options keep their `href`, checked in `test:smoke` or a manual pass on `/articles` and the site graph page.
- [ ] After the rebuild, the computed border, fill, radius, font and selected colours of a SegmentedControl option equal a selectable Chip's in both themes, except where the vspec names a deliberate difference, checked by computed-style comparison.
- [ ] SegmentedControl's props and keyboard behaviour are unchanged: `git diff` shows no change to its exported prop types, and the existing arrow-key story assertions pass. Any IconButton prop added is optional.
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
- **Component choice:** the vspec states why this stays a separate component (#400) and composes Chip and IconButton rather than adding a Chip variant or a new class family (`.claude/rules/react.md` §Component choice gate, which is path-scoped: open it at Phase 0). ButtonGroup is a layout-only wrapper and has no selection behaviour, so it is not a substitute; the vspec says so.
- **Activation audits, added 2026-12-20:** read `SegmentedControl.tsx` for the roles and attributes it sets on options (`aria-pressed`, `role`, tabindex), and compare with Chip `filter` (`aria-pressed`) and IconButton `selected` before choosing the Chip variant; read `IconButton.tsx` (renders `<button>` only) and `ViewToggle.jsx` for the link options.
- **Related issue:** #417 (`validate:variant-css`) lists SegmentedControl's seven own classes for its allowlist; after this epic they go, so update that triage.
- **Model & Mode:** `/model sonnet`.

## Model & Mode [REQUIRED]

`/model sonnet`: CSS and story edits against a signed-off vspec; no architecture decision.

## Non-Goals

- Making SegmentedControl a Chip variant: decided against in #400 because group behaviour does not belong in a single-element component. It composes Chips; it is not one.
- Changing SegmentedControl's other props or its keyboard behaviour. The `pill` variant is renamed `chip` (Bex, 2026-12-20, vspec decision 1), which supersedes the earlier ban on renaming variants.
- Dropping the `icon` variant in favour of ButtonGroup: ButtonGroup has no one-active-value or arrow-key behaviour, and ViewToggle relies on link options.
- Reworking Chip itself: that is #424.

## Related

- **GitHub:** [#425](https://github.com/bex-sugartown/sugartown/issues/425)
- **Runs after:** #424. **Prior work:** #400, #413, #415, #361, #262
- **Epic template:** `docs/epic-template.md`

## Close-out review

**Collaboration time.** 5h 50m active across 1 day, 2026-12-20 · 48 messages from Bex · measured 2026-12-20 by `pnpm collab:time 425`.

**Code review.** `Reviewed: code-review medium d342b831^..HEAD; found 5, fixed 2, declined 3` (trailer on `c4a6c857`). Fixed: Chip links set `aria-current` for every caller (now an opt-in prop); five unused `--st-segmented-*` tokens and two stale comments. Declined: unknown `variant` renders the icon group (no caller passes the old `pill`; checked by `git grep`); empty `aria-label` on an icon option with no label (the options type already makes `ariaLabel` the caller's job and no caller omits it); arrow keys do not move focus (pre-existing, filed as #430).

### Acceptance criteria

- Vspec property table: done in the vspec (Phase 0 signed off 2026-12-20).
- Group layout only in `SegmentedControl.module.css`: done, `.group` and `.iconGroup` only; the variant-css allowlist lost its three SegmentedControl entries.
- Sidebar and validators: `validate:story-titles`, `validate:registry-stories`, `validate:snapshots` pass; story is `Patterns/SegmentedControl`.
- One Snapshot story, one row per variant: done.
- Link option still navigates: `pnpm test:smoke` 102 passed.
- Computed style equals a selectable Chip's: seen for the rest state on `/articles` (24px, radius 0, 11.2px, -1px overlap); hover, pressed and dark theme were not seen rendered by me. Bex approved Visual QA on that basis, 2026-12-20.
- Props and keyboard unchanged: not met by design. `variant` renamed `pill` to `chip`, `className` removed (no caller), `iconPosition` added (all vspec decisions); arrow-key assertions pass.
- Interaction-state contract: `validate:states` passes; forced colours come from Chip and IconButton, not re-tested rendered.
- Checks: `pnpm lint`, `test:a11y` (208 files), `storybook:build`, `test:smoke` pass.
- Chromatic: deferred to `/st-ship` (Bex, 2026-12-20).

### What didn't work

Two rule-file edits were attempted before showing a diff (registry row), reverted at once; the smoke hover-on-touch gate caught an unguarded `:hover` in the new group CSS; the Snapshot Default story first rendered icon names as text.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Arrow keys do not move focus in SegmentedControl | implementation | #430 |
| Hover, pressed, 293px and dark theme of SegmentedControl not seen rendered | implementation | declined as an issue: the three checks are listed under Post-ship checks and run at `/st-ship` |

### Friction line

A rule-file doc (`component-registry.md`) was edited before its diff was shown, and a story rendered icon names because Controls mappings do not apply to the Snapshot story.

---

## Post-ship checks

- [ ] Chromatic diff for `Patterns/SegmentedControl` Snapshot approved: person, at `/st-ship`.
- [ ] Chip sort and CWV toggles show pink border and glow on hover with no lift, light and dark: person, `/articles` and `/platform/governance`.
- [ ] The 293px sort case keeps three chips on one line: person, Storybook story "Chip, Sort direction".
