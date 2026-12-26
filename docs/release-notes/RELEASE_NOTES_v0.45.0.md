# Release Notes — v0.45.0

**Date:** 2026-12-26
**Scope:** Sugartown monorepo (apps/web, apps/studio, packages/design-system, apps/storybook, repo tooling and rules)

---

## What this release is

Every card on the site is now drawn by one pattern and every number tile by one component, and 39 design-system components have a written contract that says what each is for. Phones, keyboard users and the dark theme get a batch of fixes, and issues now collect on a `next` branch so many of them ship in one deploy.

---

## What changed

### One card, one number tile (#472, #443, #476, #474, #511)

Card is now a frame with slots, and ContentCard draws every card on the site. Card went from 31 props to 12, and its `elevated` setting, which drew no thumbnail, is gone. On cards built in the editor, the Tools and Tags chips sit straight after the text, with one line above the citations instead of two. StatTile replaces StatCard, the old Tile and Metric, and has hover, pressed and focus states wherever a tile is a link. Button declares every prop its callers use, and its `onClick` runs on a link as well as on a button. Settings that no page used are gone from 18 components, and the group filters on `/platform/cms` are the same chips as the site's other filters. These are breaking changes for anyone calling the removed props.

### The details panel is called Ledger (#477)

The metadata panel on every detail page is now Ledger, built from the design system's DescriptionList. Its values line up in every row, the last row's label band runs to the edge, and the right border is no longer doubled.

### Browsing the glossary, tags and graph (#73, #482, #383)

The glossary's letter filter has its own label, and its A to Z letters are real headings with a clearer line beside each. Tag pages and the library show each item's type. A tag that shares a glossary term's name says how many items it leads to. On the knowledge graph, List view and Grid view open the archive in that layout even when nothing is selected.

### Phones, keyboard and dark theme (#499, #525, #486, #507, #508, #509, #392, #500, #510, #514)

On phones, archive cards fit the screen instead of being cut off at the right. In the dark theme, the phone menu and filter panels have a solid background, so the page no longer shows through, and the line above the first accordion question shows. Links inside closed menus and closed accordion panels no longer take keyboard focus. The contact form marks its three required fields before anyone presses Send. The platform side menu is one named region, and its links no longer reload the site. Close buttons match the site's other icon buttons, pressing a large card shades all of it, and 27 small component faults are fixed. The Divider line comes in grey as well as pink.

### Contracts and Storybook (#432, #434, #438, #445, #450, #471, #506, #515, #395, #440, #483, #484, #485, #371, #530, #545, #501)

For 39 components, Storybook says what each is for and not for, read from a contract that a check compares with the code. Every component opens on one example, and its Controls hold only choices that change what you see. Page templates match the live pages, and stories are named for what they show. Nine components no page uses are kept, each with its reason. The Drawer page opens at the top with a working `open` switch, tall stories keep one background colour, and the Story coverage figure reads 100% again.

### Checks that fail earlier (#503, #473, #436, #155, #468, #457, #527, #496, #382)

A type error anywhere in the site's code now fails the commit and CI; the 378 that existed are fixed. A wrong prop on a design-system component fails too. `pnpm ds:usage` lists every place a component is used. A full visual-test build cannot grow past 110 snapshots. Pull request checks run as two jobs side by side: 663 seconds before, 350 after. The AI label stamped into images is the same width on Linux and macOS.

### Studio colours (#452)

The Brand Color picker on a category or project offers the eight Sugartown colours as swatches, where the list was empty.

### Shipping and working rules (#455, #456, #461, #463, #453, #435, #433, #437, #148, #493, #494, #495, #497, #254, #479, #537)

Feature pull requests merge into `next`, and one pull request takes `next` to `main`, so any number of issues costs one Netlify deploy. Visual QA and Chromatic run once per ship. Changing a design-system component starts from a list of its uses and one written target. Dependabot pull requests have their own secrets, and `/st-p0` puts the next issues in order.

---

## Not in this release

