---
**Epic:** ST-316 — Code health on /platform/governance
**Issue:** [#316](https://github.com/bex-sugartown/sugartown/issues/316)
**Status:** In Progress
**Priority:** 🟢 High
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Aligned:** 2026-12-04
**Visual:** yes
**Vspec:** `docs/drafts/ST-316/ST-316-code-health-on-platform-governance.vspec.html`
---

# ST-316 — Code health on /platform/governance

A `codeHealth` collector in the stats pipeline and a dated, scoped Code health section on `/platform/governance`, so the site reports how its own code is reviewed and kept, from figures the repo generates.

## Background

`/platform/governance` reports releases, roadmap, release process, site performance and vulnerabilities, but nothing about code review or code upkeep. On 2026-12-04 the repo had 428 commits since 2026-11-04 (111 feat/fix/refactor, `git log --since=2026-11-04`) and no pull request since 2026-05-13 (`gh pr list --state all`), with no correctness review step. #313 (Done 2026-12-04, commits `c8f8c005`, `2e64b680`) added that step and a `Reviewed:` commit trailer, read by `scripts/check-reviewed-trailer.js`. #314 adds a bundle budget and knip; #315 adds a package sweep with a `Sweep:` trailer. This epic makes those visible. Affected surfaces: `apps/web/scripts/stats/` (collectors), `apps/web/src/generated/stats.json`, `apps/web/src/pages/platform/GovernancePage.jsx`, `apps/web/src/components/PlatformLayout/PlatformSidebar.jsx`.

## Objective

After this epic, `stats.json` carries a `codeHealth` block generated from git history and the test files, and `/platform/governance` renders it as a Code health section with a measured date and a stated scope on every figure (the #309 standard). The collector and its reader ship together (CLAUDE.md §Building a mechanism, rule 1). Layers: tooling (collector, stats workflow), React render (one new section, one sidebar entry). Not in scope: Sanity schema, GROQ, content, any other page.

## Metadata plan

Not applicable, no content piece.

## Start audit

Run 2026-12-04.

- `check-epic-doc.js --drift`: one path named that does not exist, `apps/web/scripts/stats/code-health.js`. It is the file this epic creates; no fix.
- Rule files changed since the doc was filed: CLAUDE.md §Epic close-out sequence (step 1c) and `docs/ship-prompt.md` (step 2c), both by #313. The epic agrees with them; it reads their trailer.
- Rule 1 conflict: Phase 1 as filed shipped the collector with no reader. Fixed: Phase 0 vspec first, then collector and section in one phase (Bex, 2026-12-04).
- Review coverage counted from the last release tag would read 2 of 48 (`git log v0.41.0..HEAD`), because 46 code commits predate #313. Fixed: count from `c8f8c005`, labelled "since 2026-12-04" (Bex, 2026-12-04).
- Vulnerability trend: saved stats at earlier tags count the whole monorepo (376 at v0.40.0, `git show v0.40.0:apps/web/src/generated/stats.json`), the current figure counts site production dependencies (30). Fixed: current counts by severity only; trend moved to Non-Goals (Bex, 2026-12-04).
- `stats.yml` checks out with the default `fetch-depth: 1` and no tags, so git-based figures cannot be read there, and the Vite `buildStart` collector runs on whatever clone it is given. Fixed in Scope: `fetch-depth: 0` in `stats.yml`, and the collector reports stale on a shallow clone so the last-good fallback applies.

## Scope

- [ ] `apps/web/scripts/stats/code-health.js`, registered with the other network-style collectors in `collect-stats.js` so it gets the last-good fallback. Each figure carries `measuredAt` and `scope` — layer: tooling:
  - review coverage: feat/fix/refactor commits from `c8f8c005` to `HEAD` covered by a `Reviewed:` trailer, using `judgeCoverage` from `scripts/check-reviewed-trailer.js` (imported, not copied)
  - review findings in the same range: found, fixed, declined, summed from the trailers
  - production vulnerabilities by severity, read from the `security` collector output (no second audit)
  - unit test file count (tracked `*.test.*` and `*.spec.*` files outside `tests/smoke`) and smoke spec count (`tests/smoke/*.spec.*`)
  - entry bundle size, knip count: `null` with `pending: "#314"`
  - sweeps: `null` with `pending: "#315"`
- [ ] On a shallow clone (`git rev-parse --is-shallow-repository` is `true`) or when `c8f8c005` is not in history, the collector returns `{ stale: true }` — layer: tooling.
- [ ] `.github/workflows/stats.yml` checkout uses `fetch-depth: 0` — layer: tooling.
- [ ] Liveness probe: the collector's coverage figure reports an unreviewed commit on a fixture — layer: tooling.
- [ ] Phase 0 vspec for the Code health section and its sidebar entry, from `docs/conventions/vspec-template.html` — layer: design.
- [ ] Code health section on `GovernancePage.jsx` as §05, after `#site-performance`, built from `SectionLabel`, `Grid` + `StatCard` and the `sectionLede` measured line; later sections renumber §06 and §07 — layer: frontend.
- [ ] Pending figures render as "Not measured yet" with the issue number, never as a dash or 0 — layer: frontend.
- [ ] `PlatformSidebar.jsx` gains a "Code health" item under Governance, after "Site performance" — layer: frontend.
- [ ] `docs/conventions/stats-pipeline.md` documents the `codeHealth` block — layer: docs.
- [ ] DS `Grid`: the track minimum is capped at the container's share per column, so a fixed-column grid beside the Platform sidebar does not overflow between the 900px breakpoint and about 1100px. Found at Visual QA (1024px: 56px overflow in the top stats row and §05); fixed here on Bex's call, 2026-12-04 — layer: design system.

## Phases

| Phase | Scope items | Ships | Gate |
|---|---|---|---|
| 0 — Vspec | vspec, class naming table, component-reuse manifest, claim table | Nothing ships; sign-off only | **Bex signs off the vspec** |
| 1 — Collector and section | collector, shallow fallback, `stats.yml`, probe, section, pending rendering, sidebar entry, stats-pipeline doc, Grid overflow fix | Merged to `main` together, so the writer never ships without its reader | Visual QA approved |

## Acceptance Criteria

- [ ] `pnpm --filter web collect:stats` writes `stats.codeHealth` with every figure above, each carrying `measuredAt` and `scope`.
- [ ] With #314 and #315 not shipped, their figures are `null` with `pending`, and the page shows "Not measured yet (#314)" and "(#315)".
- [ ] On a shallow clone, the collector reports stale and `stats.json` keeps the last-good `codeHealth` (check: `git clone --depth 1` into a temp dir, run the collector).
- [ ] The liveness probe fails when the collector's fixture has its trailer stripped.
- [ ] Review coverage on the page equals `pnpm check:reviewed c8f8c005^..HEAD` on the same commit.
- [ ] The section passes axe in both themes (it is on the `/platform/governance` axe route already in the smoke suite).
- [ ] The sidebar "Code health" item highlights on scroll and on `#code-health` load, like the other Governance items.
- [ ] The governance-statistics red-pen claim table below has one row per rendered figure, Evidence naming the command.
- [ ] Visual QA approved against the vspec.

## Post-ship checks

- [ ] After the first daily stats run on `main`: `stats.codeHealth.stale` is not `true` and `measuredAt` is that run's date (person: open the `chore(stats)` commit, or the page's measured line).

## Component-Reuse Manifest

| Visual element | Existing component / shared class | Decision |
|---|---|---|
| Section shell | `styles.section` + `SectionLabel` (`PlatformHubPage.module.css`) | use |
| Figure tiles | `Grid spacing="0" accentTop` + `StatCard` | use |
| Measured date line | `styles.sectionLede` | use |
| Pending tile | `StatCard` with `value="Not measured yet"` and `sub` | use, no new class |
| Sidebar entry | `PlatformSidebar` `NAV_SECTIONS` item | use |

## Claim table (governance statistics gate)

Measured 2026-12-04 for the vspec prototype. At build, every figure comes from `stats.codeHealth`, and the page's measured line carries the run date.

| Rendered figure | Evidence (command) | Class |
|---|---|---|
| Review coverage, 100% (2 of 2) | `pnpm check:reviewed c8f8c005^..HEAD` | enforced-by-code |
| Review findings, 5 found, 5 fixed, 0 declined | `Reviewed:` trailer on `2e64b680` (`git log -1 --format=%B 2e64b680`) | measured |
| Unit test files, 12 | `git ls-files \| grep -E '\.(test\|spec)\.(js\|mjs\|cjs\|ts\|tsx\|jsx)$' \| grep -v '^tests/smoke/' \| wc -l` | measured |
| Smoke specs, 16 | `git ls-files 'tests/smoke/*.spec.*' \| wc -l` | measured |
| High + critical vulnerabilities 10; moderate 17; low 3 | `stats.security.vulnerabilities` from `apps/web/scripts/stats/security.js` (`pnpm audit`, apps/web production dependencies), fetched 2026-12-03 | measured |
| Entry bundle, unused code | none yet, #314 | roadmap (rendered "Not measured yet") |
| Code sweeps | none yet, #315 | roadmap (rendered "Not measured yet") |
| "since 2026-12-04" | `git log -1 --format=%cs c8f8c005` | measured |

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.

At minimum: `/platform/governance` (changed), `/platform` (shares `PlatformHubPage.module.css` and the sidebar, regression guard).

## Technical notes

- **Content Write Gate:** does not fire. No Sanity content.
- **Schema changes:** none.
- **Upstream dependencies:** #313 Done. #314 and #315 are not blocking; their figures render as pending.
- **Governance statistics gate:** fires. Every rendered figure is a published claim about the platform's own rigour and needs a measurement date and an Evidence cell naming its command.
- **Nav surface:** the sidebar entry reuses all six behaviours of the existing Governance items (active state, hash, scroll-spy via `ALL_HASH_IDS`, sticky, mobile drawer, click). The vspec annotates it as "same as Site performance".
- **Activation audits:** done in §Start audit. Still to read at Phase 1: `docs/conventions/stats-pipeline.md` before editing it.
- **Kill criterion:** if #314 and #315 are both closed unbuilt, remove their pending tiles rather than showing "Not measured yet" indefinitely.

## Model & Mode [REQUIRED]

`/model sonnet`. A collector in an established pipeline plus one section built from existing components; no architecture decisions.

## Non-Goals

- **A separate `/platform/code-health` page.** Decided 2026-12-04: a section on governance.
- **Vulnerability or coverage trends.** Earlier saved figures use a different scope (§Start audit). Revisit when three releases have been measured on the current scope.
- **Building the review step, budgets or sweep.** #313, #314, #315 own those.
- **Test coverage percentage.** Not wired anywhere yet; add when a coverage tool lands.

Scope ↔ Non-Goals checked 2026-12-04: no conflict.

## Related

- **GitHub:** [#316](https://github.com/bex-sugartown/sugartown/issues/316)
- **Depends on:** #313 (Done), #314, #315
- **Prior work:** #309 (stats measured, dated and scoped)
- **Epic template:** `docs/epic-template.md`
