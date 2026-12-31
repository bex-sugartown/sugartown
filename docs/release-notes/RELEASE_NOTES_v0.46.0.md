# Release Notes — v0.46.0

**Date:** 2026-12-31
**Scope:** Sugartown monorepo (apps/web, apps/studio, packages/design-system 1.1.0, repo tooling and rules)

---

## What this release is

Release notes now live under Platform, archive cards show the hero image and long filter groups collapse, and the knowledge graph and diagrams work better on phones and with a keyboard. Page visits are counted once a day, and a ship asks for one approval.

---

## What changed

### Release notes under Platform (#613)

Release notes are at `/platform/releases`, inside the Platform menu and header. Every old `/releases` address redirects, including redirects already stored in Sanity.

### Archive cards and filters (#40, #609)

Library and Case studies cards show the piece's hero image as a thumbnail, with the editor's crop and focal point. Articles follow once the switch is on in Studio. Each filter group shows its first 8 options with a Show all button, and Category sits above Status and Tool.

### Diagrams and page speed (#623, #615, #630, #331, #360)

The platform diagrams can be read on a phone. Diagram code, about 775 KB gzipped, loads only when a diagram is near the screen. A diagram drawn twice in the same instant no longer comes out blank, and the four `/platform/` diagrams are read from source files.

### Knowledge graph and navigation (#611, #612, #610, #594)

The graph opens with its legend clear of the dots and no hub label cut. A new Find in graph list lets a keyboard or screen reader select and open any item. The top menu marks the section you are in, and links inside glossary definitions work again.

### People, series and projects (#397, #396, #67, #244, #590)

`/series` lists every series. `/people` opens the one published profile and becomes a list when there are two. Projects show their ID. Buttons and links can point at a taxonomy or series page and follow it if its address changes.

### Platform pages (#157, #576, #578, #580, #574, #603, #625, #38)

Governance shows the next five issues and a link to all of them. The design system and monorepo pages match the repo again, with counts read from the workspaces and a measured date.

### Studio and content checks (#601, #77, #243, #302, #592)

Glossary definitions and person bios no longer offer marks that had nowhere to point. A series lists its parts read-only. Studio and the content check flag an AI image whose stamped copies are out of date, and a card or share image with no alt text.

### Measuring the site (#278, #633, #326)

Page visits are counted once a day without cookies, and an issue opens by itself when visits drop sharply. The daily Lighthouse run keeps every failing check and drafts an issue when one starts failing.

### Shipping and tooling (#550, #551, #553, #554, #607, #617, #359, #197, #199, #387, #635)

`/st-ship --release` cuts the version inside the ship, and the ship asks for approval once. The content ontology is a generated file that CI checks. A release with a breaking change is drafted as a major version.

---

## Not in this release