- The old address `/tags/monorepo` still opens the tag page: its redirect to the glossary term is not live (#73).
- Dependabot pull requests reaching green without a person is configured but not yet shown on a real one (#453).
- `pnpm validate:contracts` reports problems but does not fail a commit until 2027-01-20 (#432).
- Taxonomy pages that no content references stay on an allowlist: #384.
- List rows that are link-only, have no tag or carry a badge: #269.
- The pre-commit AI-provenance check watches a folder that no longer exists: #535.

---

## Validator state at release

Run on 2026-12-26 on `main` at 0b069155:

- `pnpm validate:content`: 0 errors, 4 warnings (draft-only documents, unpublished).
- `pnpm validate:tokens`, `validate:tokens:strict`, `validate:style-mirror`, `validate:snapshots` (88 of 110 snapshotted stories), `validate:story-titles` (93 story files), `validate:story-structure` (93 files, 0 allowlisted breaks), `validate:variant-css` (95 stylesheets, 16 allowlisted classes), `validate:registry-stories` (34 story files), `validate:contracts` (39 of 39) and `validate:ds-props` (293 render sites): pass.
- `pnpm validate:schema-parity`: local and deployed schemas match.
- `pnpm lint`: 0 errors, 19 warnings across studio, storybook-docs and contentful-poc.
- `pnpm check:reviewed origin/main..HEAD` before the merge: 16 of 16 commits reviewed.
- CI on `main` after the merge (run 51990477283): success.

---

## Issues in this release

| ID | Title | State |
|---|---|---|
| #73 | SUG-228: Taxonomy & Glossary Browsing UX Audit: chip colors, duplicate views, naming collisions | Closed |
| #148 | Design system docs research and PRD | Closed |
| #155 | Chromatic snapshot cap: fail the build when snapshots exceed the budget | Closed |
| #254 | Document that the web dev server serves the built design-system package | Closed |
| #371 | Nav Drawer: closed | Closed |
| #382 | stamp-ai-image mark-box tests fail on the Linux CI runner (4 of 23) | Closed |
| #383 | Graph view toggle: list link with no node selected lands in the stored layout, not list | Closed |
| #392 | Check Accordion's top border in dark mode (ink on midnight) | Closed |
| #395 | Storybook: add the hero to content detail stories and stories for release notes and categories | Closed |
| #432 | PRD: DS backbone, a strict rulebook for use, implementation and documentation | Closed |
| #433 | One source for Storybook story structure: fold storybook-section-rules.md into .claude/rules/storybook.md | Closed |
| #434 | validate:story-structure: Default first, Snapshot, Guidelines, with a shrinking allowlist | Closed |
| #435 | DS change protocol: name the whole target API once, make illegal states type errors, change all call sites in one PR | Closed |
| #436 | pnpm ds:usage <Component>: list every render site and the props passed | Closed |
| #437 | Brief template for directing a session on DS work | Closed |
| #438 | Guidelines with use-for and not-for for every Components entry, not only Chip | Closed |
| #440 | Stories and the docs template still name stories by usage context (PageHeader, storybook-docs-template.html) | Closed |
| #443 | Card variant="elevated" draws no thumbnail though it is the canonical name for default | Closed |
| #445 | Generate component-registry columns from contracts | Closed |
| #450 | Clear the story-structure allowlist (17 entries) | Closed |
| #452 | Studio colour swatches on category and project render empty | Closed |
| #453 | Dependabot PRs get no Actions secrets, so required CI fails | Closed |
| #455 | Ship model: feature PRs into next, one ship PR into main, one deploy | Closed |
| #456 | Align ship-model consumers with next: epic template, VQA, epics rule, cloud hand-back, switch, morning | Closed |
| #457 | CI check: a PR names the issue it serves (Refs #N) | Closed |
| #461 | Ship model: fix five review findings before the first next → main ship | Closed |
| #463 | Chromatic pause switch until the 2027-01-14 reset, and skip .github/ changes | Closed |
| #468 | Commit Storybook's storybook.lock and skip Chromatic when only it changes | Closed |
| #471 | Audit Card and related components, and write a contract-review checklist before #438 | Closed |
| #472 | Card: slotted frame, with ContentCard as the one card pattern | Closed |
| #473 | Type checks on DS props do not reach apps/web JSX callers | Closed |
| #474 | Button forwards undeclared props through ...rest; declare what callers rely on | Closed |
| #476 | Stat family: StatTile primitive with slots, StatTileSection pattern, split TrustReportSection | Closed |
| #477 | MetadataCard: rename to Ledger and compose it from DescriptionList | Closed |
| #479 | Ignore the AGENTS.md that next dev generates in the Contentful POC | Closed |
| #482 | Storybook and DS cleanup: every entry is a base component or a real composite | Closed |
| #483 | Move or fold six misplaced Storybook entries | Closed |
| #484 | Decide whether SidebarNav and Sidebar stay two components | Closed |
| #485 | Keep or remove nine design-system components with no production use | Closed |
| #486 | Use IconButton for the fullscreen graph and Drawer close buttons | Closed |
| #493 | Merge into next on green, and turn on Auto-fix, without asking | Closed |
| #494 | Small related issues may share one PR into next | Closed |
| #495 | One approval round per issue, small decisions before large reviews | Closed |
| #496 | Split the main CI job in two and stop the second site build | Closed |
| #497 | Skip local page tests when no web or design-system code changed | Closed |
| #499 | Archive cards are cut off at the right edge on phones | Closed |
| #500 | Pressed shade does not cover large cards | Closed |
| #501 | Story coverage should count components shown in a parent story | Closed |
| #503 | Type-check all of apps/web, not only design-system props | Closed |
| #506 | Contracts for the seven Components entries no page uses | Closed |
| #507 | Closed Drawer and Accordion panels still take keyboard focus | Closed |
| #508 | Contact form does not say which fields are required | Closed |
| #509 | Platform side menu: navigation regions with no name | Closed |
| #510 | Small component faults found in the contract reviews | Closed |
| #511 | Unused props and variants: remove or keep, and correct wrong comments | Closed |
| #514 | Divider: add grey next to pink, solid and subtle | Closed |
| #515 | Storybook Controls: one rule for which props get a control, and fix the pages that break it | Closed |
| #525 | The open menu panel is see-through in dark mode | Closed |
| #527 | Clear 16 unused-code findings before the check starts failing on 2027-01-04 | Closed |
| #530 | Storybook Drawer: the open control does not match the panel (Docs page, and after Close) | Closed |
| #537 | /st-p0: prioritize the board into an ordered Todo queue with a PR plan | Closed |
| #545 | Storybook: tall stories turn grey below the first screen in the light theme | Closed |

---

## Related issues

| ID | Title | State | Relation |
|---|---|---|---|
| #66 | SUG-204: DS Usage Docs: Deferred Phases (SUG-152 continuation) | Closed | related to #148 |
| #269 | List variant: link-only, tag-less and badge rows | Open | related to #438 |
| #321 | Knowledge graph linking audit and taxonomy click-path QA | Closed | related to #73, #383 |
| #384 | Taxonomy pages no content references: 12 dead-end click paths found by validate:links | Open | related to #73 |
| #400 | Storybook organization audit: categories, merges and variants | Closed | related to #432, #433, #434, #435, #436, #437, #438 |
| #447 | Article: Contracts at Both Ends | Open | related to #432 |
| #535 | Pre-commit AI-provenance check watches a folder that no longer exists | Open | related to #382 |
