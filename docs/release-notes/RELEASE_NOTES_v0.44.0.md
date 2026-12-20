# Release Notes — v0.44.0

**Date:** 2026-12-20
**Scope:** Sugartown monorepo (apps/web, packages/design-system, apps/storybook, repo tooling and rules)

---

## What this release is

Chip, the badge and tag primitive, absorbs the one-off badge, filter and status looks that had grown around it, and SegmentedControl is rebuilt on top of it. The archive and glossary pages line up, a failed route now shows a page instead of a blank screen, and `main` takes changes only through a pull request with a passing check.

---

## What changed

### One Chip, fewer look-alikes (#415, #424, #399, #414, #398, #361, #426)

A Chip is now a Tag (anything selectable, or a label) or a Badge (static), and `color` on either draws a dot: solid, or a hollow ring through `dotStyle`. A Chip can also take an `icon`. The tinted surface, `colorHex`, `featured`, `variant="filter"`, `status` and `dotColor` are gone, along with seven unused status dot tokens. The release kind label, Core Web Vitals rating, schema "deprecated hidden" count, sitemap noindex label and card header status are now Chip badges, and their status dots show on the live site, where they had been invisible. The glossary category filters match the other chips and keep a visible dot in dark mode. Chips that do something are outlined darker than chips that only label.

### SegmentedControl on Chip and IconButton (#425, #430)

SegmentedControl renders Chip for text options and IconButton for icon options, so its options match those in every state. The `pill` variant is now `chip`, the unused `className` prop is gone, and the control sits under Patterns in Storybook. Arrow keys in a radio group now move focus to the newly checked option.

### Pages that line up (#389, #390, #393, #394, #356)

The /glossary page has the same back link and column width as the other archives, and its category chips sit under a "Categories" label that shows in dark mode. Every archive is 1164px wide, and the project page fills its column. The hero eyebrow on articles, nodes, case studies and release notes links to its archive. The /releases archive drops its filter panel and its list header reads Version.

### Loading, errors and the graph (#343, #388, #351, #385, #386, ST-321)

A taxonomy page goes from loading to its items with no empty frame, and a page that loads one document no longer shows the previous document for a render. A route that fails to load shows a "This page didn't load" page with Reload and Home buttons. Glossary term chips on a category page open a popover with the definition. The knowledge graph toolbar's count no longer crowds the chips, and selecting a category or project node carries into the archive as an active filter.

### Icons (#427)

The nav drawer's close and expand icons, the graph fullscreen button and the grid and list toggle use lucide icons. The graph toggle, LinkedIn marks and ScoreRing stay custom.

### Storybook (#413, #391, #373, #403)

Storybook has six sidebar categories and no Legacy. Archive, glossary and taxonomy stories carry the same breadcrumb and 1164px column as the site. The sidebar Run tests works, `test:coverage` writes an HTML report, 15 more components have Controls, and the viewport list and Chromatic capture widths share one source. The Storybook site builds again after failing every deploy from 2026-12-16.

### Rules and guards (#376, #417, #419, #420, #421, #411, #416, #428, #429)

`main` takes only a merged pull request whose required check passed, and the stats bot opens its own pull request. A new badge, pill or chip class outside Chip, a story titled outside the six categories, or a registry story column that disagrees with the story files now fails the commit and CI. The Component choice gate also fires on restyling a primitive, a component that only renders one primitive gets no story file, every component has a first `Default` story, and /st-post-mortem decides its follow-ups in one popup.

---

## Not in this release

- Taxonomy pages that no content references remain on an allowlist: #384.
- The graph view toggle's list link with no node selected is unchanged: #383.
- A validator that requires every `@deprecated` to name a removal issue: #418.
- The taxonomy and glossary browsing audit (chip colours, duplicate views, naming collisions) stays open: #73.
- CI's Chromatic job still built again after the local build on this ship, so a ship still pays for two builds: #366.

---

## Validator state at release

Run on 2026-12-20 at the release commit's parent:

- `pnpm validate:content`: 0 errors, 4 warnings (four draft-only documents, unpublished).
- `pnpm validate:tokens`, `validate:tokens:strict`, `validate:style-mirror`, `validate:snapshots` (96 snapshotted stories), `validate:story-titles` (104 story files), `validate:variant-css` (97 stylesheets, 28 allowlisted classes) and `validate:registry-stories` (40 story files): pass.
- `pnpm lint`: 0 errors, 19 warnings across studio, design-system, storybook-docs and contentful-poc.
- `pnpm check:reviewed origin/main..HEAD`: 9 of 9 commits reviewed; `/code-review high` found 4 nits, 0 fixed, 4 declined.
- CI on `main` after the merge (run 50669725695): success.

