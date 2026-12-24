---
**Epic:** ST-482 — Storybook and DS cleanup: every entry is a base component or a real composite
**Issue:** [#482](https://github.com/bex-sugartown/sugartown/issues/482)
**Status:** Todo
**Priority:** 🟢 Next
**Merge strategy:** (b) Single close-out — one long-lived branch, one CHANGELOG line at the end
**Visual:** yes, for the SectionLabel variant only
**Vspec:** `docs/drafts/ST-482/ST-482-storybook-ds-cleanup.vspec.html`
**Aligned:** 2026-12-24
---

# ST-482 — Storybook and DS cleanup: every entry is a base component or a real composite

Remove six Storybook entries that are not base components, and write the rule that stops new ones.

## Background

Storybook lists six entries that are one base component used in one place, a migration note, or nothing visible at all. They make the sidebar read as if the design system has more components than it does. `.claude/rules/storybook.md` §The variant test already removes wrappers with no logic (#414), but it lets a wrapper with logic keep a story, which is how ThemeToggle and ContentsStrip stay. Bex listed the six on 2026-12-24.

What each entry is, read from source on 2026-12-24:

| # | Entry | What it is | Call sites outside stories |
|---|---|---|---|
| 1 | `Patterns/ContentsStrip` (listed as "ContentStrip") | `Chip variant="tag"` with an icon, plus a fixed bar that follows the header's bottom edge and hides at the breakpoint | 2: `PageSidebar.jsx`, `PlatformSidebar.jsx` |
| 2 | `Patterns/SeoHead` | Writes title, description, canonical, share tags and JSON-LD into the page head. Renders nothing | 25 files in `apps/web/src/pages` (`git grep -l "<SeoHead"`) |
| 3 | `Patterns/ThemeToggle` | `IconButton shape="circle"`, plus code that switches, saves and syncs the theme | 2, both in `Header.jsx` |
| 4 | `Components/MediaLabel` | `Chip variant="badge" tone="inverse" size="fluid"`, plus placement on the image, width tiers, and an expanding detail | 5 in 4 files (`pnpm ds:usage MediaLabel`) |
| 5 | `Patterns/IconButtonAudit` | A SUG-174 migration note with three IconButtons. No component behind it | 0 |
| 6 | `Patterns/LetterSectionHeader` | A `<span>` in pink serif and a line. Not a heading in the HTML | 1: `GlossaryArchivePage.jsx` |

## Objective

The Components and Patterns sections hold only base components and composites of two or more, the rule says so, and the six entries above are gone. Their looks are shown in the base component's stories. The A to Z letters on `/glossary` become real headings, drawn by a new `SectionLabel` variant. Layers touched: Storybook stories, one DS primitive (`SectionLabel`), one page render (`GlossaryArchivePage`), rule files. Not touched: Sanity schema, GROQ, content.

## Naming rule: how others do it

Bex is leaning towards option A below and asked for this comparison on 2026-12-24. The final choice is made at the Phase 0 sign-off.

**Finding: of the seven sources read, none defines "a primitive plus logic" as its own tier.** They separate components from patterns, and most put the line at purpose rather than at a count of parts. "Two or more components" is closest to Atomic Design. The middle tier is a gap Sugartown fills with its own rule.

| Source (read 2026-12-24) | Primitive or base | Primitive + logic | Pattern |
|---|---|---|---|
| [Atomic Design](https://atomicdesign.bradfrost.com/chapter-2/) | Atoms: basic elements that cannot be broken down further | Not addressed | By composition: molecules are simple groups, organisms are larger groups. Stage names may be changed |
| [Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/introduction) | Low-level, unstyled, with accessibility and keyboard behaviour built in | Closest match: the consumer wraps a part and adds props or listeners | Not addressed as composition |
| [Atlassian](https://atlassian.design/components/) | A named Primitives group: Box, Inline, Stack, Grid, Text | Not addressed for primitives | Not defined on the page read |
| [Carbon](https://carbondesignsystem.com/patterns/overview/) | Ready-to-use components, no base tier | Not addressed | By purpose: best-practice combinations of components and flows, usually with no code |
| [GOV.UK components](https://design-system.service.gov.uk/components/) and [patterns](https://design-system.service.gov.uk/patterns/) | Reusable parts, no base tier | Not addressed | By purpose: a solution to a user task or page type |
| [Primer](https://primer.style/product/ui-patterns/) | "Primitives" means tokens | Not addressed on the page read | By purpose: guidance for common workflows |
| [Storybook](https://storybook.js.org/docs/writing-stories/naming-components-and-hierarchy) | Not addressed: it only explains how titles build the sidebar | Not addressed | Not addressed |

Not read: Atlassian's primitives page (returned empty), Nathan Curtis on patterns and components (blocked automated reading), and the end of Primer's page (cut off). None of the loaded pages says where a wrapper is documented.

| Option | Pros | Cons |
|---|---|---|
| **A. Base components and composites of two or more (recommended)** | Sidebar matches what a designer can pick. Quick to judge: count the primitives rendered. Removes all six | Logic wrappers lose their own story, so their behaviour needs a test. Stricter than any source read |
| B. Only design-system package components | Simplest to check: the folder decides | Hides real composites such as ContentCard, Drawer and Pagination, because they live in the web app |
| C. Name check only | Can be automated in the title validator | Does not stop a wrapper with an approved name |

Working definitions for option A:

| Tier | Test | Storybook entry | Where its logic is checked |
|---|---|---|---|
| Base component | Has its own look and API in the design system | Yes, under Components | Its own stories |
| Base component + logic | Renders one base component, plus behaviour, data or placement | None. A new look is a case in the base component's stories | A smoke or unit test, or the stories of the composite that uses it |
| Pattern | Renders two or more base components with its own layout | Yes, under Patterns | Its own stories |
| No visual output | Renders nothing | None | A smoke or unit test |

## Metadata plan

Not applicable, no content piece.

## Scope

Every item names its phase.

- [ ] **S1 (Phase 0), design:** vspec for the `SectionLabel` variant: name, size, colour and line, light and dark, 375px and desktop, `#` and `W`. The target API is written with `docs/conventions/ds-change-brief.md`.
- [ ] **S2 (Phase 0), rules:** draft the diff to `.claude/rules/storybook.md` §Sidebar categories and §The variant test (the row that lets a wrapper with logic keep a story), and to `.claude/rules/react.md` where it points there. Shown for approval, not applied.
- [ ] **S3 (Phase 0), audit:** classify every other `Components/` and `Patterns/` entry against the tier table, one row each. Entries outside the six that fail are filed as issues, not fixed here.
- [ ] **S4 (Phase 1), Storybook:** delete `IconButton.audit.stories.tsx`. Its list of icon buttons kept as custom code (KnowledgeGraph zoom, lightbox, carousel, graph close) is re-checked against the code first: `KnowledgeGraph.jsx` already uses IconButton, so the note is out of date. Any still custom is filed as an issue or declined with a reason.
- [ ] **S5 (Phase 1), Storybook:** delete `ThemeToggle.stories.tsx`. Confirm IconButton's stories and Snapshot show the circle shape with Sun and Moon, and correct the header comment in `IconButton.stories.tsx` that points at `Patterns/ThemeToggle`. Component stays.
- [ ] **S6 (Phase 1), Storybook and tests:** delete `SeoHead.stories.jsx`. Its check that the title and description are written moves to a test first. Component stays.
- [ ] **S7 (Phase 1), Storybook:** delete `ContentsStrip.stories.jsx`. Chip's Tag story already has the closed and open "Open Contents" case. Add a 375px case to PageSidebar's stories so the fixed bar is still seen by Chromatic. Component stays.
- [ ] **S8 (Phase 1), Storybook:** delete `MediaLabel.stories.tsx`. Move its width, tool state and media treatment cases to one Media story section, and its card cases to Card's stories, with Snapshot rows for each. `MediaLabel.tsx` and its CSS stay where they are and keep their export.
- [ ] **S9 (Phase 2), DS and frontend:** add the variant to `SectionLabel`, use it in `GlossaryArchivePage.jsx` and its story, and delete `LetterSectionHeader.jsx`, its CSS and its stories.
- [ ] **S10 (Phase 3), rules and records:** apply the approved rule diff, run the followability walkthrough, and update `docs/conventions/component-registry.md`, `scripts/story-structure-allowlist.json` and `apps/storybook/snapshot-allowlist.json`.

## Phases

| Phase | Ships | Scope | Gate | Done |
|---|---|---|---|---|
| 0 | Vspec, target API, rule choice and diff, entry classification | S1, S2, S3 | Bex signs off the vspec, the rule and the diff in one batch | [ ] |
| 1 | Five entries removed, cases moved | S4 to S8 | none | [ ] |
| 2 | SectionLabel variant live on `/glossary`, LetterSectionHeader deleted | S9 | none | [ ] |
| 3 | Rule applied, registry and allowlists match | S10 | none, the diff was approved at Phase 0 | [ ] |

## Acceptance Criteria

- [ ] `git ls-files '*.stories.*' | grep -E 'ContentsStrip|SeoHead|ThemeToggle|MediaLabel|IconButton\.audit|LetterSectionHeader'` returns nothing.
- [ ] `git grep -n LetterSectionHeader -- apps packages docs/conventions` returns nothing.
- [ ] The A to Z letters on `/glossary` are real headings at the level the vspec names, with no skipped level on the page, and `pnpm --filter storybook test:a11y` passes.
- [ ] `/glossary` matches the approved vspec in light and dark, at 375px and desktop.
- [ ] ThemeToggle, SeoHead, ContentsStrip and MediaLabel source files have no behaviour change (`git diff` shows comments at most).
- [ ] A test fails when SeoHead stops writing the title or the description. `tests/smoke/contents-strip.spec.ts` still passes.
- [ ] Every case in the deleted stories is either in a named base component or composite story, or listed as dropped with a reason.
- [ ] `pnpm validate:ai-provenance`, `pnpm validate:story-titles`, `pnpm validate:story-structure`, `pnpm validate:snapshots`, `pnpm validate:registry-stories` and `pnpm validate:contracts` pass. No allowlist gains a row, except a `snapshot-allowlist.json` row with a reason if PageSidebar needs a 375px frame.
- [ ] The rule in `.claude/rules/storybook.md` states the four tiers, and the classification from S3 has no unexplained failure.
- [ ] Chromatic approved at the ship.

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.

`/glossary` is the only page expected to change. The other pages that use `SectionLabel` are regression guards: get the list from `pnpm ds:usage SectionLabel`.

## Technical notes

- **DS change:** `SectionLabel` gains a variant, so `.claude/rules/react.md` §DS change protocol applies. `SectionLabel` has no contract file, and the brief makes writing one the first task.
- **Rule-file gate (Tier 1):** S2 and S10 edit `.claude/rules/**` and `docs/conventions/`. Draft in a scratchpad copy, show the diff, wait for approval.
- **MediaLabel is tied to the AI image check:** `scripts/ai-provenance/test_stamp.py` reads `packages/design-system/src/components/MediaLabel/MediaLabel.module.css` by path, and `apps/web/scripts/state-allowlist.json` and `tests/probes/state-probe.cjs` name the component. This is why the file stays put.
- **Upstream dependencies:** none that block. #472 changes Card's stories and API, and S8 adds cases to Card's stories: check its state at activation, and if it is in progress, land one before the other.
- **Downstream:** #438 (Guidelines for every Components entry) is on hold until consolidation lands. Add this epic to its blocked-by table at activation. #450 loses the rows for the deleted files.
- **Activation audits:** re-run the call-site counts in Background; run `pnpm ds:usage SectionLabel` and `pnpm ds:usage MediaLabel`; read `tests/smoke/` for where the SeoHead check belongs.

## Model & Mode [REQUIRED]

`/model sonnet`. Story consolidation and one variant on an existing primitive, with the open choices settled at Phase 0.

## Non-Goals

- Deleting ThemeToggle, SeoHead, ContentsStrip or MediaLabel code. Each does a job the site needs.
- Fixing entries outside the six. S3 files them.
- `CardListing` (#472), the MetadataCard rename (#477), stories named by place of use (#440).
- A new Heading primitive. It would overlap `SectionLabel`.
- A new validator for the rule. Counting rendered primitives needs a read, not a pattern match.
- Schema, GROQ and content: nothing here touches them.

## Related

- **GitHub:** [#482](https://github.com/bex-sugartown/sugartown/issues/482)
- **Issues:** #438, #440, #450, #472, #477
- **Earlier work:** #400 and #413 (sidebar categories), #414 and #416 (variant test), `docs/reviews/post-mortem/2026-12-19-ds-storybook-duplication.md`
- **Epic template:** `docs/epic-template.md` — complete Files to Modify at activation time
