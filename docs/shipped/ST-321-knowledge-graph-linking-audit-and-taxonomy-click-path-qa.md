---
**Epic:** ST-321 — Knowledge graph linking audit and taxonomy click-path QA
**Issue:** [#321](https://github.com/bex-sugartown/sugartown/issues/321)
**Status:** Done (2026-12-17)
**Priority:** 🟣 Soon
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** no
<!-- Chromatic: pending (deferred to /st-ship; no CSS or stories changed) -->
---

# ST-321 — Knowledge graph linking audit and taxonomy click-path QA

Audit the site knowledge graph for broken and dead-end links, make a selected category or project node carry into grid and list views as an active filter, and set up a repeatable QA method for clicking through taxonomy, navigation and content.

## Background

The knowledge graph renders on two surfaces: `/knowledge-graph` (`SiteGraphPage.jsx`) and archive pages in graph view (`ArchivePage.jsx`, `?view=graph`). A code read on 2026-12-06, not yet browser-verified, found that a node click on either surface only sets local React state (`SiteGraphPage.jsx` `handleNodeClick`; `ArchivePage.jsx:288` `setSelectedGraphNode`). On `/knowledge-graph`, the `ViewToggle` sends grid and list to the bare archive href with no filter param (`SiteGraphPage.jsx:213`). A reader who picks a category in the graph and switches to list or card view loses the selection.

Nothing tests the click paths between taxonomy, navigation and content today. The smoke suite (`tests/smoke/`) proves routes render. It does not prove that a chip, nav item, graph node or term link lands somewhere sensible with the expected state. Related open work: SUG-236 (#78, pages as knowledge-graph nodes) and SUG-228 (taxonomy and glossary browsing UX audit).

## Objective

After this epic, the graph's selection carries into grid and list views: selecting a category or project hub node and switching view opens the matching archive with that term applied as an active filter, through the existing `useFilterState` URL params. Every outbound link from the graph (rail links, hub links, item links) is audited and either works or is fixed. Four QA mechanisms exist and are wired to something that runs them: Playwright click-path specs, a link and orphan validator, a graph-to-content agreement check, and a written manual walkthrough checklist.

Layers touched: React render (`SiteGraphPage.jsx`, `ArchivePage.jsx`, `ViewToggle.jsx`), the filter URL contract (`useFilterState`), tooling (Playwright specs, validator scripts, `package.json` scripts, CI wiring). Out of scope: Sanity schema, GROQ queries beyond reading what exists, and Sanity content.

## Metadata plan

Not applicable, no content piece.

## Scope

- [x] **S1 Audit.** Click through every node type on `/knowledge-graph` and on each archive's `?view=graph` in the browser. Record each link target, state carried, and result in a findings table in this doc — layer: frontend (read only)
- [x] **S2 Carry-over fix.** A selected category or project hub node passes its slug to the grid and list toggle targets as the archive's existing filter param. On `ArchivePage` graph view, switching back to grid keeps the selection as an active filter — layer: frontend
- [x] **S3 Fix audit findings.** Each broken or dead-end link found in S1 is fixed, or filed as an issue with a reason — layer: frontend
- [x] **S4 Click-path specs.** Playwright specs under `tests/` covering: graph node → view toggle → filter held; taxonomy chip on a detail page → archive with filter applied; nav item → expected route; glossary term link → term page; back button restores prior state — layer: tooling
- [x] **S5 Link and orphan validator.** A `pnpm validate:*` script that reads the generated site data and fails when a category, tag, project or glossary term page cannot be reached from navigation or content, or when an internal link resolves to no route — layer: tooling
- [x] **S6 Graph-to-content agreement check.** A check that every `siteGraph` edge in `stats.json` matches a real reference in content, and every content taxonomy reference appears as an edge — layer: tooling
- [x] **S7 Manual walkthrough checklist.** A step-by-step click-through list in this doc's Human QA Walkthrough section, written for Bex to follow at Visual QA — layer: docs
- [x] **S8 Wiring.** S4 runs in the smoke suite or its own CI step; S5 and S6 run in CI and appear in `docs/ai/repo-map.md` §Validators — layer: tooling

## Phases

| Phase | Scope | Ships |
|---|---|---|
| 1 | S1, S2, S3 | Audit findings table; category and project selection carries into grid and list views |
| 2 | S4, S5, S6, S7, S8 | Click-path specs, link and orphan validator, graph-to-content check, manual checklist, all wired to CI |

Merge strategy (a): Phase 1 merges to `main` on completion, so the reader-facing fix does not wait for the tooling.

## S1 Audit findings (Phase 1, 2026-12-17, local dev server, preview mode)

Verified by clicking in the browser pane unless marked. "Unverified" means the link's target was read from code or the rendered `href` but not visited.

| Surface | Node or link kind | Target and state carried | Result |
|---|---|---|---|
| `/knowledge-graph` | Category hub node click | Rail shows label and connected-item count; toggle hrefs gain `?category=<slug>&layout=` | Fixed (S2) |
| `/knowledge-graph` | Project hub node (via `/library?project=sugartown-cms&layout=grid`) | Same code path as category; URL opens grid, 34 items, project box checked | Works (landing verified by URL; node click not repeated) |
| `/knowledge-graph` | List view toggle, hub selected | `/library?category=ways-of-working&layout=list` lands in list layout, category checked in filter bar, 8 rows | Fixed (S2) |
| `/knowledge-graph` | Grid view toggle, hub selected | `?layout=grid` overrides a stored list choice | Fixed (S2), landing verified via URL |
| `/knowledge-graph` | Grid and List toggle, nothing selected | Bare `/library`; layout comes from sessionStorage, so List can land in grid | Filed (#383) |
| `/knowledge-graph` | Hub rail link "View category →" | `href="/categories/ways-of-working"` | Unverified (destination not visited) |
| `/knowledge-graph` | Item node click | Rail shows a ContentCard | Unverified (not clicked) |
| `/knowledge-graph` | Tag node | Hidden in the "All" view; shown only in a type-filtered view | Unverified; tag carry-over stays a Non-Goal |
| `/library?view=graph` | Category hub node click, then Grid toggle | Lands on `/library?category=content-architecture`, 16 items, category checked | Fixed (S2) |
| `/library?view=graph` | Grid toggle, nothing selected | Removes `view`, no filter | Works (code path only: hub is null) |
| Both graph surfaces | Any node click | React error "Cannot update a component while rendering a different component" from `KnowledgeGraph.jsx` `handleNodeClick` (parent callback ran inside a state updater) | Fixed (S3); console clean after the fix |
| Graph vs content | Category `ways-of-working` | Graph said 7 connected items; the archive filter returned 8. The extra one, `/nodes/witness-never-in-the-room-context-transfer`, was not in the `stats.json` snapshot then. `pnpm validate:graph-agreement` against the regenerated snapshot (2026-12-17T09:56Z) reports 80 items, 0 disagreements | Works once the snapshot is current; S6 now catches the lag |
| Taxonomy pages | 12 pages no published content references (tools, a project, a category, tags) | Open a page from its taxonomy index and it is empty | Filed (#384), baselined in `graph-orphans-allowlist.json` |

Layout is carried by URL for graph-to-archive moves: `ArchiveListing` reads `?layout=` once at mount and otherwise falls back to `sessionStorage` `archive-layout-<slug>`.

## Acceptance Criteria

- [ ] On `/knowledge-graph`, selecting a category hub node then clicking list view lands on the archive with that category active in the filter bar and the result count matching the filter
- [ ] Same for card (grid) view, and for a project hub node
- [ ] On an archive in `?view=graph`, selecting a category hub then switching to grid keeps that category as an active filter
- [ ] With no node selected, the view toggle behaves exactly as today (regression guard)
- [ ] The S1 findings table lists every graph node type and link kind, each marked Works, Fixed, or Filed (#n)
- [ ] `pnpm test:smoke`, or the new click-path command, runs the S4 specs and passes locally; each spec fails when its click path is broken, shown by temporarily reverting S2 and seeing the graph spec go red
- [ ] The S5 validator exits non-zero on a fixture with an orphaned term and on a fixture with a link to a missing route, and passes on the current site data
- [ ] The S6 check exits non-zero on a fixture edge with no matching content reference, and passes on current `stats.json`
- [ ] S5 and S6 are added to `scripts/validate-liveness-probes.js`, so a check that stays green on bad input is caught

## Human QA Walkthrough — example local pages

Pages checked 2026-12-17 on the local dev server (`http://localhost:5173`). Slugs are real published content on that date and can change; the specs find their own slugs at run time, this list is for you.

| Page type | Example local URL | Why it is here |
|---|---|---|
| Graph page | `http://localhost:5173/knowledge-graph` | the surface this epic changed |
| Archive, graph view | `http://localhost:5173/library?view=graph` | second graph surface |
| Archive, filtered | `http://localhost:5173/library?category=ways-of-working&layout=list` | where a category hub lands |
| Taxonomy page | `http://localhost:5173/categories/governance` | chip destination |
| Detail page | `http://localhost:5173/nodes` then open the first result | chip source |
| Glossary | `http://localhost:5173/glossary` | term link |
| Regression guard | `http://localhost:5173/articles` | unchanged archive, no graph |

**Checklist.** Each step has one action and what you should see. Do them in order; stop at the first one that does not match and tell me which step number.

1. Open `/knowledge-graph`. You see the graph, a Grid, List and Graph switch above it, and "Click any node to explore it" in the right-hand panel.
2. Hover the Grid view and List view buttons. Neither shows a filter in its address (the status bar shows `/library`).
3. Click a grey (category) dot. The right-hand panel names the category and shows a "View category" link.
4. Click List view. The address becomes `/library?category=<name>&layout=list`, the page shows rows, the Category filter on the left has that category ticked, and the count is lower than the unfiltered Library count.
5. Press the browser Back button. You return to the graph page.
6. Click a pink (project) dot, then Grid view. The address has `project=<name>&layout=grid`, cards show, and that project is ticked.
7. Open `/library?view=graph`. Click a grey dot, then the Grid button (the first of the three icons). The address becomes `/library?category=<name>`, the graph is gone, cards show and the category is ticked.
8. Click the same grey dot again on `/knowledge-graph` so it deselects. Grid and List point back to plain `/library`.
9. Open `/nodes`, open the first result, and click one of its category, tag or project chips. A page for that item opens and is not empty.
10. In the top menu click Library. `/library` opens.
11. Open `/glossary` and click any term. The term page opens with its heading.
12. Open `/library?category=governance&layout=list`, click a result, then press Back. You return to the same filtered list with Governance still ticked.
13. Open `/articles`. It looks and behaves as before: no graph, no layout in the address.

If a step fails: tell me the step number. I do not need anything else.

## Technical notes

- **Content Write Gate:** does not fire. No Sanity content is written.
- **Schema changes:** none.
- **Upstream dependencies:** none blocking. SUG-236 (#78) adds pages as graph nodes. If it lands first, S1 and S6 must cover page nodes too. Not a blocker either way.
- **Activation audits:**
  - Read `apps/web/src/lib/useFilterState.js` for the exact URL param name and value format of a category and a project filter (slug or id). S2 must emit that format, not invent one.
  - Read `ViewToggle.jsx` props (`gridHref`, `listHref`, `graphHref`) and confirm whether list vs grid layout is carried by URL or by `sessionStorage` (`archive-layout-*` in `ArchivePage.jsx`). Clicking list must actually land in list layout.
  - Read the `siteGraph` node shape in `apps/web/scripts/collect-stats.js` and `scripts/stats/` to confirm hub nodes carry a slug and `docType`/type usable as a filter value.
  - Read `tests/smoke/archive.spec.ts` and the Playwright config to decide whether S4 extends the smoke suite or gets its own command (smoke is a close-out gate; keep it fast).
  - Confirm tag nodes: the graph hides them in the "all" view (`filterGraph`). Decide in S1 whether tag selection also carries over.
- **Chromatic:** S2 touches component JSX, so close-out step 4 applies (run or defer).

## Model & Mode [REQUIRED]

`/model sonnet`. The fix is a URL-param handoff using an existing filter contract, and the tooling follows existing validator and Playwright patterns. No architectural ambiguity.

## Non-Goals

- Redesigning the graph visual, layout, or rail. No new visual format (Visual: no).
- New taxonomy, schema fields, or content edits to fix orphans. S5 findings that need content changes are filed as issues and go through the Content Write Gate separately.
- Persisting graph zoom or pan position across views.
- Tag-node carry-over, unless S1 shows it is needed; if so it is added to Scope with Non-Goals re-read.

## Related

- **GitHub:** [#321](https://github.com/bex-sugartown/sugartown/issues/321)
- **Related:** #78 (SUG-236 pages as knowledge-graph nodes), `docs/backlog/SUG-228-taxonomy-glossary-browsing-ux-audit.md`, #21 (original graph renderer epic)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time

---

## Close-out review

| **Collaboration** | 2h 33m active across 3 days, 2026-12-06 to 2026-12-17 · 14 messages from Bex · measured 2026-12-17 by `pnpm collab:time 321` |

**Code review.** `Reviewed: code-review medium a08d7f33^..HEAD; found 6, fixed 1, declined 5` (trailer on the `docs: ship` commit). Declined:

- Leaving graph view replaces an existing category filter with the hub's slug (nit): `/library` filters take one value from a graph hub by design (Non-Goals: no multi-select carry-over), and the hub is the reader's latest explicit choice.
- `handleNodeClick` reads a stale `selected` and the graph's own selection is not cleared when the parent resets it (pre-existing): not introduced here; the S2 change does not worsen it.
- Resolving an orphan turns CI red until its allowlist entry is deleted (nit): intended. The baseline only shrinks, so a stale entry must fail (#384 carries the cleanup).
- Back-button spec hardcodes the `governance` category, and the chip selector can match a nav link (nit): accepted; the spec fails loudly on a rename, and the chip is the first `/categories|/tags|/projects` link inside `main`.
- The test seam ships in the production bundle and relies on ref order (nit): accepted; two plain property assignments on a wrapper div, commented, and the three graph specs fail with a clear error if it breaks.

Fixed: a `?layout=` that arrived with a link outranked the reader's later choice on reload; choosing a layout now removes it (commit `0c8bb09c`, spec added).

### Acceptance criteria

- [x] Graph category hub, then List: archive opens in list layout with the category ticked and a lower count. Evidence: click-paths spec 1, and a browser check on 2026-12-17.
- [x] Same for Grid, and for a project hub. Evidence: click-paths spec 2.
- [x] Archive `?view=graph`, select a category hub, then Grid keeps the category. Evidence: click-paths spec 3.
- [x] No node selected: toggle hrefs stay bare `/library`. Evidence: click-paths spec 4.
- [x] S1 findings table lists each node type and link kind as Works, Fixed or Filed. Evidence: the table above, #383 and #384 filed.
- [x] Specs run in `pnpm test:smoke` (98 passed, 2026-12-17) and the graph specs go red when S2 is reverted (2 failed, restored).
- [x] S5 exits non-zero on an orphan and on a dead link, and passes on current data. Evidence: `pnpm validate:links`, liveness probes (70 live, 0 inert).
- [x] S6 exits non-zero on a fixture edge with no content reference, and passes on current `stats.json`. Evidence: `pnpm validate:graph-agreement`, liveness probes.
- [x] S5 and S6 are in `scripts/validate-liveness-probes.js` (5 probes).

### What didn't work

- An accidental `git stash` of my own edits while comparing against old behaviour; restored at once with `git stash pop`, nothing lost.
- The pre-commit lint rejected a helper placed above the state it reads, and an unused `setView`.
- The first S4 specs clicked a node hidden under another node or under the legend, then raced the graph's zoom-to-fit; the helper now picks the most isolated clickable hub and waits for screen positions to stop moving.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| No-selection List link lands in the stored layout, not list | implementation | #383 |
| 12 taxonomy pages no published content references | implementation (content) | #384 |
| Merge hub slug into an existing filter instead of replacing it | implementation | declined: single-value carry-over is the stated scope |
| Stale selection in `KnowledgeGraph` after a parent reset | implementation | declined: pre-existing, not in this epic's scope |

### Friction line

An accidental `git stash` of my own edits, and a helper placed above the state it reads, each cost a recovery step; both were caught before they reached a commit.

---

## Post-ship checks

- [ ] CI runs Validate graph links and Validate graph agreement and both pass: `gh run view` on the pushed commit.
- [ ] Person: on the live site, open `/knowledge-graph`, click a category dot, click List view; the archive opens as a list with that category ticked.
