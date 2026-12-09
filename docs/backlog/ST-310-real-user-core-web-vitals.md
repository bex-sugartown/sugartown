---
**Epic:** ST-310 — Real-user Core Web Vitals from sugartown.io's own visitors
**Issue:** [#310](https://github.com/bex-sugartown/sugartown/issues/310)
**Status:** In Progress
**Priority:** 🟢 Next (High)
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** yes
**Vspec:** `docs/drafts/ST-310/ST-310-real-user-core-web-vitals.vspec.html`
---

# ST-310 — Real-user Core Web Vitals from sugartown.io's own visitors

Show real-user Core Web Vitals (LCP, CLS, INP) on /platform/governance §04, measured from sugartown.io's own visitors, with the sample size and date range beside every number.

## Background

- **Current state:** §04 shows Lighthouse lab vitals (LCP, CLS, TBT) since #309. The lab has no real interaction, so TBT stands in for INP. Field data comes from nowhere.
- **Why there is no field data:** CrUX, Google's public field data, has returned `no-data` for sugartown.io every day since 2026-05, because traffic is below its threshold (`apps/web/scripts/stats/crux.js`). Field data has to come from the site itself.
- **Surfaces:** the site's runtime (a beacon on every page), a new Netlify Function plus Blobs store, the daily stats run (`.github/workflows/stats.yml`, `apps/web/scripts/stats/`), `CwvSnapshot.jsx` on /platform/governance §04, and the Privacy & Terms page (`PRIVACY_PATH`, a Sanity page).
- **Phase 0 signed off 2026-12-09 (Bex):** vspec as drawn, including the data contract (vspec §10a), copy (§10b) and two new classes `.tileGroupLabel`, `.tileGroupMeta`. Minimum 50 visits per metric per device, rolling 28-day window, threshold per tile.
- **Decided 2026-12-09 (Bex):** the beacon measures only visitors whose analytics consent is in force, using the same rule as Google Analytics in `apps/web/src/lib/consent.js` (`getEffectiveConsent() === 'granted'`). That means on by default in the US, and in the EU/UK only after Accept. Promoted from a bare issue to this epic before Phase 0.

## Objective

After this epic, every page load from a consenting visitor sends one anonymous beacon with its LCP, CLS and INP values, collected by Google's `web-vitals` library. A Netlify Function stores the beacon in Netlify Blobs. The daily stats run reads the stored beacons and writes p75 per metric and per form factor, plus sample size and window, into `stats.json`. §04 renders those field values next to the lab values, or an honest below-threshold state. The Privacy & Terms page says what is collected.

Layers touched: frontend runtime (beacon), Netlify Function and Blobs (collection and storage), build-time stats pipeline (aggregation), React render (§04 tiles), and Sanity content (privacy copy, under the Content Write Gate).

Not touched: Sanity schema and GROQ queries.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] **Beacon (frontend runtime).** Add `web-vitals` to `apps/web`. One beacon per page load (an in-app navigation is not a new load) reports LCP, CLS and INP via `navigator.sendBeacon` at page hide. It is gated on `getEffectiveConsent() === 'granted'` and re-checked when `CONSENT_CHANGE_EVENT` fires. Payload: metric values, route template (not the full URL, so no query strings), form factor and a timestamp. No cookies, no IDs, no storage. Lazy-loaded, so it adds nothing to the entry chunk budget (`pnpm check:bundle`).
- [ ] **Collector (Netlify Function and Blobs).** `apps/web/netlify/functions/` receives the beacon, validates the payload shape and value ranges, drops anything malformed, and appends it to a Blobs store keyed by day. No IP or user agent is stored.
- [ ] **Aggregation (stats pipeline).** A new `apps/web/scripts/stats/field-vitals.js` reads the last 28 days of Blobs. It writes `stats.fieldVitals` (decided in Phase 2, was `stats.perf.field`) with p75 per metric × form factor, sample size and window dates, with `p75: null` when the sample falls under the 50-visit minimum. Wired into `stats.yml`.
- [ ] **§04 tiles (React render).** `CwvSnapshot.jsx` shows the field values with their sample size and date range, or the below-threshold state, according to the approved vspec. Lab tiles stay.
- [ ] **Privacy copy (Sanity content).** The Privacy & Terms page states what the beacon sends and who it measures. Content Write Gate proposal first; Bex publishes.

