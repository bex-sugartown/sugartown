---
**Epic:** ST-293 — Recover campaign tracking under cookie consent
**Issue:** [#293](https://github.com/bex-sugartown/sugartown/issues/293)
**Status:** Done
**Priority:** 🟢 Next (High)
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
<!-- Chromatic: pending — deferred to /st-ship by Bex 2026-12-01; only change is one banner sentence shown after "Cookie settings" outside the consent regions -->
**Visual:** no — the banner's look is unchanged; only which visitors see it changes (decided 2026-12-01)
---

# ST-293 — Recover campaign tracking under cookie consent

Show the consent banner only to visitors in the EU/EEA, UK and Switzerland, and keep landing-page UTM parameters until a visitor accepts, so Google Analytics counts campaign traffic again.

## Background

Since SUG-202 went live on 2026-09-19, `apps/web/src/lib/consent.js` does not request `gtag.js` until a visitor clicks Accept, and the banner is shown to every visitor worldwide. Visitors who reject, or who never answer the non-modal banner, send no hits and no UTM parameters. #278 measured GA page views falling from ~40–80/day to ~0–10/day on 2026-09-20 with no real traffic change, so campaign links posted since September are mostly unattributed.

A second, smaller loss comes from the SPA: `loadAnalytics()` sends `config` with the URL current at the moment of Accept. A visitor who lands on a UTM-tagged URL, navigates, then accepts is recorded without the campaign (inferred from the code, not yet observed in GA).

SUG-202's Non-Goals listed "showing the banner only to EU and UK visitors" without a stated reason. On 2026-12-01 Bex chose to revisit it: tracking matters more to this site than a worldwide opt-in banner. Advanced consent mode stays rejected (decided 2026-11-28 in #278: it would make the published claims false, and GA's modeling thresholds are likely unmet at ~50 users/day).

## Objective

After this epic, visitors outside the EU/EEA, UK and Switzerland are counted by GA from their first page view, with campaign attribution, and can still opt out from the footer "Cookie settings". Visitors inside those regions see the banner exactly as today. Any visitor who accepts after navigating keeps their landing-page campaign. Layers touched: web (`consent.js`, `ConsentBanner.jsx`, `Footer.jsx` only if its control needs a region-aware label), Netlify edge function (country lookup), content (Privacy page copy, via the Content Write Gate), internal docs (`data-handling.md`, rule-file write gate). No schema, no GROQ, no new visual format.

## Metadata plan

Not applicable, no content piece.

## Scope

