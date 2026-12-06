# Release Notes — v0.42.0

**Date:** 2026-12-06
**Scope:** Sugartown monorepo (apps/web, apps/studio, packages/design-system, apps/storybook, Sanity production data, CI and tooling)

---

## What this release is

The numbers Sugartown publishes about itself are now measured, dated and scoped, and a new Code health section reports how the code is reviewed and kept. Every issue and every ship now gets a code review, and CI enforces a bundle budget and a vulnerability ceiling. Alongside that: AI image stamping in Studio, a TL;DR field, archive sorting, region-aware analytics, and accessibility fixes. It aggregates everything since v0.41.0.

---

## What changed

### Published stats you can check (#309, ST-316)

The /platform stats used to mix real data with fallbacks. Speed tiles showed a May 2026 snapshot and an invented field-data baseline under a "Live data" label, Desktop borrowed mobile scores, and the vulnerability count covered the whole monorepo (428) rather than what the site ships. Now the speed tiles show lab LCP, CLS and TBT from the daily Lighthouse run, Desktop shows only its own run, vulnerabilities count the site's production dependencies (30), epics shipped counts epic docs only (119), and the release diagram shows the 5 gates that exist. Each stat row says when it was measured.

/platform/governance gains a Code health section: review coverage and findings since the review step began, unit test files, smoke specs, high and critical vulnerabilities, the entry bundle against its budget, and knip's unused-code count. Each figure carries its own date. A figure with no measurement yet says "Not measured yet" and links the issue that will supply it. The shared Grid no longer overflows beside the Platform sidebar at mid widths.

### Review and CI budgets (#313, #314, #319)

Every issue is reviewed with `/code-review` when it reaches Done, and every ship reviews its whole batch before the push. Each review is recorded as a `Reviewed:` commit trailer, and `pnpm check:reviewed <range>` lists code commits no review covers. This release's own ship review found 3 problems in the new tooling and fixed all 3.

CI now fails when the entry bundle grows past its budget (201.1 KB gzipped against 211.2 KB) or a high or critical vulnerability reaches the site's production dependencies (now 0, after upgrading react-router and lodash-es). knip reports unused code; it is advisory until 2027-01-04, then fails on findings not in its baseline. A cleanup took knip's count from 196 to 95 and removed 37 dead files, including an old copy of the Studio schemas and five unused components. Dependabot opens one grouped update a month.

### AI image stamping and image checks (#204, #284, #303)

Switching AI-Generated on for an image in Studio now asks to confirm. A Sanity Function then stamps the image on the draft: a visible IBM Plex Mono mark in the pixels and IPTC metadata in the file. All 42 AI images on the site were stamped and published (81 of 81 copies pass `stamp.py --verify`).

`validate:content` checks every image's alt text and caption against the AI image rules, and a ship stops on a live image with no alt text. It also runs to the end again: it had crashed reading the AI tool list from a file #204 moved.

### Writing and Studio (#292, #306, ST-275)

Articles, nodes, case studies and pages have a TL;DR field, shown as one labelled block after the metadata card by a new Inset component. Inset replaces the design system's Blockquote, the one breaking change in this release. 25 existing TL;DRs moved into the field as drafts. Studio lists show the hero heading where it differs from the title, search titles cut on a whole word within 60 characters, and the TL;DR warns above 400 characters; 67 documents were republished with these cleaned up.

Every archive (/library, /nodes, /articles, /case-studies, /releases) has a Sort by control for Published, Updated or Alphabetical, kept in the URL so a sorted view can be shared. Cards show a PUB or UPD date.

### Accessibility (#246, #267, #270, #271, #272, #307, #189)

/platform/governance passes colour contrast in both themes (axe 0 nodes, was 19 light and 25 dark), and its roadmap scrolls by keyboard. Wide tables anywhere on the site become a named, focusable region while they overflow, so they scroll by keyboard too. The design system's pink text, Callout, Card, CodeBlock, Swatch and Chip labels meet 4.5:1, and Storybook's a11y gate runs with no `todo` entries left (780 of 780). Hover effects apply only on devices that can hover, so a tap on a phone no longer leaves a card lifted. The axe gate now covers /platform and /platform/governance.

### Analytics and site details (#293, SUG-177, #282)

Google Analytics counts visitors outside the EU, EEA, UK and Switzerland by default, with "Cookie settings" as the opt-out. Inside those regions the banner still asks first, and a visitor who accepts after moving to another page keeps the campaign from the link they arrived on. Footer, ledger and list dividers follow three line tiers, so dividers that were invisible on the page canvas now show, and glossary term pages gain an AI Attribution row. The /platform design system card names the font the site ships.

