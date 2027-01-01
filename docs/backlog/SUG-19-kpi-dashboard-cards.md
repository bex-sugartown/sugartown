# SUG-19 — KPI dashboards: one stat family for /platform, then the benchmark report

**Issue:** [#38](https://github.com/bex-sugartown/sugartown/issues/38) (ST-38). Canonical epic since 2026-12-13.
**Merged in:** SUG-249 [#80](https://github.com/bex-sugartown/sugartown/issues/80) (rescope stub), SUG-154 [#48](https://github.com/bex-sugartown/sugartown/issues/48) (KPI benchmark report). Both closed as merged into this issue.
**Status:** Canceled 2027-01-01 (Bex). The benchmark report stays as a local draft; the typed-figures fix shipped in PR #646.
**Priority:** Low. Portfolio polish: nothing on the site is broken without it.
**Aligned:** 2026-12-13
**Visual:** yes. Any new card variant or page layout needs a Phase 0 vspec at `docs/drafts/ST-38/ST-38-kpi-dashboards.vspec.html`.
**Prior versions:** the three source docs as they stood before the merge are in git at `0351410e` (`docs/backlog/SUG-19-kpi-dashboard-cards.md`, `SUG-249-rescope-platform-dashboards.md`, `SUG-154-platform-kpi-benchmark-report.md`).

---

## Model & Mode

`/model sonnet`. Opus only for the S2 component decision if it stalls.

## Background

SUG-19 was written in March 2026 to add a KPI card family (stat, bar, insight) to the Card primitive, a build-time metrics index, and a `/platform/metrics` page. SUG-249 was filed in July because `/platform` had meanwhile grown its own dashboard tiles, ad hoc. SUG-154 planned a refreshed "solo PM vs team velocity" benchmark report, using numbers measured in June.

What has changed since, checked 2026-12-13:

| Assumption in the old docs | Today |
|---|---|
| Build on `StatTile` and `DataTable` in `apps/web/src/design-system/components/` | Neither exists there. That folder holds only `sidebar-nav` and `tile`. The DS package now has `Metric`, `Meter`, `ScoreRing` and `Table` (`packages/design-system/src/components/`) |
| `/platform` has a few ad hoc tiles | `StatCard` (`apps/web/src/components/StatCard.jsx`) is used on all four platform pages: `CmsPage`, `DesignSystemPage`, `MonorepoPage`, `GovernancePage`. `DesignSystemPage` still uses `Tile` for bars, marked "pending Meter migration". `GovernancePage` also renders `CwvSnapshot` |
| Governance coverage tally is a consumer | Retired by SUG-284 (comment at `GovernancePage.jsx:222`) |
| SUG-154's KPI numbers | Measured in June against v0.14-era counts; all need re-measuring |

One published-figure risk found during the merge: `MonorepoPage.jsx:76-79` hardcodes "4" packages, "2" apps, "2" shared libs and "~80%" build cache hits. None is derived from the repo. These are rendered governance statistics, which the red-pen gate requires to carry a measurement date and a source.

## Objective

After this epic, every stat-shaped tile on `/platform` comes from one stat family built on the DS package's `Metric` and `Meter`, every number those tiles show is derived at build time (or carries a measurement date and source), and a benchmark report uses the same family as its first non-platform consumer.

## Scope

- [ ] **S1 Audit (no code).** List every stat-shaped tile on `/platform` and elsewhere (`StatCard`, `Tile`, `CwvSnapshot`, `TrustReportSection`, `CardBuilderSection`'s stat use), with its data source: derived, `stats.json`, or hardcoded. Record the list in this doc. — layer: docs
- [ ] **S2 Decide the family.** From S1, decide whether `StatCard` becomes a thin adapter over DS `Metric`/`Meter`, or new Card variants are added, per `.claude/rules/react.md` §Component choice gate. Record the decision here. — layer: design
- [ ] **S3 Phase 0 vspec** for any new variant or layout the decision introduces. — layer: design
- [ ] **S4 Hardcoded figures.** Replace each hardcoded number found in S1 (starting with `MonorepoPage.jsx:76-79`) with a build-time value from `stats.json`, or remove it. — layer: build/frontend
- [ ] **S5 Migrate `/platform`.** Move the four platform pages onto the chosen family; retire `Tile`'s bar use in favour of `Meter`. — layer: frontend
- [ ] **S6 Benchmark report** (absorbed from SUG-154). Re-measure the platform KPIs from the repo (component and story counts, token count, validator count, epic count from `CHANGELOG.md`), refresh the industry benchmarks from named sources, and quantify the AI tooling claim with a stated method. Render it with the S2 family. Where it is published is decided at S6 start: a `/platform` page or a Sanity article. — layer: content/frontend

## Phases

| Phase | Scope items | Ships | Gate | Done |
|---|---|---|---|---|
| 1 Audit and decision | S1, S2 | Tile list and family decision in this doc | Bex approves the S2 decision | [ ] |
| 2 Phase 0 | S3 | Approved vspec | Phase 0 sign-off | [ ] |
| 3 Build | S4, S5 | `/platform` on one family, no hardcoded figures | Visual QA approved | [ ] |
| 4 Report | S6 | Benchmark report | Content Write Gate if published to Sanity | [ ] |

## Non-Goals

- A new authored `kpiMetric` Sanity type (old SUG-19 Phase 4). Revisit only if S1 finds a number that cannot be derived.
- A section-builder `kpiDashboardSection` (old Phase 3) unless S2 shows an editor needs it.
- Re-adding the governance coverage tally retired by SUG-284.

## Acceptance Criteria

- S1's tile list exists in this doc, with a source column.
- No `/platform` tile renders a number without a derivation or a dated source (`grep` for literal `value="` on `StatCard` in `apps/web/src/pages/platform/` returns only derived values).
- The benchmark report states each figure's command or source next to it.
- Visual QA approved against the vspec.

## Open decisions

- S2: adapter over `Metric`/`Meter` or new Card variants.
- S6: where the benchmark report is published.