## Phases

| Phase | What ships at the end | Gate | Done |
|---|---|---|---|
| 0 | Vspec (tile states incl. below-threshold, sample line), data contract (payload, Blobs key layout, `stats.perf.field` shape), minimum sample and window values, CSS naming table | Bex signs off the vspec and contract | [x] 2026-12-09 |
| 1 | Beacon + collector + privacy copy draft. Scope: Beacon, Collector, Privacy copy | Privacy copy goes through the Content Write Gate; a push to `origin/main` is the ship step's job | [x] 2026-12-09 (`548e4917`; privacy copy in the Sanity draft, unpublished) |
| 2 | Aggregation into `stats.json`. Scope: Aggregation | none | [x] 2026-12-09 (no data until the two Netlify secrets are set; written to `stats.fieldVitals`, not `stats.perf.field`, so it gets the pipeline's own stale and last-good handling) |
| 3 | §04 tiles render field data. Scope: §04 tiles | Visual QA | [ ] |

Phase 1 lands first (merge-as-you-go) so data starts accumulating while Phases 2 and 3 are built.

## Acceptance Criteria

- [ ] With consent in force, one beacon per page load reaches the function. With consent rejected, or still unasked in a consent-required region, none is sent (checked in the browser network panel for both states).
- [ ] The beacon payload holds no cookie, no identifier, no query string and no IP. The function stores none.
- [ ] The function rejects a malformed or out-of-range payload with a 400 and stores nothing (unit test).
- [ ] `stats.fieldVitals` holds p75 LCP, CLS and INP per form factor, with the sample size and window, or `p75: null` under the 50-visit minimum.
- [ ] §04 tiles show the field p75 with sample size and date range, or the below-threshold state, matching the vspec (Visual QA approved).
- [ ] Privacy & Terms copy approved through the Content Write Gate and published by Bex.
- [ ] No regression: `pnpm check:bundle` entry chunk is unchanged within 1 KB, and Lighthouse performance on /platform/governance is unchanged across 3 local runs.

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.
> At minimum, /platform/governance (§04) and one page with no CWV block as a regression guard.

## Technical notes

- **Building a mechanism, rule 1 (reader before writer):** the reader is `CwvSnapshot.jsx` via `stats.fieldVitals`, and its shape is fixed in Phase 0 before the beacon or function is written.
- **Data pipeline gap (close-out step 5):** field data needs days of traffic. At close-out, record whether real data has flowed through CI or the tiles still show below-threshold.
- **Content Write Gate** fires for the privacy copy. Human-Publishes Rule applies.
- **Cost:** Netlify Function invocations (one per consenting page load) and Blobs storage count against the plan. Activation audit: check the current Netlify plan's function and Blobs allowances, and state the expected monthly volume from GA page views.
- **Activation audits:**
  - Read `apps/web/src/lib/consent.js` `getEffectiveConsent` and `initAnalytics` for how GA is gated, and reuse the same gate.
  - Read `apps/web/scripts/stats/perf.js` and `crux.js` for the stats module pattern and how `stats.perf` is written.
  - Read `apps/web/netlify/edge-functions/` for the repo's Netlify function conventions and tests.
  - Read `CwvSnapshot.jsx` for the current tile and `DataUnavailable` states.
- **Atomic Reuse Gate:** answer it for the beacon module (`apps/web/src/lib/`) and the collector before writing them.
- **Schema changes:** none.

## Model & Mode [REQUIRED]

`/model opus` with plan mode for the Pre-Execution Gate: this epic spans runtime, serverless, storage, a CI pipeline and UI, with privacy decisions at each boundary.

## Non-Goals

- No session or user tracking, sampling by identity, or per-visitor data. Only aggregate p75.
- No replacement of the Lighthouse lab tiles. Lab and field are shown side by side.
- No per-page breakdown on the site in this epic. Route template is stored, but §04 shows the site-wide figure.
- No measurement of visitors whose analytics consent is not in force (decided 2026-12-09).
- No change to CrUX collection (`crux.js` stays; it may start returning data if traffic grows).

## Related

- **GitHub:** [#310](https://github.com/bex-sugartown/sugartown/issues/310)
- Follow-up to #309 (lab vitals on §04).
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