### Content (#119, #116, #305)

"Seven Steps I Run Before Choosing a Composable Platform" is live, with five new glossary terms (TCO, POC, PIM, RFP, MVP) and a PXM architecture diagram on the PIM term. The AI Illustration Review node is live. The table authoring article has a December 2026 update.

### Process and docs (#287, #288, #218, #281, #283, #277, #226, #171, ST-177)

A status claim in content, docs or commits now names the check that produced it. `/st-red-pen` reads the rendered page cold and treats ✅ and "approved" as claims to check (eval: 9 of 9, was 3 of 9). `collab-time --check` reports a stored collaboration-time figure that has drifted. Vspecs live in numbered drafts folders. Three unread legacy token files and a stale axe allowlist entry are removed, CLAUDE.md and the AI ethics brief are corrected, and a sourced CMS comparison board (AEM, Contentful, Storyblok, Sanity; 132 claim rows) exists but is not published.

---

## Not in this release

- No Chromatic visual comparison ran for this batch: the snapshot quota was used up (build 125). #271, #272 and #307 are tracked in #312; #292, #309, #314 and ST-316 are also marked Chromatic pending.
- The Desktop Lighthouse tab, the live Entry bundle tile and the Unused code figure fill in after the first daily stats run on this code (06:00 UTC).
- Real-user Core Web Vitals from the site's own visitors are not collected (#310).
- /platform overview cards still show a wrong token count, block-type count and tool chip (#311).
- The entry bundle still loads stats.json on every page (#317) and react-router's development build (#318).
- Image-rule warnings are listed, not cleared: 84 across 147 images in today's `validate:content` run (#295).
- The /library grid and list views are not in the axe gate (#276).
- Glossary term lead definitions render as a quotation (#304).
- The Blu-nami Congress article is not published; only its `collab-time --check` tooling shipped (#218).
- Sanity drafts awaiting a human publish: the 25 moved TL;DRs (#292) and a newer draft of the composable-platform article (#119).

---

## Validator state at release

Run 2026-12-06 during the ship of `12185163`:

- `pnpm validate:tokens` and `validate:tokens:strict`: all 644 `var(--st-*)` references resolve; no raw fallbacks or hard-coded colours.
- `pnpm validate:style-mirror`: all enforced mirrors byte-identical.
- `pnpm validate:states`: 6 gaps, all allowlisted.
- `pnpm lint`: 0 errors (19 warnings).
- `pnpm validate:content`: exit 0, 0 errors, 207 warnings (84 from the image check across 147 images).
- `pnpm validate:liveness-probes`: 0 gates inert.
- `pnpm check:reviewed origin/main..HEAD`: 10 of 10 code commits reviewed.
- CI run 47673076783 on `12185163`: success, including Entry bundle budget, Vulnerability ceiling and Unused code (knip).
- Chromatic build 125: published, not compared (snapshot quota used up).

---

## Issues in this release

| ID | Title | State |
|---|---|---|
| #116 | Node: AI Illustration Review: red-pen pass and image metadata before publish | Closed |
| #119 | Article: Seven Steps I Run Before Choosing a Composable Platform: red-pen, diagram, hero image before publish | Closed |
| #171 | Remaining token text pairs under 4.5:1: text-brand on the dark surface, and text-muted and text-eyebrow in the legacy light theme | Closed |
| #177 (ST-177) | CMS platform comparison: AEM, Contentful, Sanity | Closed |
| #189 | Axe and link coverage for platform pages and /about | Closed |
| #204 | AI image stamping: automatic on AI-Generated, with confirm, test first, then backfill | Closed |
| #218 | Article: Blu-nami Congress Needs a Product Manager for Its Roadmap | Open |
| #226 | Docs: Principle 13 still says no image is flagged or stamped | Closed |
| #246 | Storybook stories fail color-contrast in 49 story files (the #50 gate's todo list) | Closed |
| #267 | Hover rules stick on touch: put hover effects behind (hover: hover) | Closed |
| #270 | Production colour tokens fail color-contrast: pink text and fills, Callout, Card, CodeBlock, Swatch | Closed |
| #271 | a11y: /platform/governance fails colour contrast in both themes | Closed |
| #272 | a11y: governance roadmap scroll region has no keyboard access | Closed |
| #275 (ST-275) | Sort control for archive pages | Closed |
| #277 | CLAUDE.md header names fonts the site does not ship | Closed |
| #281 | vspec rules: allow a vspec inside a numbered drafts folder | Closed |
| #282 | Old font names on /platform, in PRD v3.0 and the FilterBar README | Closed |
| #283 | Remove unread legacy token JSON in apps/web/src/design-system/tokens/ | Closed |
| #284 | validate:content image check: no published image without alt text or with an unflagged AI tool | Closed |
| #287 | Content status claims (Pass, approved) must cite the check that produced them | Closed |
| #288 | /st-red-pen: add a Cold open row to the structure score | Closed |
| #292 | TL;DR and intro content: industry audit and unified pattern | Closed |
| #293 | Recover campaign tracking under cookie consent | Closed |
| #303 | validate:content crashes: image rules read the AI tool list from the wrong file | Closed |
| #305 | Article: update table authoring piece with Sanity native tables test | Closed |
| #306 | Title, hero and TL;DR normalisation: Studio preview, search title, 400-char TL;DR | Closed |
| #307 | a11y: design-system registry fails contrast on retired rows and has a keyboard-inaccessible scroll region | Closed |
| #309 | Platform pages: stat accuracy audit and fixes (vulns, Lighthouse desktop, CWV tiles, gate count) | Closed |
| #313 | Code review at Done and at ship: /code-review on every issue range and every ship batch | Closed |
| #314 | CI budgets: bundle size, unused code, a high-vulnerability ceiling, monthly grouped upgrades | Closed |
| #316 (ST-316) | Code health on /platform/governance | Closed |
| #319 | knip cleanup: config gaps, dead files and package declarations | Closed |
| SUG-177 | List component audit: surface all site list patterns for DS List integration | Shipped (legacy ID) |

---

## Related issues

| ID | Title | State | Relation |
|---|---|---|---|
| #50 | SUG-161: Storybook testing infrastructure: interaction tests, a11y CI gate, Vitest | Closed | related to #246 |
| #149 | Re-run #145 GA4 verification: Explore dimensions and consent-denied check | Open | related to #293 |
| #166 | Axe and link-check coverage for case study, node and glossary pages (light theme) | Closed | related to #171, #189 |
| #220 | Article: Platforms are adjacent, and the JD keyword filter does not know it | Open | related to #177 |
| #225 | Content: AI image with brand names in its pixels is live on two articles, unlabelled | Closed | related to #116, #226 |
| #252 | Extend the interaction state contract to links, rows, disclosures and form fields | Closed | related to #267 |
| #262 | DS pressed state disappears in forced-colors mode, and hover sticks on touch | Closed | related to #267 |
| #276 | Add /library grid and list views to the axe accessibility gate | Open | related to #275 |
| #278 | Daily cookie-free visitor count: Netlify log count with drop alert | Open | related to #293 |
| #279 | PIM platform comparison | Open | related to #177 |
| #280 | DAM platform comparison | Open | related to #177 |
| #285 | AI image re-audit script: re-check live images when an image rule changes | Closed | related to #116 |
| #286 | Write pipeline: ask whether the process a piece announces exists before drafting it | Open | related to #116 |
| #289 | Live captions on the showcase page and the iCloud article do not name the AI tool | Open | related to #116 |
| #290 | /ai-ethics page: decide whether Principle 13 states the caption rule | Open | related to #116 |
| #291 | Followability walkthrough scope omits docs/write-pipeline-prompt.md and docs/ai/ai-generated-images.md | Open | related to #116 |
| #294 | Run the edge-function tests in test:unit | Open | related to #293 |
| #295 | Image rules: clear 109 warnings and map where each requirement is checked | Open | related to #284, #293 |
| #296 | Mini brief: one issue body for a rule rollout (frame, rule, check, audit) | Open | related to #116 |
| #297 | Write pipeline: read the last post-mortem's Status column before a new round | Open | related to #116, #287 |
| #299 | Start review: list the stored shape of every type the Scope touches | Open | related to #204 |
| #300 | stamp-ai-image Function: decide on its package-lock.json | Open | related to #204 |
| #301 | Delete the unused Menlo-marked AI image copies | Open | related to #204 |
| #302 | Studio: warn when AI image stamped copies are stale | Open | related to #204 |
| #304 | Glossary term lead definition renders as a quotation | Open | related to #292 |
| #310 | Real-user Core Web Vitals from sugartown.io's own visitors (web-vitals beacon) | Open | follow-up filed by #309 |
| #311 | /platform overview cards: correct token count, block-type count and Linear tool chip | Open | follow-up filed by #309 |
| #312 | Run Chromatic for #271, #272, #307 after credits renew; add a wide TableWrap story case | Open | related to #271, #272, #307 |
| #317 | Load stats.json only on the pages that read it | Open | related to #314 |
| #318 | Bundle react-router's production build, not its development build | Open | related to #314 |
| #320 | Red-pen strictness dial: what counts as a claim, and the bar before a Sanity sync | Open | related to #119 |
