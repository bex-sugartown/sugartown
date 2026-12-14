---
**Epic:** ST-361 — Chip badge and tag audit: static vs interactive compliance
**Issue:** [#361](https://github.com/bex-sugartown/sugartown/issues/361)
**Status:** Backlog
**Priority:** 🟣 Medium
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** yes
**Vspec:** `docs/drafts/ST-361/ST-361-chip-badge-and-tag-audit.vspec.html`
---

# ST-361 — Chip badge and tag audit: static vs interactive compliance

Audit the Chip primitive (`variant="badge"`, `variant="tag"`, and the `href` / `onClick` interactive modes) against current badge, chip and tag guidance, then make static and interactive chips differ in name, type and resting style.

## Background

**Current state.** One `Chip` component (`packages/design-system/src/components/Chip/`) renders three jobs: status badges (`variant="badge"`, dot + uppercase), taxonomy tags (`variant="tag"`), and interactive chips (`href` → link, `onClick` → `<button>` with `aria-pressed`). A static `<span>` chip and a linked chip look the same at rest; `.interactive` adds only `cursor: pointer` and hover effects, so on touch there is no visible difference.

**Why now.** A 2026-12-14 review of Friedman (2025) against GOV.UK Tag, Atlassian Lozenge/Tag and Carbon Tag found the field agrees that static indicators and interactive controls must look different. Chung (2024) was the reference when the Chip variants were set up (SUG-88); the two sources disagree on what a "tag" is (see Sources), and Pink Moon's naming follows Friedman, not Chung.

**Reference surfaces.** Every page rendering Chip: cards (tags, tools), detail-page metadata, FilterBar, glossary chips (SUG-211), MediaLabel (AI image label, ST-181), List badge rows (ST-269).

## Sources

Cite both in any documentation update this epic produces (Chip README, Storybook Guidelines, glossary terms).

| Source | Date | Position |
|---|---|---|
| Vitaly Friedman, [Badges vs. Pills vs. Chips vs. Tags](https://www.linkedin.com/pulse/badges-vs-pills-chips-tags-vitaly-friedman-uo8ie/), LinkedIn | 2025-04-01 | Badge = always static (status, counts). Tag = umbrella, static (display-only, data) or interactive (filter, selection). Chip/pill = style name for interactive tags. Static and interactive must look different. Name by job ("status badge", "filter tag"). 48px touch target, 8px between interactive items. |
| Vitaly Friedman, [LinkedIn post re-sharing the article](https://www.linkedin.com/feed/update/urn:li:activity:7537773264744443904/) | 2026-12-13 (read 2026-12-14) | Same rules as the article, condensed. Changes: names "Filter chips" as the example (the article said "filter tags"); new design-system list (Cedar, eBay, GE, Nordhealth, ServiceNow, Škoda, Twilio, Uber, Visa, Watson; recommended: Cedar, ServiceNow, Twilio, Uber, Visa). A comment (Eduardo Mota) adds the markup rule: a static badge is a `span`, an interactive tag is a `button` or link, and a removable filter tag's remove control is its own button named "Remove {label}", not a clickable × inside the label. |
| Alex Chung, [UX Drill 01 — Tags, Badges, and Chips](https://medium.com/@alexisyehachung/ux-drill-01-d69a1069945e), Medium | 2024-05-15 | Badge = static, count or status (cites M3: a dot or number). Tags = chips, both interactive; the name differs by company. Filter chips need selected and unselected states. |

**Where they differ** (read 2026-12-14):

| Question | Chung 2024 | Friedman 2025 | Pink Moon today |
|---|---|---|---|
| Can a tag be static? | No, tags = chips = interactive | Yes: display-only and data tags | Yes: `variant="tag"` with no `href`/`onClick` is a `<span>` (follows Friedman) |
| What is a badge? | Count or status; M3 reduces it to a dot or number | Status, notifications, feedback; text allowed ("draft", "new") | Status text plus a dot (follows Friedman) |
| Can a badge be interactive? | No | No | Not prevented: `variant="badge"` accepts `href` and `onClick` (0 callers today) |
| Selected state for filter chips | Required | Implied (selection tags behave like checkboxes) | `isActive` + `aria-pressed` (compliant) |
| Dismissible filter tags | Mentioned as an interaction | A named type, with remove and clear | Absent: FilterBar has "Clear all" only |
| Shared citations | Uber Base Tag, Adham Dannaway LinkedIn post | Uber Base Tag, Adham Dannaway image | — |

Corroborating systems read 2026-12-14: GOV.UK Tag (status only, never a link or button, must look different from interactive), Atlassian Lozenge vs Tag (status vs metadata), Carbon Tag (read-only, dismissible, selectable, operational; interactive variants get a border). Material 3 and Polaris pages did not load and were not checked.

## Objective

After this epic, a reader can tell a static chip from an interactive one at rest, on any input device; the type system forbids an interactive badge; the Chip README and Storybook Guidelines name each job (status badge, display tag, link tag, filter chip) with both sources cited. Layers: DS component TypeScript and CSS, Storybook stories and Guidelines docs, README. Not in scope: Sanity schema, GROQ, content.

## Metadata plan

Not applicable, no content piece. Glossary candidates found 2026-12-14 (none of 93 existing terms covers them): Badge, Chip, Tag. `/st-glossy` creates them separately, citing the two sources above.

## Scope

- [ ] Audit table: every `<Chip` caller in `apps/web/src` and `packages/design-system/src` (18 files in apps/web, grep 2026-12-14) classified as status badge / display tag / link tag / filter chip, flagging any whose job and variant disagree — layer: audit
- [ ] Resting-state cue that distinguishes interactive chips from static ones, specified in the vspec — layer: DS CSS
- [ ] `ChipProps` as a discriminated union so `variant="badge"` cannot take `href` or `onClick` — layer: DS TypeScript
- [ ] Migrate the 1 remaining `variant="status"` caller to `variant="badge"`; decide whether to remove the alias — layer: frontend
- [ ] Decide dismissible filter tags for FilterBar (build, or record as a non-goal with reason). If built, the remove control is its own `<button>` named "Remove {label}" (see Sources, 2026-12-13 post) — layer: DS component
- [ ] Fix MediaLabel: a toggle marked `role="img"` is announced as an image; make it a button reporting `aria-expanded` — layer: DS component
- [ ] Check spacing between interactive chips in chip rows (Friedman's 8px) and touch target against WCAG 2.5.8 — layer: DS CSS
- [ ] Rewrite the Chip README (currently says `label` is required, default pink, 4px radius; omits `variant`, `status`, `tone`, `fluid`) around the four jobs, citing both sources — layer: docs
- [ ] Storybook: one multi-case story per job, per the one-story-per-variant rule — layer: Storybook

## Phases

1. **Audit** — caller table and findings; no code. Ships the table in this doc.
2. **Phase 0 vspec** — resting cue, dismissible decision, MediaLabel control. Sign-off gate.
3. **Build** — types, CSS, MediaLabel, caller migrations, stories.
4. **Docs** — README and Storybook Guidelines, both sources cited.

| Scope item | Phase |
|---|---|
| Audit table of Chip callers | 1 |
| Resting-state cue | 2 (spec), 3 (build) |
| `ChipProps` discriminated union | 3 |
| `variant="status"` migration | 3 |
| Dismissible filter tags decision | 2 |
| MediaLabel control fix | 2 (spec), 3 (build) |
| Spacing and touch target check | 1 (measure), 3 (fix) |
| Chip README rewrite | 4 |
| Storybook stories | 3 |

**Gate:** Phase 2 → 3 waits for vspec sign-off (Phase 0 visual spec gate).

## Acceptance Criteria

- [ ] Every Chip caller appears in the audit table with a job and a verdict.
- [ ] `tsc` fails on `<Chip variant="badge" href="…" />` and `<Chip variant="badge" onClick={…} />`.
- [ ] A static and an interactive chip of the same variant differ visibly at rest, with hover disabled (vspec comparison row: Match, seen rendered).
- [ ] Interactive chips meet WCAG 2.5.8 (24px target, or spacing exception) in every size; `pnpm validate:contrast` passes.
- [ ] MediaLabel's toggle is announced as a button with `aria-expanded`.
- [ ] `grep -rn 'variant="status"'` over apps/web and the DS package returns 0.
- [ ] Chip README and Storybook Guidelines name the four jobs and link both sources.

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.

## Technical notes

- **Content Write Gate:** does not fire; no Sanity content.
- **Schema changes:** none.
- **Chromatic:** Tier 1 gate fires (CSS and stories). Free plan resets 2026-12-14; confirm the reset before any run (#353 story audit).
- **Upstream dependencies:** none blocking. Related, not blocking: ST-269 (List variant badge rows) touches badge usage in lists; read it at activation and keep the two consistent. Builds on SUG-88 (rule-dot variants), ST-150 (neutral chips), ST-181 (MediaLabel), ST-228 (`aria-expanded`), ST-251 (interaction-state contract).
- **Activation audits:** `grep -rn "<Chip" apps/web/src packages/design-system/src`; read `apps/web/src/components/TaxonomyChips.jsx` and `FilterBar.tsx` before the union type; read ST-251's interaction-state contract before specifying the resting cue so it does not conflict with hover and pressed.

## Model & Mode [REQUIRED]

`/model sonnet` — DS component, types and CSS with a clear spec after Phase 0; no architecture decision.

## Non-Goals

- Renaming `Chip` or splitting it into separate `Badge` / `Tag` components. Considered: Friedman and Atlassian separate by name, Carbon does not. Revisit only if the union type proves unworkable.
- Notification count badges on icons (the M3 sense Chung describes). No current use.
- Glossary terms; `/st-glossy` owns them.

## Related

- **GitHub:** [#361](https://github.com/bex-sugartown/sugartown/issues/361)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