---

## Issues in this release

| ID | Title | State |
|---|---|---|
| #321 (ST-321) | Knowledge graph linking audit and taxonomy click-path QA | Closed |
| #343 | Taxonomy pages flash an empty list before loading (useSanityList loading flag) | Closed |
| #351 | Error boundary around lazy routes: a failed chunk renders a blank page | Closed |
| #356 | /releases archive drifts from the #147 vspec: breadcrumb, filter panel, Category header | Closed |
| #361 | Chip badge and tag audit: static vs interactive compliance | Closed |
| #373 | Close the real gaps in the Storybook guide checklist | Closed |
| #376 | PR-only merges to main: stop a red commit reaching production | Closed |
| #385 | Knowledge graph toolbar: item count crowds the filter chips; right-align it | Closed |
| #386 | Graph category node: glossary terms link to the term page; should they filter content by term or open the term modal? | Closed |
| #388 | useSanityDoc flashes the previous document for one frame when params change | Closed |
| #389 | Glossary archive breadcrumb differs from the other archives and its content column is indented | Closed |
| #390 | Glossary archive category chips have no label saying what they are | Closed |
| #391 | Storybook is out of step with the breadcrumb and archive container changes (#356, #389) | Closed |
| #393 | Hero eyebrow on article, node, case study and release note pages links to the parent archive | Closed |
| #394 | Archive pages share one width; project page fills its column (hierarchy audit of all pages and stories) | Closed |
| #398 | Rebuild the five hand-built status badges on Chip variant="badge" | Closed |
| #399 | Remove the deprecated Chip featured prop | Closed |
| #403 | Storybook site (pinkmoon.sugartown.io) fails every build: .nvmrc pins Node 20.19.0, Storybook 11 needs 22.12+ | Closed |
| #411 | Post-mortem process: decide in a popup, execute through the issue routes, validate Status | Closed |
| #413 | Restructure Storybook categories and placement per #400 audit | Closed |
| #414 | Fold DraftBadge, VersionBadge and TaxonomyChips into Chip | Closed |
| #415 | Remove tinted Chip surfaces and the colorHex prop | Closed |
| #416 | Variant test: a primitive-only component gets no story file | Closed |
| #417 | validate:variant-css: fail on a new badge, pill or chip class outside Chip | Closed |
| #419 | Widen the Component choice gate to restyling a primitive | Closed |
| #420 | validate:story-titles: every story title starts with one of the six categories | Closed |
| #421 | Derive or check the component registry's story column | Closed |
| #424 | Chip placement audit and Storybook story rulebook: Tag, Badge, dots | Closed |
| #425 | Rebuild SegmentedControl on Chip and IconButton, as a Pattern | Closed |
| #426 | Retire the unused --st-chip-dot-* status tokens | Closed |
| #427 | Replace hand-drawn svg icons with lucide in 7 files | Closed |
| #428 | Add a Default entry to the Storybook rulebook | Closed |
| #429 | Move the ST-400 epic doc to docs/shipped | Closed |
| #430 | SegmentedControl: arrow keys change the value but do not move focus | Closed |

---

## Related issues

| ID | Title | State | Relation |
|---|---|---|---|
| #73 | SUG-228: Taxonomy & Glossary Browsing UX Audit: chip colors, duplicate views, naming collisions | Open | related to #321 |
| #131 | main branch ruleset: a platform-side guard on the production branch | Closed | related to #376 |
| #147 | Release Note content type and /releases archive | Closed | related to #356 |
| #156 | Design-reviewer passes vspec elements it never rendered | Closed | related to #356 |
| #308 | Upgrade Storybook to 11 | Closed | related to #373 |
| #315 | Two-weekly code sweep: /simplify and /security-review on one package in rotation | Closed | related to #343 |
| #350 | White screen on load after a deploy: stale chunks served as HTML | Closed | related to #351 |
| #383 | Graph view toggle: list link with no node selected lands in the stored layout, not list | Open | related to #321 |
| #384 | Taxonomy pages no content references: 12 dead-end click paths found by validate:links | Open | related to #321 |
| #400 | Storybook organization audit: categories, merges and variants | Closed | related to #361, #398, #424 |
| #418 | Every @deprecated names a removal issue, checked by a validator | Open | related to #414 |
