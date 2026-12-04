---
**Epic:** ST-316 — Code health on /platform/governance
**Issue:** [#316](https://github.com/bex-sugartown/sugartown/issues/316)
**Status:** Todo
**Priority:** 🟢 High
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** yes
**Vspec:** `docs/drafts/ST-316/ST-316-code-health-on-platform-governance.vspec.html`
---

# ST-316 — Code health on /platform/governance

A `codeHealth` collector in the stats pipeline and a dated, scoped Code health section on `/platform/governance`, so the site reports how its own code is reviewed and kept, from figures the repo generates.

## Background

`/platform/governance` reports releases, roadmap, release process, site performance and vulnerabilities, but nothing about code review or code upkeep. On 2026-12-04 the repo had 428 commits since 2026-11-04 (111 feat/fix/refactor, `git log --since=2026-11-04`) and no pull request since 2026-05-13 (`gh pr list --state all`), with no correctness review step. #313 adds that step and a `Reviewed:` commit trailer; #314 adds a bundle budget and knip; #315 adds a package sweep with a `Sweep:` trailer. This epic makes those visible. Affected surfaces: `apps/web/scripts/stats/` (collectors), `apps/web/src/generated/stats.json`, `apps/web/src/pages/platform/GovernancePage.jsx`.

## Objective

After this epic, `stats.json` carries a `codeHealth` block generated from git history, the test files and CI output, and `/platform/governance` renders it as a Code health section with a measured date and a stated scope on every figure (the #309 standard). Layers: tooling (collector), React render (one new section). Not in scope: Sanity schema, GROQ, content, any other page.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] `apps/web/scripts/stats/code-health.js`, called from `collect-stats.js`. Figures, each with `measuredAt` and `scope` — layer: tooling:
  - review coverage: share of feat/fix/refactor commits since the last release tag covered by a `Reviewed:` trailer (#313)
  - review findings since the last release: found, fixed, declined, summed from the trailers (#313)
  - production vulnerabilities by severity, with the value at each of the last 3 release tags (extends `security.js` output; does not re-run the audit)
  - unit test count (`node --test` and Vitest files under `apps/`, `packages/`, `scripts/`) and smoke spec count (`tests/smoke`)
  - entry bundle size, gzipped, against the #314 budget
  - knip finding count (#314)
  - sweeps since the last release, from `Sweep:` trailers (#315)
- [ ] A figure whose source has not landed is emitted as `null` with a `pending` reason naming the issue, never as 0 — layer: tooling.
- [ ] Liveness probe: a fixture git range with a known trailer count must produce the expected coverage — layer: tooling.
- [ ] Phase 0 vspec for the Code health section, from `docs/conventions/vspec-template.html` — layer: design.
- [ ] Code health section on `GovernancePage.jsx`, reusing `StatCard` and the existing `sectionLede` measured-date line; placed after `#site-performance` — layer: frontend.
- [ ] Pending figures render as "Not measured yet" with the issue number, not as a dash or 0 — layer: frontend.

## Phases

| Phase | Scope items | Ships | Gate |
|---|---|---|---|
| 1 — Collector | `code-health.js`, pending handling, liveness probe | Merged to `main`; daily stats run starts filling `codeHealth` | none (no rendered change) |
| 2 — Section | vspec, Code health section, pending rendering | Merged to `main` after Visual QA | Phase 0 vspec sign-off; #313 shipped so review coverage is measured, not pending |

## Acceptance Criteria

- [ ] `pnpm --filter web collect:stats` writes `stats.codeHealth` with every figure above, each carrying `measuredAt` and `scope`.
- [ ] With #314 or #315 not yet shipped, their figures are `null` with `pending: "#314"` (or `#315`), and the page shows "Not measured yet (#314)".
- [ ] The liveness probe fails when the collector is pointed at a fixture range with the trailer stripped.
- [ ] Review coverage on the page equals a hand count over the same range: `git log <lastTag>..HEAD --format=%B` checked by eye for one release.
- [ ] The section passes axe in both themes (it joins the `/platform/governance` axe route already in the smoke suite).
- [ ] The governance-statistics red-pen gate (CLAUDE.md §Technical diagram red-pen gate) has a claim table in this doc, one row per rendered figure, Evidence naming the command.
- [ ] Visual QA approved against the vspec.

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.

At minimum: `/platform/governance` (changed), `/platform` (shares `PlatformHubPage.module.css`, regression guard).

## Technical notes

- **Content Write Gate:** does not fire. No Sanity content.
- **Schema changes:** none.
- **Upstream dependencies:** blocked on #313 for Phase 2 (review coverage must be measured before it renders). #314 and #315 are not blocking; their figures render as pending.
- **Governance statistics gate:** fires. Every rendered figure is a published claim about the platform's own rigour and needs a measurement date and an Evidence cell naming its command.
- **Building a mechanism, rule 1:** the reader is the Code health section, built in this same epic. Phase 1 alone has no reader on the page; the ship briefing can read it until Phase 2 lands.
- **Activation audits:**
  - Read `apps/web/scripts/collect-stats.js` and `apps/web/scripts/stats/repo.js` for how git data is read in CI (shallow checkout may need `fetch-depth: 0` and tags in `stats.yml`).
  - Read `apps/web/scripts/stats/security.js` for the output shape to extend for the per-release trend.
  - Read `GovernancePage.jsx` lines 230–340 for `StatCard`, `statsMeasuredAt` and the section order.
  - Read `docs/conventions/stats-pipeline.md` and update it for the new block.
  - Read #313's final trailer format before writing the parser.

## Model & Mode [REQUIRED]

`/model sonnet`. A collector in an established pipeline plus one section built from existing components; no architecture decisions.

## Non-Goals

- **A separate `/platform/code-health` page.** Decided 2026-12-04: a section on governance.
- **Trend charts.** Single current values plus the 3-release vulnerability trend only; charts can follow if the section earns them.
- **Building the review step, budgets or sweep.** #313, #314, #315 own those.
- **Test coverage percentage.** Not wired anywhere yet; add when a coverage tool lands.

## Related

- **GitHub:** [#316](https://github.com/bex-sugartown/sugartown/issues/316)
- **Depends on:** #313 (blocking Phase 2), #314, #315
- **Prior work:** #309 (stats measured, dated and scoped)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
