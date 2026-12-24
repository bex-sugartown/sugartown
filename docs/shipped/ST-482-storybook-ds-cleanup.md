---
**Epic:** ST-482 — Storybook and DS cleanup: every entry is a base component or a real composite
**Issue:** [#482](https://github.com/bex-sugartown/sugartown/issues/482)
**Status:** Done
**Priority:** 🟢 Next
**Merge strategy:** (b) Single close-out — one long-lived branch, one CHANGELOG line at the end
**Visual:** yes, for the SectionLabel variant only
**Vspec:** `docs/shipped/ST-482-storybook-ds-cleanup.vspec.html`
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

The Components and Patterns sections hold only base components, content adapters and patterns, sorted by the five questions below, the rule says so, and the six entries above are gone. Their looks are shown in the base component's stories. The A to Z letters on `/glossary` become real headings, drawn by a new `SectionLabel` variant. Layers touched: Storybook stories, one DS primitive (`SectionLabel`), one shared line style moved out of `List`, one page render (`GlossaryArchivePage`), rule files. Not touched: Sanity schema, GROQ, content.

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
| **A. Base components and real patterns (recommended, tested by the five questions below)** | Sidebar matches what a designer can pick. Removes all six | Logic wrappers lose their own story, so their behaviour needs a test. Stricter than any source read |
| B. Only design-system package components | Simplest to check: the folder decides | Hides real composites such as ContentCard, Drawer and Pagination, because they live in the web app |
| C. Name check only | Can be automated in the title validator | Does not stop a wrapper with an approved name |

**Correction, 2026-12-24: counting components is the wrong test.** Checked against all current entries, "two or more" fails real ones: Card (Chip and MediaLabel) would become a Pattern, while Pagination (IndexCell only), FilterStrip (Chip only), Drawer and PageHeader (no DS component) would lose their entries. The recommended test asks what the component adds, in this order. The first match wins.

| Order | Question | Tier | Storybook entry | Examples |
|---|---|---|---|---|
| 1 | Does it draw nothing? | Behaviour only | None | SeoHead |
| 2 | Is what it draws one instance of a base component, with only behaviour or placement added? | Base component + logic | None. A new look is a case in the base component's stories | ThemeToggle, ContentsStrip, MediaLabel |
| 3 | Does it map content data onto one base component, with output that differs by content type? | Content adapter | Yes, under Patterns, for the mapping only | ContentCard, ContentList |
| 4 | Does it have its own look and do one job that is the same wherever it is put? | Base component (or a variant of the one that already does that job) | Yes, under Components | Chip, Button, Card, Drawer |
| 5 | Does it arrange parts, or its own markup, to do a page's job or show one kind of content? | Pattern | Yes, under Patterns | Pagination, FilterStrip, AlphaFilter, StatTileSection |

Questions 4 and 5 were swapped on 2026-12-24 while classifying every entry: asked the other way round, Card and Media became patterns, because they arrange parts too.

A base component may contain others through slots or props (Card holds Chips) and stay a base component: it is picked and used as one thing.

### Where logic is documented

No source read defines the middle tier, but four say how to handle logic (read 2026-12-24): [React](https://react.dev/learn/reusing-logic-with-custom-hooks) moves reusable logic into named hooks. [Storybook on pages](https://storybook.js.org/docs/writing-stories/build-pages-with-storybook) suggests splitting the part with logic from the part that draws. [Storybook on interaction tests](https://storybook.js.org/docs/writing-tests/interaction-testing) checks behaviour inside a story and warns against doing it for every component. [Primer](https://primer.style/product/getting-started/react/extending-components/) documents wrapping on a guide page and recommends a test for wrappers around its slot components. React Aria's architecture page, patterns.dev and Brad Frost's ecosystem article did not load.

| Option | Good for | Cost |
|---|---|---|
| **File header plus a named test (recommended for base component + logic)** | Sits beside the code, and the test fails when the behaviour breaks | Not browsable in Storybook |
| **Contract file (recommended for DS components)** | States, forbidden combinations and accessibility, already rendered in Storybook | DS package only |
| Interaction test in a story | Behaviour a person can see: open, select, focus | Needs a story, so not for the no-entry tiers |
| Custom hook with its own test | Logic used by two or more components | Overhead for a single use |
| Separate docs site or one "Behaviours" page in Storybook | A large team with many consumers | Hand-kept copy that goes stale; no reader today |

The file header has three lines: `Renders:` (the base component), `Adds:` (the logic), `Checked by:` (the test or parent story path).

### Recommended updates to other entries (input to S3)

| Entry | Recommendation | Where |
|---|---|---|
| `.indexHeader*` in `TaxonomyArchivePage.module.css` | Unused copy of the LetterSectionHeader look: no JSX reads it (`git grep indexHeader`). Delete | S9 |
| Patterns/CitedBlock, Patterns/ImageGallery | Both stories render `PageSections` with one section type. Fold into the PageSections stories | new issue |
| Patterns/Drawer | Move to Components: own look, one job, 5 files use it | new issue |
| Patterns/SidebarNav | Check against Components/Sidebar: PageSidebar uses both. Merge, or say in each what it is for | new issue |
| Patterns/PreviewBanner | Move to Regions, beside ConsentBanner and Preheader | new issue |
| Components/IndexGroup | Only adds a group label around IndexCell. Fold its story into IndexCell | new issue |
| AppShell, Box, Columns, Page, Surface, Skeleton, Label, ErrorMessage, HelperText | No production render site (`pnpm ds:usage`, 2026-12-24, excluding stories, docs, dev pages and the Contentful POC). Keep each with a reason or remove it | new issue |
| Components/CardListing, Patterns/CardBuilder | Already being merged | #472 |
| ContentCard, ContentList, Pagination, FilterStrip, AlphaFilter, ContentNav, PageHeader | Keep | none |

### Classification of every entry (S3, 2026-12-24)

71 entries, listed with `git grep -hoE "title: ['\"](Components|Patterns)/[^'\"]+" -- '*.stories.*'`, minus the two example titles in `Contributing.stories.tsx`. Each was sorted by reading its source. 52 are kept as they are. Entries that fail and are not one of the six are filed as issues once the rule is approved.

| Entry | Question | Outcome |
|---|---|---|
| Components/Accordion | 4 | Keep |
| Components/Avatar | 4 | Keep |
| Components/Breadcrumb | 4 | Keep |
| Components/Button | 4 | Keep |
| Components/ButtonGroup | 4 | Keep |
| Components/Callout | 4 | Keep |
| Components/Card | 4 | Keep |
| Components/CardListing | 4, a Card variant | Merge into Card, #472 |
| Components/Chip | 4 | Keep |
| Components/Citation | 4 | Keep |
| Components/CodeBlock | 4 | Keep |
| Components/DescriptionList | 4 | Keep |
| Components/Divider | 4 | Keep |
| Components/Form/Checkbox | 4 | Keep |
| Components/Form/ErrorMessage | 4 | No production render site. Keep with a reason or remove |
| Components/Form/Field | 4 | Keep |
| Components/Form/HelperText | 4 | No production render site. Keep with a reason or remove |
| Components/Form/Input | 4 | Keep |
| Components/Form/Label | 4 | No production render site. Keep with a reason or remove |
| Components/Form/Radio | 4 | Keep |
| Components/Form/Switch | 4 | Keep |
| Components/Form/Textarea | 4 | Keep |
| Components/IconButton | 4 | Keep |
| Components/IndexCell | 4 | Keep |
| Components/IndexGroup | 2 | Fold into IndexCell. Adds a group role and gap |
| Components/Inset | 4 | Keep |
| Components/Link | 4 | Keep |
| Components/List | 4 | Keep |
| Components/Media | 4 | Keep |
| Components/MediaLabel | 2 | Remove, S8 |
| Components/Meter | 4 | Keep |
| Components/ScoreRing | 4 | Keep |
| Components/SectionLabel | 4 | Keep |
| Components/Sidebar | 4 | Keep |
| Components/Skeleton | 4 | No production render site. Keep with a reason or remove |
| Components/StatTile | 4 | Keep |
| Components/Swatch | 4 | Keep |
| Components/Table | 4 | Keep |
| Patterns/AlphaFilter | 5 | Keep |
| Patterns/CardBuilder | 5 | With #472 |
| Patterns/CitedBlock | none, renders PageSections | Fold into PageSections stories |
| Patterns/ContentCard | 3 | Keep |
| Patterns/ContentList | 3 | Keep |
| Patterns/ContentNav | 5 | Keep |
| Patterns/ContentsStrip | 2 | Remove, S7 |
| Patterns/CwvSnapshot | 5 | Keep |
| Patterns/Drawer | 4 | Move to Components |
| Patterns/DrawerNav | 5 | Keep |
| Patterns/FilterBar | 5 | Keep |
| Patterns/FilterStrip | 5 | Keep |
| Patterns/Form | 5 | Keep |
| Patterns/GlossaryTermAnnotation | 5 | Keep |
| Patterns/IconButtonAudit | none, no component | Remove, S4 |
| Patterns/ImageGallery | none, renders PageSections | Fold into PageSections stories |
| Patterns/ImageLightbox | 5 | Keep |
| Patterns/KnowledgeGraph | 5 | Keep |
| Patterns/LetterSectionHeader | 4, a SectionLabel variant | Remove, S9 |
| Patterns/MermaidDiagram | 5 | Keep |
| Patterns/MetadataCard | 5 | Keep. Rename is #477 |
| Patterns/PageHeader | 5 | Keep |
| Patterns/PageSections | 5 | Keep |
| Patterns/PageSidebar | 5 | Keep |
| Patterns/Pagination | 5 | Keep |
| Patterns/PreviewBanner | none, a page region | Move to Regions |
| Patterns/RichText | 5 | Keep |
| Patterns/SegmentedControl | 4 | Move to Components: a general control, 3 production files |
| Patterns/SeoHead | 1 | Remove, S6 |
| Patterns/SidebarNav | 4 | Decide against Components/Sidebar: move, or merge |
| Patterns/StatTileSection | 5 | Keep |
| Patterns/ThemeToggle | 2 | Remove, S5 |
| Patterns/TrustReportSection | 5 | Keep |

AppShell, Box, Columns, Page and Surface sit outside Components and Patterns. They also have no production render site and go in the same issue as Skeleton.

### Recommended rule and checklist updates (input to S2)

| File | Update |
|---|---|
| `.claude/rules/storybook.md` §The variant test | Replace the three-row table with the five ordered questions. Remove the row that gives every wrapper with logic a story |
| `.claude/rules/storybook.md` §Sidebar categories | Point Components and Patterns at the same questions, and move Drawer out of the Patterns examples |
| `.claude/rules/react.md` §Component choice gate | Add the three-line file header for a base component + logic. Add a step: when a component is removed, search page stylesheets for leftover copies of its look |
| `docs/conventions/contract-review.md` | Row 11: also search page stylesheets for a hand-built or leftover copy. Row 12: list entries that render only this component |
| `docs/conventions/component-registry.md` §Storybook story rule | Replace its own version of the rule with a pointer to `storybook.md`, so there is one copy |
| `.claude/rules/tokens.md` | A table of divider lines by job (opens, closes, separates rows, separates columns, inside a surface), from the SUG-177 tiers and ContentList |

The exact diff is `docs/drafts/ST-482/ST-482-rule-files.diff` (local, five files).

### SectionLabel target API (DS change brief)

1. **Component and issue:** SectionLabel, #482
2. **Intended meaning:** SectionLabel is the heading row that names a section of a page and separates it with a line.
3. **Target API:** add `variant?: 'folio' | 'index'`, default `'folio'`. `index` draws `title` as a 28px pink serif heading with a 2px line filling the rest of the row. Nothing renamed or removed.
4. **Must not change:** the `folio` look, `level` (default `h2`), `className`, and all 37 existing render sites.
5. **Contract:** none exists. Writing `SectionLabel.contract.md` is the first task of Phase 2.
6. **Usage today:** 37 render sites in 16 files (`pnpm ds:usage SectionLabel`, 2026-12-24): name 33, kicker 27, number 27, title 26, level 20, className 4.
7. **Illegal combinations:** `index` with `number`, `name` or `kicker`, and `index` without `title`: type errors, covered by `SectionLabel.typetest.tsx`. The glossary page is `.jsx` and is not type-checked (#473).
8. **Evidence expected:** computed styles before and after for `folio` in both themes (no difference) and for the letter on `/glossary`; `pnpm validate:contracts`; `pnpm --filter @sugartown/design-system typecheck`.
9. **Visual change:** yes, the vspec.
10. **Out of scope:** other uses of `--st-color-border-subtle` on the page background.

The letter stays 28px on phones: the shared `heading3` style drops to 22.4px, where pink (3.24:1 in light) would need 4.5:1.

## Start audit

Run 2026-12-24. `check-epic-doc.js` passes; `--drift` reports no rule change and no dead path since the Aligned date.

- #472 is at Backlog, so it does not collide with S8 (Card's stories).
- #414 let a wrapper with logic keep a story. That reason no longer holds: Bex asked for these to go (2026-12-24), and tests cover the logic instead.
- No published glossary term starts with a digit or symbol (0 of 96), and the page only draws A to Z, so `#` is a component case only.

## Phase 0 sign-off log

| Item | State |
|---|---|
| Naming rule (option A, five questions) and the rule diff | Approved by Bex 2026-12-24. Applied in Phase 3 |
| Follow-up issues | Filed 2026-12-24: #483 (misplaced entries), #484 (SidebarNav and Sidebar), #485 (nine unused components) |
| Line treatment | Chosen by Bex 2026-12-24 after a pause: two solid 1px greys clashed, so the glossary takes ContentList's lines. Options: `docs/drafts/ST-482/ST-482-divider-options.html` |
| SectionLabel vspec | Redrawn with that choice and one closing line at the end of the list. Approved by Bex 2026-12-24, with its class names and component choice |
| Line table in `.claude/rules/tokens.md` | Replaces the one-line divider rule in the diff. Approved by Bex 2026-12-24. Applied in Phase 3 |

## Metadata plan

Not applicable, no content piece.

## Scope

Every item names its phase.

- [x] **S1 (Phase 0), design:** vspec for the `SectionLabel` variant: name, size, colour and line, light and dark, 375px and desktop, `#` and `W`. The line is too pale today (Bex, 2026-12-24): `--st-color-border-subtle` is `#F2F2F3` on a `#F2F2F3` page, 1.00:1, and 1.15:1 in dark. Chosen 2026-12-24: the lines ContentList uses, 2px `--st-color-rule-section` beside the letter and dotted `--st-color-rule-accent` between terms, none after a letter's last term, and one 1px `--st-color-rule-section` line after the last letter shown. The target API is written with `docs/conventions/ds-change-brief.md`.
- [x] **S2 (Phase 0), rules:** draft the diff to `.claude/rules/storybook.md` §Sidebar categories and §The variant test (the row that lets a wrapper with logic keep a story), and to `.claude/rules/react.md` where it points there. Shown for approval, not applied.
- [x] **S3 (Phase 0), audit:** classify every other `Components/` and `Patterns/` entry against the five questions, one row each. Entries outside the six that fail are filed as issues, not fixed here.
- [x] **S4 (Phase 1), Storybook:** delete `IconButton.audit.stories.tsx`. Its list of icon buttons kept as custom code (KnowledgeGraph zoom, lightbox, carousel, graph close) is re-checked against the code first: `KnowledgeGraph.jsx` already uses IconButton, so the note is out of date. Any still custom is filed as an issue or declined with a reason.
- [x] **S5 (Phase 1), Storybook:** delete `ThemeToggle.stories.tsx`. Confirm IconButton's stories and Snapshot show the circle shape with Sun and Moon, and correct the header comment in `IconButton.stories.tsx` that points at `Patterns/ThemeToggle`. Component stays.
- [x] **S6 (Phase 1), Storybook and tests:** delete `SeoHead.stories.jsx`. Its check that the title and description are written moves to a test first. Component stays.
- [x] **S7 (Phase 1), Storybook:** delete `ContentsStrip.stories.jsx`. Chip's Tag story already has the closed and open "Open Contents" case. Add a 375px case to PageSidebar's stories so the fixed bar is still seen by Chromatic. Component stays.
- [x] **S8 (Phase 1), Storybook:** delete `MediaLabel.stories.tsx`. Move its width, tool state and media treatment cases to one Media story section, and its card cases to Card's stories, with Snapshot rows for each. `MediaLabel.tsx` and its CSS stay where they are and keep their export.
- [x] **S9 (Phase 2), DS and frontend:** add the variant to `SectionLabel`, use it in `GlossaryArchivePage.jsx` and its story, delete the unused copy of the look in `TaxonomyArchivePage.module.css` (`.indexHeader`, `.indexHeaderGlyph`, `.indexHeaderRule`), move List's dotted row line to a shared `packages/design-system/src/styles/rules.module.css` (`.dottedRule`) and use it in `List` and in `.termDd`, and delete `LetterSectionHeader.jsx`, its CSS and its stories.
- [x] **S10 (Phase 3), rules and records:** apply the approved rule diff, run the followability walkthrough, and update `docs/conventions/component-registry.md`, `scripts/story-structure-allowlist.json` and `apps/storybook/snapshot-allowlist.json`.

## Phases

| Phase | Ships | Scope | Gate | Done |
|---|---|---|---|---|
| 0 | Vspec, target API, rule choice and diff, entry classification | S1, S2, S3 | Bex signs off the vspec, the rule and the diff in one batch | [x] |
| 1 | Five entries removed, cases moved | S4 to S8 | none | [x] |
| 2 | SectionLabel variant live on `/glossary`, LetterSectionHeader deleted | S9 | none | [x] |
| 3 | Rule applied, registry and allowlists match | S10 | none, the diff was approved at Phase 0 | [x] |

## Phase 1: where each case went

| Deleted entry | Its cases | Now in |
|---|---|---|
| IconButtonAudit | ThemeToggle and hamburger buttons | IconButton: Square, Circle, All states |
| IconButtonAudit | List of buttons kept as custom code | Dropped: out of date. KnowledgeGraph zoom already uses IconButton. The graph and Drawer close buttons are #486. Lightbox buttons and carousel arrows stay custom: they sit on images and need a dark fill, a white ring and a 44px target |
| ThemeToggle | Sun and Moon in the circle shape | IconButton: All states and Snapshot. Header's story shows it in place |
| SeoHead | Title and description are written | `tests/smoke/seo-head.spec.ts`. It fails when either write is removed (checked 2026-12-24 by blanking each line in the served file) |
| ContentsStrip | Closed | PageSidebar: Mobile, 375px, its own snapshot |
| ContentsStrip | Open | Chip: Tag (the open "Open Contents" chip) |
| ContentsStrip | Long label | Dropped: the label is fixed text in both call sites |
| MediaLabel | Six widths, no detail, duotone, caption, stamped copies, 4/3 crop | Media: WithLabel and Snapshot |
| MediaLabel | "Adobe Firefly", "Other: no name shown", "Not flagged" | Dropped: the same props as the 480px, no detail and unlabelled Media cases |
| MediaLabel | Card thumbnail and listing rail | Card: Thumbnail label and Snapshot |
| MediaLabel | Card thumbnail, not flagged | Dropped: same as Card DefaultWithHero |

Left as they were: Card has no `Default` story and Media has no Guidelines or Contract story. Both are allowlisted; #472 changes Card's stories and #438 covers the Guidelines.

## Phase 2: what was measured

| Check | Result (2026-12-24) |
|---|---|
| ContentList before and after | No difference in the computed styles of 342 elements and pseudo-elements per theme, across four List stories, and the eight screenshots are byte-identical. `/articles`, `/library` and `/tools/vercel` in the production build have the same row lines as the live site |
| SectionLabel `folio` | Existing Snapshot rows unchanged in both themes; only the story's wrapper grew |
| Glossary, dev and production build, 1280 and 375 | Letter 28px, weight 600, pink, `h2`; 2px line beside it; dotted between terms, none after a letter's last; one 1px closing line, also when one letter is picked |
| Letter headings | 19 letters shown, 19 `h2` |

SectionLabel joins the contract rollout list in `scripts/ds-contract.js`, so `pnpm validate:contracts` checks it.

## Acceptance Criteria

- [x] `git ls-files '*.stories.*' | grep -E 'ContentsStrip|SeoHead|ThemeToggle|MediaLabel|IconButton\.audit|LetterSectionHeader'` returns nothing.
- [x] `git grep -n LetterSectionHeader -- apps packages docs/conventions` returns nothing.
- [x] The A to Z letters on `/glossary` are real headings at the level the vspec names, with no skipped level on the page, the line is visible in both themes, and `pnpm --filter storybook test:a11y` passes.
- [x] ContentList's row line has the same computed style before and after the move, in both themes.
- [x] `/glossary` matches the approved vspec in light and dark, at 375px and desktop.
- [x] ThemeToggle, SeoHead, ContentsStrip and MediaLabel source files have no behaviour change (`git diff` shows comments at most).
- [x] A test fails when SeoHead stops writing the title or the description. `tests/smoke/contents-strip.spec.ts` still passes.
- [x] Every case in the deleted stories is either in a named base component or composite story, or listed as dropped with a reason.
- [x] `pnpm validate:ai-provenance`, `pnpm validate:story-titles`, `pnpm validate:story-structure`, `pnpm validate:snapshots`, `pnpm validate:registry-stories` and `pnpm validate:contracts` pass. No allowlist gains a row, except a `snapshot-allowlist.json` row with a reason if PageSidebar needs a 375px frame.
- [x] The rule in `.claude/rules/storybook.md` states the five questions, and the classification from S3 has no unexplained failure.
- [ ] Chromatic approved at the ship.

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.

`/glossary` is the only page expected to change. List view on `/articles` is a regression guard for the moved dotted line. The other pages that use `SectionLabel` are regression guards: get the list from `pnpm ds:usage SectionLabel`.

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
- A new validator for the rule. The five questions need a read, not a pattern match.
- Moving the glossary term rows into ContentList or DescriptionList. Decided 2026-12-24: the letter lives in SectionLabel and ContentList shares its lines only. ContentList's rows have no place for a definition and its list markup would drop the term and definition pairing.
- Schema, GROQ and content: nothing here touches them.

## Related

- **GitHub:** [#482](https://github.com/bex-sugartown/sugartown/issues/482)
- **Issues:** #438, #440, #450, #472, #477
- **Follow-ups:** #483, #484, #485, #486
- **Earlier work:** #400 and #413 (sidebar categories), #414 and #416 (variant test), `docs/reviews/post-mortem/2026-12-19-ds-storybook-duplication.md`
- **Epic template:** `docs/epic-template.md` — complete Files to Modify at activation time

## Close-out review

| **Collaboration** | 2h 01m active across 1 day, 2026-12-24 · 19 messages from Bex · measured 2026-12-24 by `pnpm collab:time 482` |
|---|---|

`Reviewed: code-review medium ab38fad9^..HEAD; found 0, fixed 0, declined 0` (counts are important findings).

<!-- Chromatic: pending -->
**Chromatic: pending ship.** Changed snapshots to expect: SectionLabel, GlossaryArchivePage, IconButton, Media, Card, and a new PageSidebar Mobile. ContentList should not change.

**Visual QA: pending ship.** Look at `/glossary` in light and dark, at desktop and phone width: the pink letters, the 2px line beside each, the dotted lines between terms, and one thin line after the last letter. Then `/articles` in list view, which should look as it does today.

### Acceptance criteria

| Criterion | Evidence (2026-12-24) |
|---|---|
| Six story files gone | The `git ls-files` command returns nothing |
| No LetterSectionHeader reference | The `git grep` command returns nothing |
| Letters are headings, lines visible, a11y passes | `/glossary` reads H1, H2 Categories, H2 A to W, so no level is skipped. `pnpm --filter storybook test:a11y`: 960 of 960 |
| ContentList's line unchanged | 342 elements and pseudo-elements per theme, no computed-style difference; eight screenshots byte-identical |
| `/glossary` matches the vspec | Measured in light and dark at 1280 and 375, on the dev server, and in light on the production build. Bex's own review is at the ship |
| No behaviour change in the four kept components | `git diff ab38fad9^..HEAD` on their source files shows only the deleted MediaLabel story |
| SeoHead has a test | `tests/smoke/seo-head.spec.ts` fails with the title or description write removed. `pnpm test:smoke`: 103 of 103, `contents-strip.spec.ts` included |
| Every story case accounted for | Table under "Phase 1: where each case went" |
| Validators pass | All six exit 0. One new `snapshot-allowlist.json` row, for PageSidebar at 375px |
| Five questions in the rule | `.claude/rules/storybook.md` §The variant test |
| Chromatic | Open until the ship |

### What didn't work

- The first vspec used two solid 1px greys, for letters and for terms. They clashed on the page, and Phase 0 paused until the lines were redrawn from ContentList.
- Two Playwright runs at once shared one results folder and broke five tests. The suite was rerun alone.
- The Phase 0 rule diff missed three reference docs that named the deleted component, so Phase 2 needed a second approval.
- The approved divider table left out the line under a normal section heading. The Phase 3 walkthrough found it, and the row was added before close.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Six entries in the wrong category | implementation | #483 |
| SidebarNav and Sidebar: one component or two | implementation | #484 |
| Nine design-system components with no production use | implementation | #485 |
| Graph and Drawer close buttons could use IconButton | implementation | #486 |
| Lightbox and carousel buttons to IconButton | implementation | Declined: they sit on images and need a dark fill, a white ring and a 44px target |

### Friction line

Two approvals were asked for twice because the first diff did not cover every file that named the thing being changed.

## Post-ship checks

- [ ] Letters are headings on the live site: open `https://sugartown.io/glossary` in a browser script and count `main h2`; expect Categories plus one per letter shown.
- [ ] person: look at `/glossary` in light and dark, and at `/articles` in list view.