- Articles cards show thumbnails only after the Studio switch is turned on and published (#40).
- The redirect drafter needs its Function deployed before a renamed release note drafts the new address (#613).
- On a phone, the Contents strip overlaps the header until the first scroll (#644).
- The benchmark report on the platform pages (#38).

---

## Validator state at release

`pnpm validate:content`: 0 errors, 4 warnings (four unpublished drafts). `pnpm validate:tokens`: pass. `pnpm lint`: 0 errors. Unit tests: 148 pass.

---

## Issues in this release

| ID | Title | State |
|---|---|---|
| #38 | SUG-019: KPI dashboards: one stat family for /platform, then the benchmark report | Open |
| #40 | SUG-050: Card image from hero section: auto-derive card thumbnail | Closed |
| #59 | SUG-182: docs/architecture: platform topology page documenting permanent parallel surfaces | Closed |
| #67 | SUG-205: Show the Project ID (PROJ-XXX) on the /projects archive | Closed |
| #77 | SUG-235: Content-model consistency: related fields, glossary sources, pages in the graph, person.bio | Closed |
| #132 | Evidence digest cost line: monthly Claude Code tokens and CLAUDE.md word count | Closed |
| #157 | Governance roadmap shows a preview and links to the GitHub board | Closed |
| #188 | Add an issues field to the Sanity releaseNote type so the site can show issue numbers | Closed |
| #197 | validate:ontology: generate and CI-diff the content ontology spec | Closed |
| #199 | MCP tool sugartown_get_ontology: read-only ontology lookup | Closed |
| #214 | Agentic Browsing: ard-schema check fails (no /.well-known/ard.json) | Open |
| #232 | Delete unused .heading and .priorityBadge in PlatformHubPage.module.css (ST-227 follow-up) | Closed |
| #233 | tokens.md type-bundle rule: add the DS import path, say heading-4 is exempt (ST-227 follow-up) | Closed |
| #243 | Series document shows its parts read-only, set from the article side only | Closed |
| #244 | Internal links can pick series and taxonomy pages | Closed |
| #278 | Daily cookie-free visitor count: Netlify log count with drop alert | Closed |
| #291 | Followability walkthrough scope omits docs/write-pipeline-prompt.md and docs/ai/ai-generated-images.md | Closed |
| #299 | Start review: list the stored shape of every type the Scope touches | Closed |
| #300 | stamp-ai-image Function: decide on its package-lock.json | Closed |
| #301 | Delete the unused Menlo-marked AI image copies | Closed |
| #302 | Studio: warn when AI image stamped copies are stale | Closed |
| #315 | Two-weekly code sweep: /simplify and /security-review on one package in rotation | Closed |
| #326 | perf:audits: track failing Lighthouse audits (incl. Agentic Browsing) from the daily run and draft issues | Closed |
| #331 | Governance release process diagram rendered blank once in dark mode (not reproduced) | Closed |
| #335 | Code sweep findings not fixed in the sweep: apps/web/src/lib and apps/web/src/components (#315 trials) | Closed |
| #359 | /st-release MAJOR path: define breaking changes and plan v1.0.0 | Closed |
| #360 | Workflow diagrams: refresh or retire the August SVGs; settle where inline Mermaid sources live | Closed |
| #387 | vqa:flow: click through a funnel, capture each screen with scroll slices, write an agent and human review sheet | Closed |
| #396 | Add a /series archive and fix the series page breadcrumb | Closed |
| #397 | People: breadcrumb under Library and redirect /people to the profile while there is one person | Closed |
| #535 | Pre-commit AI-provenance check watches a folder that no longer exists | Closed |
| #550 | Cut the release inside the ship, and carry v0.45.0 into the next one | Closed |
| #551 | One approval per ship | Closed |
| #552 | Checks fail only for the pull request's own faults | Closed |
| #553 | /st-morning does safe tidying itself and asks at most once | Closed |
| #554 | /st-p0 re-orders without asking and offers to start the queue | Closed |
| #555 | Retire the "PR names an issue" check | Closed |
| #556 | Dependabot updates the Storybook add-ons but not Storybook | Closed |
| #574 | Three platform page diagrams have no claim table, and two look out of date | Closed |
| #576 | Design system architecture diagram: update the FigJam board and fix its section title | Closed |
| #578 | Component registry: list its seven sections on the design system page, and correct the registry | Closed |
| #580 | Registry page and design system stats still mention web adapters | Closed |
| #584 | validate:dead-refs: also catch classes in page stylesheets that nothing uses | Closed |
| #590 | Code sweep findings not fixed in the sweep: apps/web/src/pages (#315) | Closed |
| #592 | Image rules: draft template has no caption column, and the image check skips card and share images | Closed |
| #594 | Glossary: links to other terms inside a definition show as plain text | Closed |
| #597 | poc.sugartown.io serves an old build: the shop theme is missing | Closed |
| #601 | Glossary terms offer a citation mark that has nowhere to point | Closed |
| #603 | Schema diagram on /platform/cms misses five glossary links; three scripts parse the schemas | Closed |
| #607 | Set Track on every new issue; /st-p0 queues one Track | Closed |
| #609 | Archive filters: show the top 8 options per group, with a Show all button | Closed |
| #610 | Top menu: mark the current section on every page in its menu | Closed |
| #611 | Knowledge graph: legend out of view, labels cut and overlapping, faint tags | Closed |
| #612 | Knowledge graph: Find in graph list for keyboard and screen reader users | Closed |
| #613 | Move release notes under Platform: /platform/releases, with redirects | Closed |
| #615 | Governance diagrams are too small to read on a phone | Closed |
| #616 | Ship prompt step 2c: the review trailer names a commit check:reviewed rejects | Closed |
| #617 | /st-p0 whole-queue run asks everything before it starts | Closed |
| #623 | Monorepo diagram is too small to read on a phone | Closed |
| #625 | Content Models page misses link targets the schema has | Closed |
| #630 | Page speed and duplicated page code left over from the code sweep | Closed |
| #633 | The daily visitor count has stopped | Closed |
| #635 | Chromatic records a commit that is not in the repo, so accepted changes come back | Closed |
| SUG-235 | SUG-235: Content-model consistency: related fields, glossary sources, pages in the graph, person.bio | Shipped |

---

## Related issues

| ID | Title | State | Relation |
|---|---|---|---|
| #48 | SUG-154: Platform KPI Benchmark Report: Solo PM vs Team Velocity | Closed | related to #38 |
| #78 | SUG-236: Pages as knowledge-graph nodes: consume page related/relatedTerms + harden person.bio annotations | Closed | related to #77 |
| #80 | SUG-249: Rescope to incorporate /platform dashboards | Closed | related to #38 |
| #116 | Node: AI Illustration Review: red-pen pass and image metadata before publish | Closed | related to #291 |
| #148 | Design system docs research and PRD | Closed | related to #576 |
| #204 | AI image stamping: automatic on AI-Generated, with confirm, test first, then backfill | Closed | related to #299 |
| #227 | Heading, label and focus-ring bundles: one definition each (SUG-206 follow-up) | Closed | related to #232 |
| #274 | PageSections mermaid config requests elk layout, but no elk package is installed | Closed | related to #331 |
| #293 | Recover campaign tracking under cookie consent | Closed | related to #278 |
| #313 | Code review at Done and at ship: /code-review on every issue range and every ship batch | Closed | related to #616 |
| #336 | PlatformHero fallback band renders unstyled (class names do not exist) | Closed | related to #335 |
| #337 | Table tone is ignored on detail pages (lib serializer drops it) | Closed | related to #335 |
| #338 | Drawer scroll-lock cleanup can unlock the page under an open lightbox | Closed | related to #335 |
| #343 | Taxonomy pages flash an empty list before loading (useSanityList loading flag) | Closed | related to #315 |
| #358 | /st-release fewer approvals: one release review, auto-publish GitHub Release | Closed | related to #360 |
| #382 | stamp-ai-image mark-box tests fail on the Linux CI runner (4 of 23) | Closed | related to #535 |
| #384 | Taxonomy pages no content references: 12 dead-end click paths found by validate:links | Open | related to #552 |
| #453 | Dependabot PRs get no Actions secrets, so required CI fails | Closed | related to #556 |
| #455 | Ship model: feature PRs into next, one ship PR into main, one deploy | Closed | related to #550 |
| #457 | CI check: a PR names the issue it serves (Refs #N) | Closed | related to #555 |
| #495 | One approval round per issue, small decisions before large reviews | Closed | related to #551 |
| #537 | /st-p0: prioritize the board into an ordered Todo queue with a PR plan | Closed | related to #554 |
| #605 | Governance page: one line showing the daily visit count | Open | related to #278 |
| #637 | Two article and node diagrams are too small to read on a phone | Open | related to #623 |
| #644 | bug(web): the phone Contents strip overlaps the header until the first scroll | Open | related to #613 |
