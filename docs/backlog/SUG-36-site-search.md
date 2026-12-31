---
**Epic:** SUG-36 — Site-wide content search and answer surface
**Issue:** [#39](https://github.com/bex-sugartown/sugartown/issues/39)
**Status:** Done
**Priority:** High
**Merge strategy:** (a) Merge-as-you-go — each phase merges into `next` through its own PR
**Visual:** yes
**Vspec:** `docs/shipped/ST-195-answer-surface-phase-0-vspec.vspec.html` (#195, approved 2026-12-31)
**Aligned:** 2026-12-31
---

# SUG-36 — Site-wide content search and answer surface

One place on the site where a reader types a word or a question and gets matching content, and later a cited answer.

## Decision: one surface (2026-12-31)

**Search and "ask the content a question" are one surface, built by this epic.** Bex decided this on 2026-12-31. It settles Open Decision 5 in `docs/briefs/north-star-ontology-second-brain-prd.md`. The cost, accepted with the decision: search waits for #194 and #195.

| Issue | Owns |
|---|---|
| #194 | Choosing the retrieval method, for ranked search results as well as answers |
| #195 | The approved vspec for the whole surface: entry point, results, answer |
| **#39 (this epic)** | Building the surface and the search results in it |
| #196 | The answer layer that fills the answer region |

## Model & Mode [REQUIRED]

`/model sonnet`. The two ambiguous choices, retrieval method and layout, are settled by #194 and #195 before this epic starts.

## Background [REQUIRED]

The site has no site-wide search. A reader can browse archives, follow taxonomy links, or use one of two narrower tools:

| Existing tool | Where | What it does | What it leaves out |
|---|---|---|---|
| Archive filters | `/library` and the archives, `apps/web/src/pages/ArchivePage.jsx` | Filters articles, nodes, case studies and release notes by facet | No text input; no glossary, pages, tools or tags |
| Find in graph (#612) | `/knowledge-graph`, `FindInGraph` in `apps/web/src/pages/SiteGraphPage.jsx` | Matches names of projects, categories, articles, case studies and nodes | Matches names only, and only on that page |

Existing pieces this epic builds on:

- `apps/web/src/lib/contentTypes.js`: the one registry of routed types, labels and URL namespaces
- `getCanonicalPath()` in `apps/web/src/lib/routes.js`: the only place result URLs come from
- `Input` with `type="search"`, `Field` and `Accordion` in `packages/design-system`, already used together by `FindInGraph`
- `MIN_INDEXABLE_ITEMS` in `apps/web/src/lib/indexability.js`: the rule that marks thin taxonomy pages `noindex`

### Published content, measured 2026-12-31

Counted from the public Sanity API, dataset `production`, documents with a slug. 367 in total.

| Type | Count | Display field | Summary field |
|---|---|---|---|
| glossaryTerm | 96 | `term` | `definition` (Portable Text) |
| tag | 63 | `name` | `description` (2 of 63) |
| tool | 63 | `name` | `description` (50 of 63) |
| node | 53 | `title` | `excerpt` (51 of 53) |
| releaseNote | 27 | `title` | `summary` |
| article | 19 | `title` | `excerpt` |
| category | 14 | `name` | `description` (11 of 14) |
| page | 11 | `title` | none |
| caseStudy | 8 | `title` | `excerpt` |
| project | 7 | `name` | `description` (6 of 7) |
| series | 5 | `title` | `description` (3 of 5) |
| person | 1 | `name` | `headline` |

A result with an empty summary field shows its name and type only. The vspec must cover that case.

Index size, as gzipped JSON of the same query results:

| Index | Documents | Gzipped |
|---|---|---|
| Articles, nodes, case studies | 80 | 16 KB |
| All 12 types | 367 | 41 KB |
| Articles, nodes, case studies with full body text | 80 | 130 KB |

## Objective [REQUIRED]

After this epic a reader can open search from any page, type a word, and reach any published article, node, case study, release note, page, glossary term, series or taxonomy page. The same surface holds a region for cited answers, filled when #196 is ready.

- **Data layer:** no Sanity schema change.
- **Query layer:** one new GROQ query that builds the search index across the 12 types above.
- **Render layer:** a header entry point, a `/search` page, and an answer region, all as drawn in the #195 vspec.

## Scope [REQUIRED]

Every item names its phase.

- [x] Search index query over all 12 types, mapping `title`, `name` and `term` to one display field, and reading `projects[]->name` (not `project`, which no document uses) (Phase 1)
- [x] Index leaves out drafts, documents set to `noIndex`, and taxonomy or series pages the site already marks `noindex` as thin, using the same rule as the sitemap (Phase 1)
- [x] Search engine MiniSearch over names and summaries, as #194 found (23 of 25 test searches, 34 KB), loaded on first use and never in the entry bundle (Phase 1)
- [x] `/search` page: results from `?q=`, grouped by type, with loading, no-query, no-results and error states (Phase 1)
- [x] Route registration: `<Route path="/search">` before `/:slug` in `App.jsx`, a path constant in `routes.js`, and `search` added to `RESERVED_ROOT_SEGMENTS` (Phase 1)
- [x] `/search` is `noindex` and stays out of `sitemap.xml` (Phase 1)
- [x] Smoke test: a known term finds its document; a nonsense term shows the no-results state (Phase 1)
- [x] DS `List` takes an optional `summary` on each item, and its contract says so (Phase 1)
- [x] A citation number inside a Callout keeps its own colour, 6.12:1 in light instead of 3.62:1 (Phase 1)
- [x] Header search button at every width; on phones the theme button shows in the menu only (Phase 2)
- [x] Keyboard behaviour as the vspec states; no overlay or suggestions list (Phase 2)
- [x] Search events sent to analytics only when consent is granted, following `apps/web/src/lib/trackCtaClick.js` (Phase 2)
- [x] Answer region connected to the #196 layer, with search results as the fallback when it is off or returns "not covered" (Phase 3)

## Phases [REQUIRED]

| Phase | What ships at the end of it | Gate | Done |
|---|---|---|---|
| 0 | Nothing here. #195 delivers the vspec | Bex signs off the #195 vspec | [x] 2026-12-31 |
| 1 | `/search` returns results for all 12 types | none | [x] 2026-12-31 |
| 2 | Search opens from the header on every page | none | [x] 2026-12-31 |
| 3 | Cited answers appear above the results | #196 is `Done` | [x] 2026-12-31, switched off |

Phases 1 and 2 did not wait for #196, and shipped in one PR: the header button is what makes the page reachable.

## Phases 1 and 2: build record (2026-12-31)

| Item | Result | Measured by |
|---|---|---|
| Search quality | 23 of 25 test searches in the top 5, as in #194 | the #194 search set, run on `siteSearch.js` |
| Index | 366 documents, about 41.5 KB gzipped, 297 pages listed, each found by its own name | script over published content |
| Result addresses | every one is in the sitemap | same script, against `build-sitemap.js` output |
| Entry bundle | 191,260 of 216,272 bytes | `pnpm check:bundle` |

### Design against build, measured 2026-12-31

`monorepo` searched in the vspec prototype and in the built page, light and dark, 1360px and 375px. 17 computed style properties on 12 elements each, 204 values a view, read in Playwright.

| Element | Result |
|---|---|
| Title, label, input, status line, group heading and count, row, row title, row summary, header search button: type, colour, spacing, borders | Match, 0 differences in all 4 views |
| Row height, 1360px | 0.7px taller in the build (96.3 against 95.6) |
| Results height, 375px | 80px shorter in the build: the prototype sits in a frame 34px narrower, so its text wraps more |
| Hover and focus transitions, no-results and error states | Not in this comparison. The no-results and error states pass the Storybook and page accessibility checks |

The design-reviewer agent's own report is not used: its page never loaded results, because Sanity rejects requests from the port it used (4187).

- **Sitemap fix included.** Two articles whose canonical URL is on sugartown.io were missing from the sitemap. Search and the sitemap now share one rule, `isIndexable` in `indexability.js`, and both articles are listed.
- **Code review:** 2 findings, 2 fixed, 0 declined.
- **Visual QA: pending ship.** Look at `/search`, `/search?q=monorepo` and `/search?q=zzzzqq`, plus the header on any page, at desktop and phone width in both themes.
- **Friction line:** the small-word rule split a question on spaces while the search library also split on punctuation, so "what's" got through until the review caught it.

## Phase 3: build record (2026-12-31)

The answer panel is built and hidden. It appears when the site is built with `SITE_ANSWERS_KEY` set, which is #667. Vite passes only yes or no to the browser, never the key.

| Item | Result | Measured by |
|---|---|---|
| Answers off (what ships) | No Ask button, no panel, no request on Enter; results render | `pnpm test:smoke`, 124 passed, 3 answer tests skipped |
| Answers on | Ask sends once; citations keep their focus; editing removes the answer; an error can be asked again; a late answer to an edited question never shows | `SITE_ANSWERS_KEY=test pnpm test:smoke search`, 8 passed, with a stand-in reply |
| Accessibility | 48 of 48 for Search, Citation and Callout stories, both themes | `vitest run` in `apps/storybook` |

### Design against build, phase 3

The four answer states in the vspec prototype and the built page, both themes, 1360px and 375px: 16 views, 18 computed style properties an element, read in Playwright with the same text.

| Element | Result |
|---|---|
| Panel, label, answer text, citation numbers, source links, last line, Ask button, box label | Match, 0 differences at 1360px |
| Loading lines | Match in height and spacing; the 8px is a gap in the build and a margin in the design |
| Panel height, 375px | Shorter in the build: the prototype frame is 34px narrower, so its text wraps more |
| Hover and focus transitions | Unverified |

Two drifts were found and fixed: source links in the panel took the Callout pink (3.62:1 in light), and the loading lines had no space between them.

<!-- Chromatic: pending -->

## User Story Decomposition

The epic has more than 5 Scope items, so each one names its phase above. No sub-issues are filed.

## Open questions

All three recommendations were accepted with the #195 vspec, 2026-12-31.

| # | Question | Recommendation |
|---|---|---|
| 1 | How does the index stay current? A file made at build time misses anything published since the last deploy | Fetch the index from Sanity when search first opens. At 41 KB it is small, and it is never out of date |
| 2 | Does search include body text? | Not at first. It makes the index about eight times larger for articles, nodes and case studies |
| 3 | Should Find in graph stay separate? | Yes. It selects a dot on the graph; site search opens a page |

## Dependencies

| Item | Kind |
|---|---|
| #194 retrieval prototype | Met 2026-12-31: in-browser index of names and summaries |
| #195 surface vspec | Met 2026-12-31 |
| #196 answer layer | **Blocks Phase 3 only** |
| Glossary (SUG-35) | Met: 96 terms published |

## Related issues

| Issue | Why it matters here |
|---|---|
| #37 (SUG-18) | The Studio field `showSearchBox` on archive pages does nothing on the site. If #37 connects it, it should use the same matching rules as this epic |
| #384 | Lists taxonomy pages with no content. The thin-page rule in Scope keeps them out of results |
| #41 (SUG-51) | Page nesting changes page URLs. Results use `getCanonicalPath()`, so the change reaches them if #41 updates that function |
| #612 | Find in graph: the existing search input, grouped list and Escape behaviour to match |

## Acceptance Criteria [REQUIRED]

- [x] One known document of each of the 12 types is found by its exact display name
- [x] The index holds 0 drafts and 0 documents that the sitemap rule excludes, measured by script, date recorded
- [x] A result for a document with projects shows the project name
- [x] Every result URL comes from `getCanonicalPath()`; `pnpm validate:urls` passes
- [x] A page document with the slug `search` is reported by `pnpm validate:urls`
- [x] `/search` answers 200, carries `noindex`, and is absent from `sitemap.xml`
- [x] `pnpm check:bundle` passes with the budget unchanged
- [x] The index is at most 100 KB gzipped, and is not requested until search is first used
- [x] Every action works by keyboard alone, and the result count is announced to screen readers; axe reports 0 violations on `/search`
- [x] With analytics consent declined, a search sends no event
- [x] With the answer layer off, results still render and no partial answer appears
- [x] Vspec-to-build comparison table has no unexplained Drift or Missing row

## Human QA Walkthrough — example local pages

Refresh this table from `apps/web/src/App.jsx` at activation. The header is on every page, so one page of each kind is a check that nothing else moved.

| Page type | Example local URL | Expected result |
|---|---|---|
| Search, no query | `http://localhost:5173/search` | Input and prompt text, no results |
| Search, with query | `http://localhost:5173/search?q=monorepo` | Results grouped by type |
| Search, no match | `http://localhost:5173/search?q=zzzzqq` | No-results state |
| Home | `http://localhost:5173/` | Entry point in the header; rest unchanged |
| Archive | `http://localhost:5173/library` | Entry point in the header; filters unchanged |
| Graph | `http://localhost:5173/knowledge-graph` | Entry point in the header; Find in graph unchanged |

Check each at desktop and phone width, in light and dark themes.

## Technical notes

- **Routing:** `apps/web/scripts/build-route-manifest.mjs` reads static routes from `App.jsx`, so `/search` gets a real 200 with no extra step.
- **Sitemap:** the `STATIC_ROUTES` list lives in `apps/web/scripts/build-sitemap.js`. Do not add `/search` to it.
- **JavaScript:** `/search` needs JavaScript. Without it, readers use the archives and `/sitemap`.
- **Accessibility:** the `search` role goes on the form, not on the input. No combobox or listbox exists in the repo today, so quick results would be a new pattern and need the component choice audit in `.claude/rules/react.md`.
- **Header:** `Header.jsx` holds the logo, navigation, CTA, theme toggle and menu button. The vspec must show the entry point fitting beside them.
- **Schema changes:** none. **Content Write Gate:** does not fire.

## Non-Goals [REQUIRED]

- Choosing the retrieval method (#194) or designing the surface (#195)
- Building the answer layer (#196)
- Search inside Sanity Studio, which has its own
- Connecting `showSearchBox` on archive pages (#37)
- Replacing archive filters or Find in graph
- Any Sanity schema change

## History

The first version of this doc, dated 2026-03-26, recommended Fuse.js with a build-time index as a separate feature. The full text is in git: `git show 0351410e:docs/backlog/SUG-36-site-search.md`.

---

## Close-out review

| **Collaboration** | 32h 14m active across 14 days, 2026-11-06 to 2026-12-31 · 308 messages from Bex · measured 2026-12-31 by `pnpm collab:time 39` |
|---|---|

Phases 1 and 2: `Reviewed: code-review medium 778ae03d^..HEAD; found 2, fixed 2, declined 0`
Phase 3: `Reviewed: code-review medium 008cdcbb^..008cdcbb; found 1, fixed 1, declined 0`

Visual QA: pending ship. Chromatic: pending ship. Schema and data pipeline steps: not applicable. The vspec stays with #195.

### Acceptance criteria

All met; the evidence is in the build records above. "With the answer layer off" is met by the page test of the same name.

### What didn't work

- The design-reviewer agent reported a comparison it had not seen rendered, because Sanity rejects the port it used. Its report was dropped and the comparison was measured again.
- Comparing the panel at first left the mouse on the Ask button, which showed its hover colour as a drift.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Key, full live test, privacy text, and the line under glossary and list answers | implementation | #667 |

### Friction line

A link colour from the Callout reached the citations inside it twice: the number in phase 1, the source links in phase 3.

---

## Post-ship checks

- [ ] person: search from the header on a phone and a desktop, in both themes
- [ ] No Ask button on `https://sugartown.io/search`
- [ ] `curl -s https://sugartown.io/sitemap.xml | grep -c '/search<'` prints 0
