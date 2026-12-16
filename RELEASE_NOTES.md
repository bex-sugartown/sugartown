# Release Notes — v0.43.0

**Date:** 2026-12-16
**Scope:** Sugartown monorepo (apps/web, apps/studio, apps/storybook, CI and repo tooling)

---

## What this release is

The changes since v0.42.0 (2026-12-06): Storybook moves to version 11, two Sanity Functions keep `updatedAt` and redirects current, link and heading colours meet AA contrast on every surface the validator checks, and the Chromatic visual check runs less often and costs fewer snapshots. The release also adds real-user Core Web Vitals to `/platform/governance`.

---

## What changed

### Contrast and headings (#304, #231, #364, #352, #379, #328, #349)

Link text in the mobile nav, glossary popovers and trust report uses the link token and passes AA contrast; link hover in dark mode now passes too (#364, #352, #379). A glossary term's lead definition renders as a labelled "Definition" region with the spacing it had as a quotation (#304). `/platform/cms`, `/design-system` and `/monorepo` headings go h1 to h2 so no level is skipped, and `/platform/governance` section headings are h2 (#364, #328). `validate:contrast` now checks link colours and each Core Web Vitals badge against its track, 154 pairs in total (#379, #349). The vspec contrast rule allows 3:1 for large text (#231).

### Studio Functions (#345, #374, #378, #341, #375)

`updatedAt` is stamped on every publish of a node, article, case study or page, from Studio, the Sanity MCP or a script (#345), and an empty `publishedAt` is filled on first publish (#374). The stamping Function no longer triggers itself, which Sanity had blocked (#378). Renaming the slug of a published routed document drafts a 301 redirect from the old path, never published; the rebuild on redirect publish needs the Sanity webhook and Netlify build hook set up by hand (#341). The Function tests run as their own CI job (#375).

### Platform pages and performance (#311, #327, #336, #339, #340, #346, #350, #168, #317, #318, ST-310, ST-347)

`/platform/governance` §04 shows real-user Core Web Vitals from the site's own consent-gated beacon and one dated monthly report of lab and visitor figures (ST-310, ST-347, #346), and the collector refuses more than 10 beacons a minute per client (#339). Platform pages no longer jump when the hero loads, fit a 375px phone, and the overview cards show live counts (#327, #340, #311, #336). A tab opened before a deploy reloads once instead of going white (#350). Pages load build-time stats only when they show them, and react-router's production build is bundled (#317, #318). The governance board links point at the public open-issues list (#168).

### Storybook 11 and the Chromatic budget (#308, #237, #353, #312, #324, #367, #369, #366, #362)

Storybook runs on 11.0.6 and React 19, matching the site (#308, #237). Chromatic takes one snapshot per story file (380 before, 100 after), skips changes no story imports, runs on pushes to `main` again, and builds once per ship (#353, #324, #367, #366). The design-system package builds before Storybook in CI (#369). The visual changes owed since 2026-12-03 are approved (#312). Pink Moon docs pages render when opened from a story (#362).

### Content validation and images (#370, #333, #332, #118, #334, #217, #23, #245, #298)

Check M no longer infers AI generation from a tool's name in alt text (#370). CI runs the content validator on every push (#217), and `validate:urls`, `validate:filters` and the draft sync check judge what the site actually uses (#23, #245, #298). On the content side, 44 documents were published with AI labels, alt text and tags (#333), the Becky B00p article carries its disclosure (#118), and the knowledge-graph image labels read correctly (#334, #332).

### Repository guardrails and process (#89, #131, #138, #357, #358, #156, #320, #315, #297, #330, #92, #372, #348, #377)

`validate:banned-words` runs in CI (#89), a ruleset on `main` blocks force-push and deletion (#131), and schema drift is reported at `/st-morning` (#138). 214 finished docs moved to `docs/archive/2026/` (#357). `/st-release` asks once, at a single review (#358). Visual QA tables gain an Unverified status (#156), `/st-red-pen` runs at a strictness level (#320), and a two-weekly code sweep runs (#315, #297, #330). Four smoke specs stop timing out on the Figma embed, and the Chromatic and Storybook a11y CI jobs move to Node 22 (#377).

### Smaller site fixes (#238, #274, #337, #338, #344, #354, #23)

Dates show the stored calendar day for every visitor (#238), diagrams draw right-angle arrows (#274), tables in body text take the editor's tone and width (#337), closing the drawer no longer unlocks scroll behind a lightbox (#338), page "UPDATED" labels show the last publish (#344), nav URLs are checked in one place (#354, #23), and archive pages sort ignoring a leading The, A or An.

---

## Not in this release

- The stamp-ai-image Function's four mark-box tests fail on Linux, so CI's Studio Function tests job runs only `stamp-updated-at` and `redirect-drafter` (#382).
- The redirect drafter's rebuild-on-publish needs the Sanity webhook and Netlify build hook created by hand (#341).
- `/releases` drifts from the #147 vspec (#356), and failed lazy-route chunks have no error boundary (#351).
- PR-only merges to `main` are not enforced (#376).

---

## Validator state at release

Run 2026-12-16 on `1aafd51c`:

- CI run 49858578569 concluded success: Lint · Typecheck · Validate · Build, Storybook a11y, Studio Function tests, Chromatic VRT.
- `pnpm validate:content`: 0 errors, 4 draft-only documents warned (146 of 146 images pass).
- `pnpm check:reviewed origin/main..HEAD`: 23 of 23 feat, fix and refactor commits covered by a `Reviewed:` trailer.
- `pnpm validate:contrast`: 154 pairs, 0 below minimum (figure from #379's entry).

---

## Issues in this release

| ID | Title | State |
|---|---|---|
| #23 | validate:urls reads the old nav link shape (24 false warnings) + 4 external-to-self nav links | Closed |
| #89 | SUG-264: Wire the banned-word check as validate:banned-words | Closed |
| #92 | SUG-267: Rule-file write gate has no artifact between edit and commit | Closed |
| #116 | Node: AI Illustration Review: red-pen pass and image metadata before publish | Closed |
| #118 | Article: Meet Becky B00p: red-pen, hero image and disclosure before publish | Closed |
| #131 | main branch ruleset: a platform-side guard on the production branch | Closed |
| #138 | Schema deployed from a feature branch turns main's schema-parity CI red until the branch merges | Closed |
| #147 | Release Note content type and /releases archive | Closed |
| #156 | Design-reviewer passes vspec elements it never rendered | Closed |
| #168 | External links: broken outbound links on sugartown.io | Closed |
| #217 | validate:content is provable now but still runs on no schedule (not in CI or pre-commit) | Closed |
| #231 | Brand-pink h2 is 3.47:1 in light: below the 4.5:1 vspec rule, above WCAG large-text 3:1 | Closed |
| #237 | Storybook renders web components under React 18 while the site runs React 19 | Closed |
| #238 | Card dates show one day early west of UTC; Chromatic and local Storybook disagree on Card folio row | Closed |
| #245 | validate:filters: fetch with the app's own archive and facet queries, not copies | Closed |
| #271 | a11y: /platform/governance fails colour contrast in both themes | Closed |
| #272 | a11y: governance roadmap scroll region has no keyboard access | Closed |
| #274 | PageSections mermaid config requests elk layout, but no elk package is installed | Closed |
| #276 | Add /library grid and list views to the axe accessibility gate | Closed |
| #287 | Content status claims (Pass, approved) must cite the check that produced them | Closed |
| #292 | TL;DR and intro content: industry audit and unified pattern | Closed |
| #294 | Run the edge-function tests in test:unit | Closed |
| #297 | Write pipeline: read the last post-mortem's Status column before a new round | Closed |
| #298 | export:draft check compares the hero title, subtitle and eyebrow | Closed |
| #304 | Glossary term lead definition renders as a quotation | Closed |
| #307 | a11y: design-system registry fails contrast on retired rows and has a keyboard-inaccessible scroll region | Closed |
| #308 | Upgrade Storybook to 11 | Closed |
| #309 | Platform pages: stat accuracy audit and fixes (vulns, Lighthouse desktop, CWV tiles, gate count) | Closed |
| ST-310 | Real-user Core Web Vitals from sugartown.io's own visitors (web-vitals beacon) | Closed |
| #311 | /platform overview cards: correct token count, block-type count and Linear tool chip | Closed |
| #312 | Run Chromatic for #271, #272, #307, #292, #309, #314, ST-316 after credits renew; add a wide TableWrap story case | Closed |
| #314 | CI budgets: bundle size, unused code, a high-vulnerability ceiling, monthly grouped upgrades | Closed |
| #315 | Two-weekly code sweep: /simplify and /security-review on one package in rotation | Closed |
| ST-316 | Code health on /platform/governance | Closed |
| #317 | Load stats.json only on the pages that read it | Closed |
| #318 | Bundle react-router's production build, not its development build | Closed |
| #320 | Red-pen strictness dial: what counts as a claim, and the bar before a Sanity sync | Closed |
| ST-321 | Knowledge graph linking audit and taxonomy click-path QA | Open |
| #324 | Chromatic VRT skip gate: compare main pushes against the push's before SHA | Closed |
| #327 | Governance page layout shift (CLS 0.159, main container shifts after load) | Closed |
| #328 | Governance page heading order: h3 'Latest shipped versions' skips a level | Closed |
| #330 | Sugartown MCP server v2: tools return what their names promise | Closed |
| #332 | validate:content false positives (nav check A, SEO check J) + warning triage rule at ship | Closed |
| #333 | Content clean-up: validate:content warnings (image alt/captions, taxonomy, draft-only docs) | Closed |
| #334 | Content: duplicate gallery poster on Pink Moon & Ledger; &amp; in the knowledge-graph image labels | Closed |
| #336 | PlatformHero fallback band renders unstyled (class names do not exist) | Closed |
| #337 | Table tone is ignored on detail pages (lib serializer drops it) | Closed |
| #338 | Drawer scroll-lock cleanup can unlock the page under an open lightbox | Closed |
| #339 | Vitals collector accepts unlimited beacons from anyone | Closed |
| #340 | /platform/governance is 655px wide on a 375px phone | Closed |
| #341 | Slug-change redirect drafter + publish-triggered rebuild: no broken links after a Studio slug rename | Closed |
| #344 | privacy-and-terms shows two conflicting 'updated' dates; eyebrow chip reads publishedAt | Closed |
| #345 | updatedAt is only stamped by Studio's Publish button; MCP and script publishes leave it stale | Closed |
| #346 | Lighthouse stats copy the desktop result into the mobile slot | Closed |
| ST-347 | Monthly §04 site-performance snapshot: Lab and Field as one honest report | Closed |
| #348 | CI is red on main | Closed |
| #349 | validate:contrast never pairs the CWV badge colours with their tracks | Closed |
| #350 | White screen on load after a deploy: stale chunks served as HTML | Closed |
| #352 | Platform CMS, design system and monorepo pages skip h1 to h3 in the heading outline | Closed |
| #353 | Storybook story budget: audit, consolidate stories, and codify the Chromatic snapshot rule | Closed |
| #354 | Three copies of the nav URL check and archive path list disagree | Closed |
| #357 | EOY docs/ audit: archive completed and cancelled docs, set an ongoing cadence | Closed |
| #358 | /st-release fewer approvals: one release review, auto-publish GitHub Release | Closed |
| #362 | Storybook docs pages go blank when opened from a story | Closed |
| #364 | Pink link text fails AA contrast in DrawerNav, glossary popover and trust report | Closed |
| #366 | Ship runs two full Chromatic builds per visual change: local pre-flight and CI | Closed |
| #367 | Chromatic skip gate always skips apps/web/src/lib/, though stories render lib code | Closed |
| #369 | CI Chromatic job fails: Storybook builds before the design-system package has a dist/ | Closed |
| #370 | Image check M: the AI-Generated toggle is the only AI signal, not alt or caption text | Closed |
| #372 | Evaluate the Storybook 11 agent skills against .claude/rules/storybook.md | Closed |
| #374 | publishedAt stays empty when a first publish does not go through Studio's button | Closed |
| #375 | Studio Function tests (stamp-updated-at, redirect-drafter, stamp-ai-image) run in no root script or CI job | Closed |
| #377 | Smoke: Accordion state specs and link crawl time out on /articles/pink-moon-and-ledger (4 failures) | Open |
| #378 | stamp-updated-at Function blocked by Sanity for recursive execution | Closed |
| #379 | Dark-mode link-hover token fails AA contrast (3.03:1 on canvas, 2.63:1 on surface) | Closed |
| #382 | stamp-ai-image mark-box tests fail on the Linux CI runner (4 of 23) | Open |

---

## Related issues

| ID | Title | State | Relation |
|---|---|---|---|
| #55 | SUG-176: Storybook story coverage for app-level composites | Closed | related to #353 |
| #73 | SUG-228: Taxonomy & Glossary Browsing UX Audit: chip colors, duplicate views, naming collisions | Open | related to #321 |
| #119 | Article: Seven Steps I Run Before Choosing a Composable Platform: red-pen, diagram, hero image before publish | Closed | related to #320 |
| #189 | Axe and link coverage for platform pages and /about | Closed | related to #271, #272 |
| #209 | design-reviewer only finds vspecs named docs/drafts/SUG-{N}-*, so ST-{N} vspecs are skipped | Closed | related to #156 |
| #216 | validate:filters judges a copy of src/lib/filterModel.js, so the gate can pass while the app's filter code is broken | Closed | related to #245 |
| #225 | Content: AI image with brand names in its pixels is live on two articles, unlabelled | Closed | related to #116 |
| #226 | Docs: Principle 13 still says no image is flagged or stamped | Closed | related to #116 |
| #227 | Heading, label and focus-ring bundles: one definition each (SUG-206 follow-up) | Closed | related to #231 |
| #275 | Sort control for archive pages | Closed | related to #276 |
| #284 | validate:content image check: no published image without alt text or with an unflagged AI tool | Closed | related to #116 |
| #285 | AI image re-audit script: re-check live images when an image rule changes | Closed | related to #116 |
| #286 | Write pipeline: ask whether the process a piece announces exists before drafting it | Open | related to #116 |
| #288 | /st-red-pen: add a Cold open row to the structure score | Closed | related to #116 |
| #289 | Live captions on the showcase page and the iCloud article do not name the AI tool | Open | related to #116 |
| #290 | /ai-ethics page: decide whether Principle 13 states the caption rule | Open | related to #116 |
| #291 | Followability walkthrough scope omits docs/write-pipeline-prompt.md and docs/ai/ai-generated-images.md | Open | related to #116 |
| #293 | Recover campaign tracking under cookie consent | Closed | related to #294 |
| #296 | Mini brief: one issue body for a rule rollout (frame, rule, check, audit) | Open | related to #116 |
| #303 | validate:content crashes: image rules read the AI tool list from the wrong file | Closed | related to #292 |
| #319 | knip cleanup: config gaps, dead files and package declarations | Closed | related to #314 |
| #331 | Governance release process diagram rendered blank once in dark mode (not reproduced) | Open | related to #274 |
| #335 | Code sweep findings not fixed in the sweep: apps/web/src/lib and apps/web/src/components (#315 trials) | Open | related to #315, #336, #337, #338 |
| #343 | Taxonomy pages flash an empty list before loading (useSanityList loading flag) | Open | related to #315 |
| #351 | Error boundary around lazy routes: a failed chunk renders a blank page | Open | related to #350 |
| #356 | /releases archive drifts from the #147 vspec: breadcrumb, filter panel, Category header | Open | related to #147, #156 |
| #360 | Workflow diagrams: refresh or retire the August SVGs; settle where inline Mermaid sources live | Open | related to #358 |
| #365 | validate:content check M flags an image whose subject is an AI tool as unlabelled AI output | Closed | related to #332 |
| #373 | Close the real gaps in the Storybook guide checklist | Open | related to #308 |
| #376 | PR-only merges to main: stop a red commit reaching production | Open | related to #131 |
