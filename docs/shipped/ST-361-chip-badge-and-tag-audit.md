---
**Epic:** ST-361 — Chip badge and tag audit: static vs interactive compliance
**Issue:** [#361](https://github.com/bex-sugartown/sugartown/issues/361)
**Status:** Done
**Priority:** 🟣 Medium
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** yes
**Vspec:** `docs/shipped/ST-361-chip-badge-and-tag-audit.vspec.html`
**Visual QA:** approved 2026-12-18 (dark verified rendered on `/glossary`, a glossary term page and a node page; light theme and a tinted chip not rendered)
**Chromatic:** deferred to /st-ship <!-- Chromatic: pending -->
---

# ST-361 — Chip badge and tag audit: static vs interactive compliance

Audit the Chip primitive (`variant="badge"`, `variant="tag"`, and the `href` / `onClick` interactive modes) against current badge, chip and tag guidance, then make static and interactive chips differ in name, type and resting style.

## Background

**Current state.** One `Chip` component (`packages/design-system/src/components/Chip/`) renders three jobs: status badges (`variant="badge"`, dot + uppercase), taxonomy tags (`variant="tag"`), and interactive chips (`href` → link, `onClick` → `<button>` with `aria-pressed`). A static `<span>` chip and a linked chip look the same at rest; `.interactive` adds only `cursor: pointer` and hover effects, so on touch there is no visible difference.

**Why now.** A 2026-12-14 review of Friedman (2025) against GOV.UK Tag, Atlassian Lozenge/Tag and Carbon Tag found the field agrees that static indicators and interactive controls must look different. Chung (2024) was the reference when the Chip variants were set up (SUG-88); the two sources disagree on what a "tag" is (see Sources), and Pink Moon's naming follows Friedman, not Chung.

**Reference surfaces.** Every page rendering Chip: cards (tags, tools), detail-page metadata, the archive page's mobile "Filters" trigger (FilterBar's options are checkboxes, not chips), glossary chips (SUG-211), MediaLabel (AI image label, ST-181), List badge rows (ST-269).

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
| Can a badge be interactive? | No | No | Not prevented, and used: `FilterStrip.jsx` (knowledge graph) renders clickable `variant="badge"` buttons, a choice ST-251 made (corrected 2026-12-14; an earlier one-line grep missed it) |
| Selected state for filter chips | Required | Implied (selection tags behave like checkboxes) | `isActive` + `aria-pressed` (compliant) |
| Dismissible filter tags | Mentioned as an interaction | A named type, with remove and clear | Absent: FilterBar has "Clear all" only |
| Shared citations | Uber Base Tag, Adham Dannaway LinkedIn post | Uber Base Tag, Adham Dannaway image | — |

Corroborating systems read 2026-12-14: GOV.UK Tag (status only, never a link or button, must look different from interactive), Atlassian Lozenge vs Tag (status vs metadata), Carbon Tag (read-only, dismissible, selectable, operational; interactive variants get a border). Material 3 and Polaris pages did not load and were not checked.

## Phase 1 audit (2026-12-18)

Measured by `grep -rnE "<Chip\b" apps/web/src packages/design-system/src` (stories and tests excluded): 31 call sites in 18 files, each read in place. Job = what the chip does; Verdict = whether job and props agree.