- [x] Keep landing-page UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id`) in memory on first load; when GA loads later in the same visit, send them in `page_location` so the session is attributed to the campaign — layer: web (`consent.js`). **Changed at Phase 1, 2026-12-01:** memory instead of `sessionStorage`, because writing to the device before consent is itself what EU consent rules cover; the SPA keeps the module alive across navigation, and only a full reload loses it. `gclid` dropped: the site runs no Google Ads.
- [x] Country lookup: extend the existing edge-function setup in `apps/web/netlify/edge-functions/` (see `route-status.js`) so the page knows whether the visitor is in a consent-required region (EU/EEA, UK, CH), using Netlify's `context.geo.country.code`. Unknown country is treated as consent-required (fail closed) — layer: edge
- [x] Region-aware default in `consent.js`: in a consent-required region, behaviour is unchanged (denied, banner, load on Accept). Elsewhere, GA loads with `analytics_storage: 'granted'` by default, no banner on first visit, and a stored Reject from the footer is honoured — layer: web
- [x] Footer "Cookie settings" still opens the banner for every visitor, so anyone can reject — layer: web. **Added at Phase 2, 2026-12-01:** outside the consent regions the reopened banner says "It is on unless you reject it." instead of "Nothing is tracked unless you accept.", which would be false there. Reader-facing copy: approved by Bex before merge.
- [x] Region delivery (activation audit answer): `netlify/edge-functions/consent-region.js` adds `<meta name="st-consent-region" content="required|optional">` to every HTML response; only the region word reaches the page, no country code. `cta_click` (#145) follows the effective choice via `getEffectiveConsent()`.
- [x] Privacy page (`page-privacy-and-terms`) wording updated to describe the regional behaviour — layer: content, Content Write Gate, Bex publishes
- [x] `docs/ai/agentic-caucus/data-handling.md` Analytics row and the "Analytics behaviour (verified, not assumed)" paragraph updated — layer: docs, Instruction & Rule File Write Gate

## Phases

| Phase | Ships | Gate |
|---|---|---|
| 1 | UTM carry-over (Scope item 1). No compliance change; can go live alone | none |
| 2 | Country lookup, region-aware default, footer check (Scope items 2–4) | Bex approves the regional default before merge (Tier 1: changes what is collected) |
| 3 | Privacy page copy and `data-handling.md` (Scope items 5–6). Publish the Privacy draft only after Phase 2 is live | Content Write Gate; rule-file write gate |

## Acceptance Criteria

- [ ] Phase 1: GA Realtime shows source `test`, campaign `st293` after land, navigate, accept — moved to Post-ship checks (GA does not load on localhost). Locally: `consent.load.test.js` proves the config call carries the campaign
- [x] Phase 2: forced US, first visit has no banner and the effective choice is granted — `netlify dev --geo=mock --country=US`, 2026-12-01: meta `optional`, no banner, reopened banner "Current choice: accepted". The `gtag.js` request itself moves to Post-ship checks
- [x] Phase 2: forced DE shows the banner and stores nothing before Accept — `--country=DE`, 2026-12-01: meta `required`, banner with unchanged copy, `st-consent` null. GB, CH and no-country: `consentRegion.test.mjs` (8/8)
- [x] Phase 2: non-EU Reject persists — US preview: Reject stored `denied`, still `denied` with no banner after navigating to `/about`. `_ga` deletion path unchanged from SUG-202
- [x] Phase 2: `pnpm test:smoke` passes — 84 passed, 2026-12-01
- [x] Phase 3: Privacy proposal approved before patch — approved 2026-12-01, written to `drafts.page-privacy-and-terms`; Bex publishes after ship
- [x] Phase 3: `data-handling.md` diff approved before commit — approved 2026-12-01, `9160ef47`
- [ ] Post-ship: 7-day GA vs #278 comparison — in Post-ship checks

## Human QA Walkthrough — example local pages

Not applicable — no shared CSS, token, or multi-page component changes. The banner component itself is unchanged; its visibility rule changes.

## Technical notes

- **Content Write Gate:** fires in Phase 3 for `page-privacy-and-terms`. The Human-Publishes Rule applies.
- **Schema changes:** none.
- **Upstream dependencies:** none blocking. #278 (cookie-free count) is the independent measure for the post-ship check; #149 re-runs GA4 verification and should run after Phase 2.
- **Activation audits:**
  - Read `apps/web/netlify/edge-functions/route-status.js` and its `netlify.toml` registration. Decide how the region reaches the browser: a response header the app cannot read on a cached SPA shell, a cookie, or an inline value injected into the HTML. Prerendered pages (SUG-202 note on #128) must get it too.
  - Confirm `context.geo.country.code` is available on the current Netlify plan and in `netlify dev`.
  - Confirm the EU/EEA list in code (27 EU + IS, LI, NO) plus GB and CH, as one exported constant.
  - Check `consent.js` callers (`ConsentBanner.jsx`, `Footer.jsx`, the cta_click guard from #145 in `PageSections.jsx`) for any assumption that `null` consent means "denied".
  - Read the current Privacy page copy before drafting Phase 3.
- **Not legal advice:** the regional default follows the common pattern (opt-in where GDPR/UK GDPR/Swiss FADP apply, opt-out elsewhere). US state laws are opt-out; the footer control is the opt-out.

## Model & Mode [REQUIRED]

`/model sonnet`. The work is a small change to one module plus an edge function that follows an existing one; no architectural ambiguity.

## Non-Goals

- Advanced consent mode (rejected 2026-11-28, #278).
- Replacing GA or adding a cookieless analytics tool (Plausible, Fathom). #278 covers a cookie-free count.
- Changing the banner's design, copy or position.
- Recovering GA data from 2026-09-19 to ship. It was never collected.
- reCAPTCHA loading, which SUG-202 settled separately.

## Close-out review

| **Collaboration** | 22m active across 1 day, 2026-12-01 · 2 messages from Bex · measured 2026-12-01 by `pnpm collab:time 293` |

### Acceptance criteria

Six of eight ticked with evidence above. The two open ones need the live site (GA does not load on localhost) and are in Post-ship checks.

### What didn't work

- The filed Scope said `sessionStorage` for the landing campaign. Writing to the device before consent is what EU consent rules cover, so Phase 1 used module memory instead (recorded in Scope). Caught before code, no rework commit.
- `netlify dev` takes about 20 seconds to come up after the stats pre-step; the first navigation hit a browser error page. Waiting on the port fixed it.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Edge-function tests (`routeStatus`, `consentRegion`) run by hand only | workflow-docs | #294 |

### Friction line

none

## Post-ship checks

- [x] Real geo (2026-12-01, `curl` of `/` and `/code` from this machine returned `content="optional"`; a consent-region connection still needs a person or VPN): on sugartown.io, `document.querySelector('meta[name="st-consent-region"]').content` reads `optional` from a US connection: person: Bex, browser console, or a VPN set to a non-EU country
- [ ] Phase 1 in GA: open `https://sugartown.io/?utm_source=test&utm_campaign=st293` from a non-EU connection, click to another page; GA Realtime shows source `test`, campaign `st293`: person: Bex
- [ ] Publish `drafts.page-privacy-and-terms` in Studio after the deploy is live: person: Bex
- [ ] 7 days after ship: GA daily page views against #278's Netlify count; record the ratio here: person: Bex or a session with GA access

## Related

- **GitHub:** [#293](https://github.com/bex-sugartown/sugartown/issues/293)
- **Decision this revisits:** `docs/shipped/SUG-202-cookie-consent-analytics-decision.md` (Non-Goals: banner for EU and UK only)
- **Related issues:** #278 (cookie-free daily count), #149 (GA4 verification re-run), #145 (cta_click, consent-guarded)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
