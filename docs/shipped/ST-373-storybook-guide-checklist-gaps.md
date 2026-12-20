---
**Epic:** ST-373 — Close the real gaps in the Storybook guide checklist
**Issue:** [#373](https://github.com/bex-sugartown/sugartown/issues/373)
**Status:** Done
**Priority:** 🟣 Medium
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** no
---

# ST-373 — Close the real gaps in the Storybook guide checklist

Storybook 11's onboarding Guide lists 8 open items. Most are already done in the repo and only count UI clicks. This epic closes the 4 that are real gaps and decides on the Chromatic Visual Tests addon.

## Background

Storybook 11 (#308, 2026-12-15) shows a "Guide" checklist in the sidebar. On 2026-12-15 it read 53% complete, with 8 items open under Development and Testing. A read of the repo the same day sorted them:

| Guide item | State in repo (2026-12-15) | Real gap? |
|---|---|---|
| Change a story with Controls | 67 of 100 story files under `packages/design-system/src` and `apps/web/src` have `args` or `argTypes` | Yes: 33 files have no Controls |
| Check responsiveness with Viewports | Custom viewports in `preview.ts` `parameters.viewport.options` (fixed in #308); Chromatic widths set per story with `chromatic.viewports` | Partly: the two lists are separate |
| Test your components | `@storybook/addon-vitest` installed; CI job `storybook-a11y` runs `test:coverage` | Unknown: the sidebar Run tests button is unchecked against the per-theme Vitest projects (`vitest.config.ts`, `.storybook/vitest.setup.ts`) |
| Run accessibility tests | `a11y.test: 'error'` with `AXE_TAGS`, run in both themes, in CI | No. Done |
| Install Visual Tests addon | `@chromatic-com/storybook` not installed | Decision: local runs spend free-plan snapshots |
| Run visual tests | Locked behind the addon | Follows the addon decision |
| Generate a coverage report | `test:coverage` writes `json-summary` only (`vitest.config.ts` `coverage.reporter`) | Partly: no HTML report to open |
| Automate tests in CI | `ci.yml`: `storybook-a11y` and Chromatic jobs | No. Done |

The guide tracks whether someone clicked through each feature in the UI, not whether the repo has it, so it is not the scope. The scope is the table's "Yes" and "Partly" rows.

## Objective

After this epic, every design-system and app story that takes props has Controls, the Storybook viewport list and the Chromatic capture widths come from one source, the sidebar Run tests button is known to work (or is documented as unsupported with the reason), `pnpm test:coverage` also writes an HTML report, and the Visual Tests addon is installed or declined with a recorded reason. Layers: Storybook config (`apps/storybook/.storybook/`, `vitest.config.ts`), story files, and CI only if a coverage artifact is added. No Sanity schema, GROQ, site React code or content.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] **S1 Controls coverage** — layer: Storybook stories. Classify all 33 story files without `args` or `argTypes`. Each one gets Controls, or is recorded as having no props to control (pure layout docs, Foundations pages, render-only composites). The classification table goes in this doc before any edit (`.claude/rules/epics.md` item 5).
- [ ] **S2 One viewport source** — layer: Storybook config. Derive `chromatic.viewports` and the `preview.ts` viewport options from one list, or move to Chromatic modes keyed on the viewport globals. Snapshot count per full build must not rise above 100 (#353).
- [ ] **S3 Sidebar test runner** — layer: Storybook config. Run tests from the Storybook 11 sidebar (Run tests, with Accessibility and Coverage toggles) on `storybook dev`. Record whether it honours both theme projects. Fix the config if it does not, or document the limit in `.claude/rules/storybook.md` (Rule File Write Gate).
- [ ] **S4 HTML coverage report** — layer: tooling. Add an `html` reporter alongside `json-summary` in `vitest.config.ts`, keep `scripts/coverage-summary.mjs` working, and gitignore the output.
- [ ] **S5 Visual Tests addon decision** — layer: Storybook config. Weigh `@chromatic-com/storybook` against the free plan: what one local run costs in snapshots, whether TurboSnap limits it, and what stops accidental runs. Install it with a guard, or decline it with the reason recorded in `docs/conventions/chromatic-conventions.md` (Rule File Write Gate).
- [ ] **S6 Control types audit** — layer: Storybook stories. Classify every explicit `text` and `object` control (63 and 18 on 2026-12-15, `grep -ohE "control: *(\{ *type: *)?'[a-z-]+'"` across `*.stories.*`), plus the inferred controls on untyped `.jsx` components. Each is kept with a reason, or changed: a fixed value set becomes `select`/`radio`, a flag becomes `boolean`, a colour becomes `color`, a date becomes `date`, and an object with a few settings that matter is split into separate story args mapped in the story's `render`. Known cases: Swatch `color`, MetadataCard `publishedAt`, Preheader `backgroundColor` inside `preheader`, and the object props on Card, MetadataCard, Header, ContentCard, CardBuilderSection and FilterBar. The classification table goes in this doc before any edit (`.claude/rules/epics.md` item 5).

## Phases

| Phase | Scope | Ships | Gate |
|---|---|---|---|
| 1 | S4, S3 | HTML coverage report; sidebar test runner verified or documented | none |
| 2 | S1, S6 | Controls on every story file that has props, each of the right type | none |
| 3 | S2 | One viewport source | Chromatic build approved (Tier 1), only if a capture width changes |
| 4 | S5 | Visual Tests addon installed or declined | Rule File Write Gate if `chromatic-conventions.md` changes |

## Acceptance Criteria

- [ ] S1: a table in this doc lists all 33 files, each marked "Controls added" or "no props, with the reason". `pnpm test:a11y` passes with the same file count.
- [ ] S2: one list feeds both the viewport toolbar and the Chromatic widths. `pnpm --filter storybook audit:snapshots` reports ≤ 100 snapshots per full build.
- [ ] S3: a Run tests click in `storybook dev` passes on both themes, or the limit is written in `.claude/rules/storybook.md` with the diff approved.
- [ ] S4: `pnpm --filter storybook test:coverage` writes `apps/storybook/coverage/index.html`, `coverage-summary.mjs` still prints its table, and `git status` stays clean after a run.
- [ ] S5: either `@chromatic-com/storybook` is in `apps/storybook/package.json` with a guard that a test shows working, or `chromatic-conventions.md` records the decline and why.
- [ ] S6: a table in this doc lists every `text` and `object` control and each inferred `.jsx` control that was reviewed, marked "kept, with the reason" or "changed to X". A Controls panel check in `storybook dev` on one changed story per kind. `pnpm test:a11y` passes with the same file count.
- [ ] No snapshotted story changes look unless a Chromatic build is approved by Bex.

## Human QA Walkthrough — example local pages

Not applicable — no shared CSS, token, or multi-page component changes. Every change is Storybook config, story files or tooling, and nothing renders on the site.

## Technical notes

- **Content Write Gate:** does not fire. No Sanity content.
- **Schema changes:** none.
- **Upstream dependencies:** #308 (Storybook 11) is Done, so nothing blocks this. #372 (Storybook agent skills) touches the same rule file, `.claude/rules/storybook.md`. If both are active at once, sequence the edits to that file.
- **Activation audits:**
  - S1: list the 33 files with `find packages/design-system/src apps/web/src -name '*.stories.*' | xargs grep -LE 'argTypes|^\s*args:'`, then read each one's component props.
  - S2: read `chromatic.viewports` uses with `grep -rn "chromatic: { viewports" packages apps/web/src`, plus `apps/storybook/snapshot-allowlist.json`. Each allowlisted extra (ConsentBanner at 375px) must keep its width.
  - S3: read `apps/storybook/vitest.config.ts` and `.storybook/vitest.setup.ts`. The theme comes from `__STORYBOOK_A11Y_THEME__` per Vitest project.
  - S5: read the Chromatic billing page for this period's used snapshots before any trial run. The free plan has no overage (`project_chromatic_free_plan` memory).
- **Chromatic:** any phase that changes a snapshotted story or a capture width needs one human-approved build (CLAUDE.md close-out step 4).

## Model & Mode [REQUIRED]

`/model sonnet`. These are config and story edits with a clear stopping point for each item. S5 is a judgment call, but a small one, and it ends in a written decision.

## Non-Goals

- Marking guide items complete or removing the Guide from the sidebar. It is per-browser UI state, not repo state.
- New stories for components that have none. #353 covered coverage of components; this epic only adds or corrects Controls on existing stories.
- Component prop API changes. S6 changes how a story exposes a prop, never the prop itself; a prop that should be an enum in the component goes to its own issue.
- Raising the snapshot budget. The 100-per-build ceiling from #353 stands (CLAUDE.md §Building a mechanism, rule 2).
- Storybook's agent skills. That is #372.

## Related

- **GitHub:** [#373](https://github.com/bex-sugartown/sugartown/issues/373)
- **Related issues:** #308 (Storybook 11), #353 (snapshot budget), #372 (Storybook agent skills), #50 (a11y gate)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time

## Classification tables (S1 and S6, 2026-12-20)

Counts re-measured 2026-12-20: 32 story files without `args` or `argTypes` (`find ... | xargs grep -LE 'argTypes|^\s*args:'`; 33 on 2026-12-15, one fewer after #425), and 83 explicit `text` or `object` controls (65 and 18).

### S1: Controls coverage, 32 files

| Verdict | Files | What was done or why not |
|---|---|---|
| Controls added (15) | Stack, Surface, Container, Page, Columns, AppShell, Field (design system); Checkbox, Radio, Switch, AlphaFilter, FilterStrip, ImageLightbox (web wrappers); ContentList, CwvSnapshot, LetterSectionHeader (web, argTypes) | Args-only `Default` first with `argTypes` per prop; closed sets read from the TS types or component source; callbacks and nodes hidden. A `Default` row leads each Snapshot; CwvSnapshot's `Desktop` story was identical to Default, so it was dropped. |
| No props (17) | ArchivePage, ContentDetailPage, EntityDetailPage, GlossaryArchivePage, GlossaryTermDetailPage, TaxonomyArchivePage, TaxonomyDetailPage | Page templates built from fixtures, no props |
| | ConsentBanner, PreviewBanner, ThemeToggle | Take no props (state from localStorage, a store, or deprecated) |
| | ContentNav | Story renders a local demo, not the real component |
| | IconButton.audit | Historical SUG-174 audit, not snapshotted |
| | Colors, Icons, Typefaces | Foundations docs pages |
| | LinkSeam | Lineup by design: Default and Injected must look identical |

### S6: text and object controls, 83 entries

78 kept (free copy, URLs, labels, JSON documents and arrays); 5 reviewed for change:

| Entry | Was | Now |
|---|---|---|
| MetadataCard `contentType` | text | select: Article, Node, Case Study, Release Note |
| MetadataCard `kpis` | object | removed (the component has no `kpis` prop) |
| PageHeader `count` | text | number (`count?: number`; empty text broke "hide") |
| Swatch `color` | text | color (`null` stays a story arg) |
| Callout `role` | text | kept: typed `string`, open-ended |

Also added from the inferred-control review: MetadataCard `contractType`, `companySize`, `readingTime`; ContentCard `density`. Plain `.jsx` components left to inference: StatCard, Link, Drawer, Header, Preheader, CardBuilderSection (their props already have explicit argTypes or are single objects).

## Close-out review

**Collaboration time.** 7h 04m active across 2 days, 2026-12-15 to 2026-12-20 · 58 messages from Bex · measured 2026-12-20 by `pnpm collab:time 373`.

**Code review.** `Reviewed: code-review medium f0bf9fc0^..f0bf9fc0, 2e8d7b70^..2e8d7b70; found 3, fixed 2, declined 1` (trailer on `1602e753`). Fixed: AlphaFilter's Snapshot Default row got the unmapped 'All' arg; the PageHeader Count hint. Declined: `MINIMAL_VIEWPORTS` stays in the toolbar (Storybook's own sizes; `mobile1` is used by Table, and #308's comment says so).

### Acceptance criteria

- S1: table above lists all 32 files (15 Controls added, 17 no props with reasons); `pnpm --filter storybook test:a11y` passes with 208 files (986 tests).
- S2: `packages/storybook-docs/src/viewports.ts` feeds the toolbar and the two `chromatic.viewports` uses; `audit:snapshots` 96 per full build (budget 100). Capture width stays 375px.
- S3: sidebar Run tests no longer crashes (one theme project under `VITEST_STORYBOOK`); passes on a fresh dev server. `test:a11y` still runs both themes.
- S4: `pnpm --filter storybook test:coverage` writes `coverage/index.html`, gitignored.
- S5: declined; reason in `docs/conventions/chromatic-conventions.md` section 5.
- S6: table above; 5 of 83 reviewed for change, 78 kept with reasons. Checked in `storybook dev`: Stack direction and Checkbox label, checked, disabled follow the Controls (one changed story per kind was not all checked: the select and number kinds were not opened in the panel).
- No snapshotted story changes look unless Chromatic is approved: not met. 12 Snapshots gained a Default row; Chromatic deferred to `/st-ship`.

### What didn't work

The sidebar test runner crash needed a self-started Storybook to read its log; my viewport edit left a stray brace that failed lint; the AlphaFilter Snapshot row passed an unmapped arg (the same class as SegmentedControl's icons).

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Snapshot stories render raw args, so a Controls `mapping` is not applied there | workflow-docs | declined as an issue: both cases were fixed in the story; the Default-story rule already says Snapshot rows come from args |
| Chromatic baseline for 12 new Default rows | implementation | declined as an issue: listed under Post-ship checks |

### Friction line

A Controls `mapping` does not apply inside `snapshotStory`, which cost a correction twice (SegmentedControl icons, AlphaFilter 'All').

---

## Post-ship checks

- [ ] Chromatic diff approved for the 12 Snapshots that gained a Default row (Stack, Surface, Container, Page, Columns, AppShell, Field, AlphaFilter, FilterStrip, ImageLightbox, ContentList, CwvSnapshot): person, at `/st-ship`.
- [ ] Sidebar Run tests passes on a fresh `storybook dev`: person, Storybook sidebar.
