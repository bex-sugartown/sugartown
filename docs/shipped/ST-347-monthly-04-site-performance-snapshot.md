---
**Epic:** ST-347 — Monthly §04 site-performance snapshot
**Issue:** [#347](https://github.com/bex-sugartown/sugartown/issues/347)
**Status:** Done
**Priority:** 🟢 Next (High)
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** yes
**Collaboration:** 3h 41m active across 2 days, 2026-12-10 to 2026-12-11 · 12 messages from Bex · measured 2026-12-11 by `pnpm collab:time 347`
**Aligned:** 2026-12-11
**Vspec:** `docs/drafts/ST-347/ST-347-monthly-04-site-performance-snapshot.vspec.html`
---

# ST-347 — Monthly §04 site-performance snapshot

§04 on /platform/governance shows Lab (Lighthouse) and Field (real-user vitals) from one monthly snapshot, using whatever traffic there is. Every figure states its date, its period and its sample size.

## Background

§04 today mixes two sources with no shared date. The Lab row's figures carry no measurement time: `stats.perf.fetchedAt` and every `fetchTime` are null in the committed `stats.json`, so the row reads only "one Lighthouse run". Bex did not realise the old placeholder CWV figures (removed in #309) were six months old, and an undated figure repeats that problem. The Field row (ST-310) hides every figure below 50 samples, and at current traffic it would show nothing for months. On 2026-12-11 the beacon had 4 phone visits and 2 computer visits in its first window.

Traffic context, read from GA4 on 2026-12-11 (Demographic details: Country, Dec 1–10 vs Nov 21–30): active users went from 51 to 623, but engaged sessions only went from 2 to 35. Singapore was 258 users with 0 engaged sessions. Since ST-293 (2026-12-01), analytics consent is on by default outside opt-in regions. Bots that never clicked a banner are now counted, and the vitals beacon follows the same rule (`getEffectiveConsent()` in `apps/web/src/lib/consent.js`), so bots that run JavaScript can send vitals. At 2–4 visits a month, one bot can be most of the Field figure.

Decided by Bex, 2026-12-11:

1. Lab and Field share **one monthly snapshot**, taken on the 1st and covering the previous calendar month. §04 changes only when the month turns. The daily stats run continues for every other section.
2. Field **always shows its figures** (p75) with the visit count. Below the 50-visit minimum it is labelled as too few to be representative. INP with no interactions says so.
3. Field counts **only visits with an interaction or a scroll**, labelled "Real visitors who engaged".
4. Lab and Field rows use **the same tile layout and date-line format**. Only the key differences are called out: source (one simulated Lighthouse run vs real visitors), third metric (TBT vs INP), and sample size.

Phase 0 signed off by Bex, 2026-12-11 (vspec section 9): Field keeps its good/poor colours and badges at every sample size, with a one-line sample note below 50 visits; the out-of-date notice is a new `.staleNotice` class, not Callout; copy as drawn in vspec section 10.

## Objective

After this epic, §04 shows one dated monthly report: a Lab row from one Lighthouse run per form factor and a Field row from engaged real visitors in the previous calendar month. Both rows use the same tiles, each carries its date, period and sample size, and a snapshot older than 35 days is labelled out of date. Layers touched: the stats pipeline (`apps/web/scripts/stats/`, `.github/workflows/stats.yml`), the beacon (`apps/web/src/lib/vitals.js`, `apps/web/netlify/functions/vitals/`), and the React render (`apps/web/src/components/CwvSnapshot.jsx` and its CSS module). The Sanity schema, GROQ and content are out of scope, apart from Privacy & Terms copy if the beacon's collection rule changes (Content Write Gate).

## Metadata plan

Not applicable, no content piece.

## Scope

- [x] **Engagement rule in the beacon:** `vitals.js` sends only after the visitor taps, clicks, presses a key or scrolls. A visit with none of these sends nothing. Layer: frontend.
- [x] **Monthly Field window:** `field-vitals.js` aggregates the previous calendar month rather than the trailing 28 days, and reports p75 whenever n ≥ 1, alongside n and `minSamples`. Layer: tooling (stats).
- [x] **Monthly snapshot:** a `stats.perfSnapshot` (name TBD at Phase 0) holding Lab per form factor plus Field, with `period` (YYYY-MM) and `takenAt`. The daily run rewrites it only when the month has changed since `takenAt`; otherwise it carries the previous snapshot forward from `stats.last-good.json`. Layer: tooling (stats).
- [x] **Lab figures dated:** every Lab run in the snapshot has a non-null `fetchTime`, and a missing form factor stays missing (no fallback copy, depends on #346). Layer: tooling (stats).
- [x] **§04 render from the snapshot:** `CwvSnapshot.jsx` reads only the snapshot. Lab and Field rows share one tile layout and one date-line format. Field has low-sample, no-interactions and no-data states, and the section has an out-of-date state (snapshot older than 35 days). Layer: frontend.
- [x] **Copy:** the row labels, date lines, low-sample label and out-of-date label are signed off in the vspec. The Privacy & Terms text about what the beacon collects is updated if the engagement rule changes it, through the Content Write Gate. Layer: content.

## Phases

| Phase | Scope bullets | Ships | Gate |
|---|---|---|---|
| 0 ✅ | Copy | Vspec at the path above: both rows on mobile and desktop, in every state (enough data, low sample, no interactions, no data, out of date). Class naming table and Component choice audit. | Bex signs off the vspec |
| 1 | Engagement rule, Monthly Field window, Monthly snapshot, Lab figures dated | Pipeline writes a dated monthly snapshot; beacon counts engaged visits only | none |
| 2 | §04 render, Copy | §04 renders the snapshot to the signed-off vspec; Privacy copy proposal if needed | Visual QA |

## Acceptance Criteria

- [x] A stats run on any day other than the first daily run of a new month leaves `stats.perfSnapshot` byte-identical to the previous committed copy (unit test with a fixed `now`).
- [x] The first run in a new month writes a snapshot whose `period` is the previous month and whose `takenAt` is that run's time.
- [x] Every Lab entry in the snapshot has a non-null `fetchTime`, and mobile and desktop `fetchTime` differ on every URL.
- [x] With 2 Field samples, §04 shows the p75 figure, the visit count and the low-sample label. With 0 INP samples, the INP tile says no interactions were recorded.
- [x] A snapshot with `takenAt` 36 days before the build date renders the out-of-date label, never the figures alone.
- [x] A page load with no interaction or scroll sends no beacon (unit test of `vitals.js` with a mocked `navigator.sendBeacon`).
- [x] Both rows match the signed-off vspec: tile layout, date line, labels (Visual QA comparison table).
- [x] If the Privacy & Terms copy changes: proposal approved before patch, and a human publishes.

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.

`CwvSnapshot` renders inside `TrustReportSection`; confirm at activation which pages place a trust report section besides /platform/governance.

## Start audit

Start review 2026-12-11. `check-epic-doc.js` exit 0; `--drift`: no rule changes and no dead paths since the doc was filed.

Existing-system claims, each checked:

| Claim | Check | Result |
|---|---|---|
| Lab figures are undated on main | `stats.json` on main before #346: `perf.fetchedAt` and every `fetchTime` null | True until #346; runs now carry `fetchTime` (stats run 48829732969) |
| Mobile Lab figures were a copy of desktop | #346 | Fixed and shipped in e3a81bd7 |
| Beacon follows GA's consent rule | `apps/web/src/lib/vitals.js` `getEffectiveConsent() === 'granted'` | True |
| Payload contract rejects unknown keys and any `v` but 1 | `apps/web/netlify/functions/vitals/payload.js` `KEYS`, `raw.v !== 1` | True: the engagement marker must be a contract change |
| Blob retention 35 days | `field-vitals.js` `RETENTION_DAYS = 35` | True; stated on Privacy & Terms |
| Privacy & Terms says "each page load also sends" | sugartown.io/privacy-and-terms read 2026-12-11 | True: the engagement rule makes it untrue, so the Content Write Gate fires in Phase 2 |
| Previous snapshot can be carried forward | `collect-stats.js` `lastGood` / `existing` | True: same fallback the network collectors use |

Decided 2026-12-11 (Bex, start review):

5. **First month:** until the first full-month snapshot exists, §04 shows a snapshot of the current month so far, with its real dates ("10–14 Dec 2026 · 3 visits"), rebuilt daily. On the 1st it becomes the full previous month.
6. **Old beacons:** only beacons sent with the engagement rule count. The client marks them `v: 2`; `v: 1` beacons are stored but not counted.
7. **Privacy copy:** "each page load also sends three speed measurements" becomes "each page load where you tap, click, type or scroll also sends three speed measurements". Approved wording; patched to a draft in Phase 2, published by Bex.

Applied without asking (Tier 2):

- **Late runs:** a full-month snapshot is built on the 1st to the 4th, which the 35-day retention covers. If all four daily runs fail, the previous snapshot stays and §04 labels it out of date after 35 days.
- **Collector shape:** `fieldVitals` keeps its 28-day top level until Phase 2 removes its reader, and gains a per-month aggregate the snapshot reads.

<!-- Chromatic: pending. Deferred to the ship step (Bex, 2026-12-11): quota exhausted at today's ship. Visual QA approved 2026-12-11. -->

## Close-out review

Collaboration: 3h 41m active across 2 days, 2026-12-10 to 2026-12-11 · 12 messages from Bex · measured 2026-12-11 by `pnpm collab:time 347`.

Code review: `Reviewed: code-review medium f6f9ef3f^..HEAD; found 8, fixed 7, declined 1` (2525d790). Declined: the "measured monthly" kicker during the first partial month. It is true from 2027-01-01, and until then the Field row names its real days.

Commits: f6f9ef3f (engagement rule), a3c4fbc0 (monthly snapshot), e32a6eef (§04 render), 2525d790 (review fixes).

### Acceptance criteria

| Criterion | Evidence |
|---|---|
| Unchanged snapshot on non-snapshot days | `perf-snapshot.test.mjs` "every later run that month keeps the full snapshot byte-identical" (2, 4, 20 Jan) |
| First run of a month takes the previous month | same file, "the 1st replaces a partial snapshot with the full previous month"; partial bootstrap and failed-1st cases also tested |
| Lab `fetchTime` non-null, mobile and desktop differ | branch stats run 48837592439: home mobile 17:34:24Z, desktop 17:36:55Z |
| 2 Field samples show p75, count, low-sample label; INP 0 says no interactions | local preview with an injected snapshot, 375px dark: "4.4 s · p75 · 2 visits", note "2 in November", INP "no interactions recorded" |
| Out-of-date label at 36+ days | same preview, takenAt 2026-10-01: notice shown above both rows, figures under it |
| No beacon without engagement | `vitals.test.js` "a visit with no interaction or scroll sends nothing" and "a scroll the page makes by itself is not engagement" |
| Matches the vspec | design-reviewer table 2026-12-11: 0 blockers, 2 Drift rows (first-month wordings), approved by Bex ("Visual QA approved") and added to the vspec |
| Privacy & Terms copy | approved wording 2026-12-11; patched to `drafts.page-privacy-and-terms`; Bex publishes (Post-ship checks) |

Also: `pnpm --filter web test:unit` 89 pass; `pnpm test:smoke` 86 pass.

### What didn't work

- The vspec copy covered only full months, so the first partial month needed two wordings added at Visual QA.
- The vspec and Scope named only `CwvSnapshot`; the report kicker in `TrustReportSection.jsx` still dated from the daily run, found by code review.
- The first engagement rule counted the `scroll` event, which the browser and ScrollToTop fire with nobody there; code review caught it, and it now counts `wheel` and `touchmove`.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Run Chromatic on §04 when the quota resets | implementation | declined as an issue: it is a Post-ship check, run by /st-ship |
| Publish the Privacy & Terms draft | content | declined as an issue: it is a Post-ship check; Bex publishes |
| Vspec copy tables cover every data state, including a first partial period | workflow-docs | declined: one instance; recorded here for the three-strike read |

### Friction line

The Scope named the component but not every place on the page that dates its figures, so code review found the second date.

## Post-ship checks

- [ ] The first daily stats run on main after Phase 1 writes `perfSnapshot` with `partial: true`, a December period, and Lab runs with non-null `fetchTime` per device.
- [ ] After 2027-01-01's run, `perfSnapshot.period` is `2026-12`, `partial` is false, and the 2027-01-02 run leaves it byte-identical.
- [ ] A beacon from a visit with no interaction or scroll does not reach `/api/vitals` (browser Network panel on sugartown.io).
- [ ] Bex publishes the Privacy & Terms draft in the same session as the ship, and sugartown.io/privacy-and-terms shows "each page load where you tap, click, type or scroll also sends".
- [ ] Chromatic run on §04 approved once the quota resets.

## Technical notes

- **Blocked by #346.** `perf.js` copies a desktop-only result into the mobile slot. The snapshot must not be built on that.
- **Depends on the stats-build fix reaching main** (local commits 0d41399b, b12cd5f6, ship pending as of 2026-12-11). Without it the daily stats run fails at the bundle step and nothing is collected.
- **Blob retention:** `field-vitals.js` deletes blobs older than 35 days. A run on the 1st still holds all of the previous month (31 days at most). If the run on the 1st fails, every later day in the month must still be able to build the previous month's snapshot, so check retention covers a run as late as the 4th, or raise it to cover the whole following month.
- **Payload contract:** `apps/web/netlify/functions/vitals/payload.js` rejects unknown keys. If the engagement rule is enforced client-side only, the contract is unchanged. Decide at Phase 1 whether to also send an `eng` flag so the server can reject non-engaged payloads.
- **Daily data still exists:** Lighthouse keeps running daily for the accessibility assertion (`stats.yml` "Assert Lighthouse accessibility score"). Only §04's display moves to monthly.
- **Activation audits:** read `collect-stats.js` (the stale and last-good handling) before designing the carry-forward. Read `CwvSnapshot.jsx` and `CwvSnapshot.module.css` before the class naming table.
- **Model & Mode:** `/model sonnet`, see below.

## Model & Mode [REQUIRED]

`/model sonnet`. The work is pipeline logic with unit tests plus one component render against a signed-off vspec. No architecture decision is open after Phase 0.

## Non-Goals

- **CrUX:** Google's field data has returned no data for this origin since May 2026. It stays out until traffic qualifies.
- **Per-page field figures:** the snapshot reports the site as a whole, per form factor. Per-route p75 at 2–4 visits says nothing.
- **Performance fixes:** improving LCP or CLS is ST-213 and other epics. This epic only reports.
- **Other governance sections:** §05 and the rest keep their daily refresh.

## Related

- **GitHub:** [#347](https://github.com/bex-sugartown/sugartown/issues/347)
- **Blocked by:** [#346](https://github.com/bex-sugartown/sugartown/issues/346)
- **Relates to:** [#310](https://github.com/bex-sugartown/sugartown/issues/310) (ST-310 real-user vitals), ST-293 (consent banner only where opt-in applies), ST-213 (homepage mobile CWV remediation)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