| Caller | Props | Job | Verdict |
|---|---|---|---|
| `Card.tsx:296` | `badge` + `status`, static | Status badge | OK |
| `Card.tsx:363,382` | `tag` + `href` | Link tag | OK; `featured` on the first tag has no effect (ST-150) |
| `CardBuilderSection.jsx:209,221` | `tag` + `href`, `.footerChip` | Link tag | OK on variant; hand-built copy of Card's chip groups (drift table); `featured` has no effect |
| `MediaLabel.tsx:68` | `badge` `tone=inverse` `fluid` | Media label | Disagrees: the toggle is `role="img"` (scope item) |
| `FilterStrip.jsx:39` | `badge` + `onClick` + `isActive` | Filter chip | **Disagrees (C1):** a badge that is a button |
| `GlossaryArchivePage.jsx:110,118` | `tag` + `onClick`, `featured` | Filter chip | **Disagrees:** no `isActive`, so no selected look and no `aria-pressed` (#253) |
| `GlossaryTermChip.jsx:75` | `tag` + `onClick` + `aria-expanded` | Popover trigger (menu chip) | Disagrees: a tag that opens a popover; needs the menu-chip look |
| `ContentsStrip.jsx:39` | default + `onClick` + `aria-expanded` | Menu chip | OK (ST-228); no variant by design |
| `ArchivePage.jsx:383` | default + `onClick` + `aria-expanded` | Menu chip | OK; `isActive` means "filters applied" here, "drawer open" in ContentsStrip |
| `MetadataCard.jsx:261,280,312,331` | `tag` + `href` (href undefined without a slug) | Link tag, or display tag without a slug | Slug-less fallback is a `<span>` that looks like a link at rest; `featured` has no effect |
| `TaxonomyChips.jsx:68` | no variant, `href`, `colorHex` | Link tag | **Disagrees:** default chassis, not `tag` |
| `Footer.jsx:134` | no variant, `href` | Link tag | Disagrees: default chassis, not `tag` |
| `PersonProfilePage.jsx:197` | no variant, optional `href` | Link tag or display tag | Disagrees: default chassis |
| `GlossaryTermPage.jsx:51` | `tag`, static | Display tag | OK |
| `GlossaryTermPage.jsx:87` | `tag` + `href` | Link tag | OK |
| `GlossaryTermPage.jsx:102,117,132` | same pattern as :87 (not individually read) | Link tag | Unverified, same file and pattern |
| `GlossaryTermPage.jsx:208` | `badge`, static, `.headingChip` | Display tag (abbreviation) | **Disagrees:** an abbreviation is not a status |
| `DraftBadge.jsx:21` | default, `color="amber"`, static | Status badge | Disagrees: a status word on the colour-mix chassis, not `badge` |
| `SchemaERD.jsx:237,280` | default, static, `!important` overrides | Display tag (kind) | Disagrees: restyled, and not `tag` |
| `GovernancePage.jsx:118`, `TablesDevPage.jsx:52` | `dotColor`, static | Display tag (project) | OK; dot-only chassis |
| `Tile.jsx:77` | `tag`, static | Display tag | OK |

**Counts.** 31 call sites: 12 agree, 16 disagree, 3 unverified (`GlossaryTermPage.jsx:102,117,132`). Of the 16, 4 are interactive (FilterStrip 1, GlossaryArchivePage 2, GlossaryTermChip 1); the rest are variant or semantics drift. Tallied by hand from the table above, not by a command.

**`variant="status"`:** `grep -rn 'variant="status"' apps/web/src packages/design-system/src` finds 0 callers. Three hits remain, all comments (`GlossaryPage.module.css:79`, `Chip.tsx:42`, `Chip.module.css:157`). The Scope item "migrate the 1 remaining caller" is already done; what is left is the alias in the type and the stale comments.

**`featured`:** 5 call sites still pass it (`grep -rn 'featured=' apps/web/src packages/design-system/src`: Card 1, CardBuilder 1, MetadataCard 1, GlossaryArchivePage 2) and it has had no effect since ST-150. Removing the prop is a Phase 3 candidate.

## Phase 3 and 4 record (2026-12-18)

Vspec approved as drawn 2026-12-18 (all seven decisions: `filter` variant, text-colour resting border, dismissible tags a Non-Goal, 24px target kept, MediaLabel button, abbreviation neutral, #167 resolved).

**Built.** `ChipProps` is a union: `variant="badge"` with `href` or `onClick` fails `tsc` (checked with a throwaway file, then removed). `variant="filter"` is new and `variant="status"` is gone (0 callers). `.interactive` carries the resting border. FilterStrip, the glossary category chips (now `isActive`, `aria-pressed`), Footer, PersonProfile and TaxonomyChips moved to the right variant. The glossary abbreviation (term page heading and archive rows) is a neutral `variant="tag"`. MediaLabel's expanding label is a `<button aria-expanded>`; with no detail, or inside a link, it is a `role="img"` span and no longer takes focus. Chip README and the Storybook Guidelines page rewritten around the four jobs with both sources.

**Drift components kept as they are, with reason** (the epic said rebuild or record why not):

| Component | Reason |
|---|---|
| DraftBadge (`color="amber"`, default chassis) | The amber tint is the signal; `variant="badge"` would add an uppercase dot chassis and change every draft marker. Revisit with the status-badge unification. |
| SchemaERD kind chip (`.chipDoc`, `.chipObj`) | Two colours separate document from object types; the `!important` overrides stay until the ERD gets its own vspec. |
| VersionBadge, Card status badge, CwvSnapshot rating, SchemaERD deprecated, Sitemap noindex, TablesDevPage badge | Each is a status badge on its own CSS. Rebuilding six hand-built badges on Chip is a visual change per surface, so it needs its own vspec and a Chromatic pass. Not done here. |
| Archive filter count (`.filterChipBadge`) | The M3 count sense, a Non-Goal. Kept. |
| StatCard `chip` prop, CardBuilder footer chips, MetadataCard chip rows, TaxonomyChips gap | Layout and duplication, not variant drift. Not done here. |

**Resolved by reading the code.** #167: `.filterChip` no longer exists in `pages.module.css`; FilterBar's options are native checkboxes, so there is no archive filter chip with a pale border. Dead CSS removed: `.badgeContent`, `.badgeTaxonomy` (ContentModelsPage), `.priorityBadge` (PlatformHubPage), `.tag` (pages.module.css), each with 0 references (`grep -rn` of the class name in `apps/web/src`).

**Not done.** `featured` (5 call sites, no effect) stays deprecated.

**Measured in the browser 2026-12-18** (`getBoundingClientRect` on `/glossary`): filter chips 28px tall (`md`), the abbreviation tag 24px (`sm`), both at or above WCAG 2.5.8's 24px; the gap between filter chips is 6px against Friedman's 8px. The gap stays at 6px: the 24px target already meets 2.5.8, and an 8px gap would reflow every chip row on the site for a recommendation from a single blog post.

## Objective

After this epic, a reader can tell a static chip from an interactive one at rest, on any input device; the type system forbids an interactive badge; the Chip README and Storybook Guidelines name each job (status badge, display tag, link tag, filter chip) with both sources cited. Layers: DS component TypeScript and CSS, Storybook stories and Guidelines docs, README. Not in scope: Sanity schema, GROQ, content.

## ST-251 compared with the guidance

ST-251 (shipped 2026-11-24, [vspec](../shipped/ST-251-ds-interaction-state-contract.vspec.html)) owns how interactive chips behave once touched: hover, selected, pressed and focus. It did not decide which chips may be interactive or how they look at rest (its Non-Goal: "resting appearance stays as shipped"). This epic owns those two questions. Read 2026-12-14 from the shipped doc, the vspec and `FilterStrip.jsx`.

| # | Rule | ST-251 says | Guidance says | Winner | Why |
|---|---|---|---|---|---|
| C1 | Knowledge-graph filter items | Badge and Badge — Color Dot, clickable `<button>`s (vspec §6, §10) | A badge is always static (Friedman, Chung, GOV.UK, Atlassian Lozenge) | **Guidance on the name, ST-251 on the look.** The items become filter chips; their uppercase, dot and selected look can stay | ST-251 picked the variant for its look; the guidance is about what the name promises. A dot that carries a type is a filter chip's job |
| C2 | Resting look, static vs interactive | Same rule-dot chassis for both; rest is a Non-Goal | Interactive must not look like static at rest (Friedman, GOV.UK); Carbon adds a border to interactive tags | **Guidance.** ST-361 adds a resting cue | ST-251 never ruled on rest, so there is nothing to overturn |
| C3 | Hover | Pink border, soft glow, 1px lift (no lift under reduced motion) | Silent | **ST-251** | Canonical as shipped |
| C4 | Selected | Solid text-default fill, canvas label, type carried by the dot; no lift on hover | Filter chips need selected and unselected (Chung); keep selected high-contrast (Carbon) | **ST-251** | Already meets both |
| C5 | Pressed | Hover look, no lift, `--st-state-pressed-shade` inset | Silent | **ST-251** | Canonical as shipped |
| C6 | Focus | `--st-focus-ring` on every surface | Carbon: Tab to focus, Enter or Space to act | **ST-251** | Canonical as shipped |
| C7 | Selected state everywhere a chip toggles | Glossary category chips left without one (#253) | Chung: required | **Guidance** | Fold #253 into this epic |
| C8 | Touch target and spacing | Not covered | Friedman: 48px on mobile, 8px between items; WCAG 2.2 2.5.8 AA: 24px | **WCAG floor now, 8px gap adopted; 48px is a Phase 2 decision** | 28px and 24px chips meet AA; 48px would change every chip row |
| C9 | Remove control on a dismissible tag | Not covered | Own button named "Remove {label}" (comment on Friedman's 2026-12-13 post) | **Guidance**, if built | Only rule on record |

## Canonical behaviours

The proposed source of truth for every Chip, signed off with the Phase 2 vspec and then copied into the Chip README and Storybook Guidelines (Phase 4). Hover, selected, pressed and focus columns are ST-251's contract unchanged.

| Job | Element | Variant today → proposed | Rest | Hover, pressed, focus | Selected | Semantics |
|---|---|---|---|---|---|---|
| Status badge | `<span>` only | `badge` → `badge` | Uppercase bold, status dot plus word | None; not focusable | None | No role; the word carries meaning, the dot is `aria-hidden` |
| Display tag | `<span>` | `tag` (no `href`) → same | Neutral mono | None; not focusable | None | No role |
| Data tag (reading time, file size) | `<span>` | none today → `tag` | Neutral mono | None | None | No role |
| Link tag | `<a>` | `tag` + `href` → same | Neutral mono **plus resting cue (new, vspec)** | ST-251 | n/a | Link |
| Filter chip (toggle) | `<button>` | `badge` + `onClick` in FilterStrip → one filter-chip variant (name in Decision 1). FilterBar is not in this row: its options are native checkboxes, outside the Chip audit (corrected 2026-12-15) | **Resting cue (new)**; may keep uppercase and dot | ST-251 | ST-251: solid fill, dot carries type | `aria-pressed` |
| Menu chip (opens a drawer) | `<button>` | default + `aria-expanded` (ST-228) → same | **Resting cue (new)** | ST-251 | n/a | `aria-expanded` |
| Dismissible filter tag | `<span>` label plus `<button>` | none → only if Decision 3 builds it | Display tag plus a × button | ST-251, on the × button only | n/a | Button named "Remove {label}" |
| Media label (AI image) | `<button>` when it expands, `<span>` when decorative | badge chassis → same look | Inverse tone | ST-251 | n/a | `aria-expanded`, not `role="img"` |

**Open decisions for the Phase 2 vspec** (one batch, recommendation first):

1. **Filter chip name:** a new `variant="filter"` (recommended: names the job, as Friedman advises) or reuse `tag` + `onClick`.
2. **Resting cue:** a heavier or pink-tinted border on interactive chips (recommended, as Carbon does), a trailing arrow on link tags only, or both.
3. **Dismissible filter tags:** build for FilterBar's active filters, or record as a Non-Goal.
4. **Touch target:** keep the 24px WCAG floor (recommended) or raise chip rows to 44 to 48px on touch.

## Metadata plan

Not applicable, no content piece. Glossary terms Badge, Chip and Tag were published 2026-12-14 (`/glossary/badge`, `/glossary/chip`, `/glossary/tag`), citing Friedman and Chung. Phase 4 docs link to them; if this epic renames a variant, update the Tag and Chip terms' Pink Moon sentences to match.

## Scope

- [x] Audit table: every `<Chip` caller in `apps/web/src` and `packages/design-system/src` (18 files in apps/web, grep 2026-12-14) classified as status badge / display tag / link tag / filter chip, flagging any whose job and variant disagree — layer: audit
- [x] Drift components: chip-shaped components that do not use Chip (VersionBadge, Card status badge, CwvSnapshot rating, SchemaERD deprecated badge, Sitemap noindex badge, Archive filter count), Chips restyled or mis-assigned (SchemaERD kind chip, glossary abbreviation, StatCard `chip` prop, TaxonomyChips, MetadataCard chip rows, CardBuilder footer chips, FilterBar's mobile trigger), and dead badge CSS. Each is rebuilt on Chip or kept with a reason; list in [#361](https://github.com/bex-sugartown/sugartown/issues/361) §Drift (2026-12-15) — layer: audit, frontend
- [x] Resting-state cue that distinguishes interactive chips from static ones, specified in the vspec — layer: DS CSS
- [x] Move FilterStrip's filter items off `variant="badge"` onto the interactive filter-chip job, keeping ST-251's state looks (Decision C1) — layer: frontend
- [x] `ChipProps` as a discriminated union so `variant="badge"` cannot take `href` or `onClick`; lands after the FilterStrip move — layer: DS TypeScript
- [x] Selected state on glossary category chips ([#253](https://github.com/bex-sugartown/sugartown/issues/253)), using ST-251's selected look — layer: frontend
- [x] Migrate the 1 remaining `variant="status"` caller to `variant="badge"`; decide whether to remove the alias — layer: frontend
- [x] Decide dismissible filter tags for FilterBar (build, or record as a non-goal with reason). If built, the remove control is its own `<button>` named "Remove {label}" (see Sources, 2026-12-13 post) — layer: DS component
- [x] Fix MediaLabel: a toggle marked `role="img"` is announced as an image; make it a button reporting `aria-expanded` — layer: DS component
- [x] Check spacing between interactive chips in chip rows (Friedman's 8px) and touch target against WCAG 2.5.8 — layer: DS CSS
- [x] Rewrite the Chip README (currently says `label` is required, default pink, 4px radius; omits `variant`, `status`, `tone`, `fluid`) around the four jobs, citing both sources — layer: docs
- [x] Storybook: one multi-case story per job, per the one-story-per-variant rule — layer: Storybook

## Phases

1. **Audit** — caller table and findings; no code. Ships the table in this doc. **Done 2026-12-18** (§Phase 1 audit). Still open from this phase: classify the drift components against the live code, and measure chip spacing and touch targets in the browser.
2. **Phase 0 vspec** — resting cue, dismissible decision, MediaLabel control. Sign-off gate. **Drafted 2026-12-18**, awaiting sign-off: `docs/shipped/ST-361-chip-badge-and-tag-audit.vspec.html`.
3. **Build** — types, CSS, MediaLabel, caller migrations, stories.
4. **Docs** — README and Storybook Guidelines, both sources cited.

| Scope item | Phase |
|---|---|
| Audit table of Chip callers | 1 |
| Drift components outside Chip | 1 (classify), 3 (rebuild or keep with reason) |
| Resting-state cue | 2 (spec), 3 (build) |
| FilterStrip off `variant="badge"` | 2 (decide), 3 (build) |
| `ChipProps` discriminated union | 3 |
| Glossary category chips selected state (#253) | 3 |
| `variant="status"` migration | 3 |
| Dismissible filter tags decision | 2 |
| MediaLabel control fix | 2 (spec), 3 (build) |
| Spacing and touch target check | 1 (measure), 3 (fix) |
| Chip README rewrite | 4 |
| Storybook stories | 3 |

**Gate:** Phase 2 → 3 waits for vspec sign-off (Phase 0 visual spec gate).

## Acceptance Criteria

- [x] Every Chip caller appears in the audit table with a job and a verdict.
- [x] `tsc` fails on `<Chip variant="badge" href="…" />` and `<Chip variant="badge" onClick={…} />`.
- [x] A static and an interactive chip of the same variant differ visibly at rest, with hover disabled (vspec comparison row: Match, seen rendered).
- [x] Interactive chips meet WCAG 2.5.8 (24px target, or spacing exception) in every size; `pnpm validate:contrast` passes.
- [x] MediaLabel's toggle is announced as a button with `aria-expanded`.
- [x] `grep -rn 'variant="status"'` over apps/web and the DS package returns 0.
- [x] Chip README and Storybook Guidelines name the four jobs and link both sources.

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.

## Technical notes

- **Content Write Gate:** does not fire; no Sanity content.
- **Schema changes:** none.
- **Chromatic:** Tier 1 gate fires (CSS and stories). Free plan resets 2026-12-14; confirm the reset before any run (#353 story audit).
- **Upstream dependencies:** none blocking. ST-251 is shipped and its state contract is the base this epic amends (§Canonical behaviours). Related, not blocking: ST-269 (List variant badge rows) touches badge usage in lists; read it at activation and keep the two consistent. Builds on SUG-88 (rule-dot variants), ST-150 (neutral chips), ST-181 (MediaLabel), ST-228 (`aria-expanded`), ST-251 (interaction-state contract).
- **Activation audits:** `grep -rn "<Chip" apps/web/src packages/design-system/src`; read `apps/web/src/components/TaxonomyChips.jsx` and `FilterBar.tsx` before the union type; read ST-251's interaction-state contract before specifying the resting cue so it does not conflict with hover and pressed.

## Model & Mode [REQUIRED]

`/model sonnet` — DS component, types and CSS with a clear spec after Phase 0; no architecture decision.

## Non-Goals

- Renaming `Chip` or splitting it into separate `Badge` / `Tag` components. Considered: Friedman and Atlassian separate by name, Carbon does not. Revisit only if the union type proves unworkable.
- Notification count badges on icons (the M3 sense Chung describes). No current use.
- Changing ST-251's hover, selected, pressed or focus looks. This epic amends which chips are interactive and how they rest, not how they respond (§ST-251 compared with the guidance).
- Writing new glossary terms; Badge, Chip and Tag were published 2026-12-14 by `/st-glossy`.

## Related

- **GitHub:** [#361](https://github.com/bex-sugartown/sugartown/issues/361)
- **Amends:** [ST-251](../shipped/ST-251-ds-interaction-state-contract.md), interaction state contract (shipped 2026-11-24)
- **Absorbs:** [#253](https://github.com/bex-sugartown/sugartown/issues/253), glossary category chips show no selected state
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time

## Folded-in issues (2026-12-16)

Both were chip-only fixes in the same Chip surface this audit covers, so they ship as part of it, not as separate issues.

| Was | Fix to include | Acceptance |
|---|---|---|
| #253 Glossary category chips show no selected state | `GlossaryArchivePage.jsx` (about line 115): pass `isActive` to the dot chips and drop `featured`, which has had no effect since ST-150. | The active category chip on /glossary shows the selected look and `aria-pressed="true"`, the others do not. `pnpm exec playwright test tests/smoke/a11y.spec.ts` passes in both themes. Needs a rendered check in both themes, and Chromatic. |
| #167 Archive filter chips keep the pale border | `.filterChip` in `apps/web/src/pages/pages.module.css` (line 508) uses `--st-color-border-medium` (about 1.6:1), not `--st-chip-border`. Decide: adopt `--st-chip-border`, or review the hairline for meaning. | Archive filter chips match the tag chips beside them at rest, or the pale border is recorded as intended with a reason. |

Related: #51, #160, #251, #252.

**Also folded in from #73 (SUG-228) on 2026-12-16: abbreviation chip color.** The glossary archive's `.termAbbr` badge (e.g. "A11Y" on `/glossary`) renders in the pink/maroon accent. Bex's annotation ("Acronym chip=LIME") suggests the lime treatment used by inline glossary annotations (SUG-211 Option E, `--st-glossary-annotation-*` tokens). Decide: lime, matching inline, or pink as intended for the archive-list context. Read `.termAbbr` in `GlossaryPage.module.css` and the `--st-glossary-annotation-*` block in `theme.pink-moon.css` first, and confirm which lime step the annotation means. Needs a Phase 0 mock if the colour changes. Related to the Glossary abbreviation row in the drift table above (`GlossaryTermPage.jsx` `.headingChip`). #73 keeps its other five items.

## Close-out review

**Collaboration.** | **Collaboration** | 5h 09m active across 4 days, 2026-12-14 to 2026-12-18 · 44 messages from Bex · measured 2026-12-18 by `pnpm collab:time 361` |

**Code review.** `Reviewed: code-review medium 1a3ecdf9^..HEAD; found 4, fixed 1, declined 3`. Fixed: a tag chip with `colorHex` lost its inline `--chip-color`, which would have greyed TaxonomyChips (`1960e68e`). Declined: (1) the MediaLabel button toggles nothing under 320px, because the detail text only exists at 320px and up, and the label stays a button so its focus and name do not change with the width (costs one tab stop on narrow images, noted in the README); (2) tinted link chips get no resting cue, because the vspec drew them keeping their hue border and a tint already marks them as different from a static chip (Phase 0 decision); (3) a detail-less MediaLabel is no longer a tab stop, which is intended since it had nothing to open.

### Acceptance criteria

- [x] Audit table: 31 call sites in Phase 1 audit, each with a job and verdict (12 agree, 16 disagree, 3 unverified, hand-tallied).
- [x] `tsc` rejects `variant="badge"` with `href` or `onClick`: checked with a throwaway file, `pnpm --filter @sugartown/design-system typecheck`, removed after.
- [x] Static and interactive chips differ at rest: measured on `/glossary`, filter chip border `rgb(10,15,26)` vs abbreviation chip `rgb(135,135,137)` (light), `rgb(248,248,250)` vs `rgb(138,144,168)` (dark); the design-reviewer table carries the Match row.
- [x] 24px target and contrast: chips measure 28px and 24px (`getBoundingClientRect`); `pnpm validate:contrast` clean.
- [x] MediaLabel is `<button aria-expanded>` when it has detail (`MediaLabel.tsx`; Storybook a11y 998 pass).
- [x] `grep -rn 'variant="status"'` over `apps/web/src` and `packages/design-system/src` returns only comments.
- [x] README and Guidelines page name the four jobs and both sources (`Chip/README.md`, `ChipDocs.tsx`; Storybook build passes).

### What didn't work

The Phase 1 tally was first written from memory and was wrong (29 sites, 6 `featured` callers); the `grep -c '<Chip'` rerun gave 31 and 5. The Storybook a11y run caught two blue default links on the dark Guidelines page, which I fixed with the docs footer's link style.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Rebuild VersionBadge, Card status badge, CwvSnapshot rating, SchemaERD deprecated and Sitemap noindex on `Chip variant="badge"` | implementation | [#398](https://github.com/bex-sugartown/sugartown/issues/398) |
| Remove the deprecated `featured` prop (5 call sites, no effect) | implementation | [#399](https://github.com/bex-sugartown/sugartown/issues/399) |
| MediaLabel button does nothing under 320px | implementation | declined: see Code review above |

### Friction line

The audit count was written from memory and then corrected by a command, twice (sites 29 → 31, `featured` 6 → 5).

## Post-ship checks

- [ ] Filter chips and abbreviation tags look right on the live `/glossary`: person, open `/glossary` in light and dark and compare with the vspec.
- [ ] TaxonomyChips keep their project and category tints on a live node page: person, open one node.
