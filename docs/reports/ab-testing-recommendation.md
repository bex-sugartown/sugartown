# A/B testing on sugartown.io: recommendation

| Field | Value |
|---|---|
| Decision | **Hold** |
| Issue | [#60](https://github.com/bex-sugartown/sugartown/issues/60) (SUG-185) |
| Date | 2027-01-02 |
| Look again when | The tested page has 6,000 engaged sessions a month and 300 conversions a month, two months running |

## Summary

**Do not run A/B tests on sugartown.io yet.** The site has about 105 engaged sessions a month. Finding a 10% improvement in a 2% conversion rate needs about 161,000 visitors. At the current rate that would take more than a century.

**Change the page and compare before with after instead.** A test that cannot reach an answer costs the same work and teaches nothing.

**One thing is worth doing before any test: count contact form submissions.** Netlify receives each one, but the site sends no analytics event, so there is no conversion rate to improve ([#695](https://github.com/bex-sugartown/sugartown/issues/695)).

## Traffic baseline

These are recorded figures, each for its own date range. There is no full month of clean data in one place.

| Measure | Value | Period | Source |
|---|---|---|---|
| Browser page visits, whole site | 300 and 250 a day | 2027-01-01 and 2027-01-02 | Netlify count in `apps/web/src/generated/stats.json` |
| Homepage visits | 69 and 67 a day | same | same |
| Engaged sessions | 35 in 10 days | 2026-12-01 to 2026-12-10 | Google Analytics, recorded in the ST-347 epic doc |
| Active users | 623 in 10 days, many likely bots | same | same |
| Homepage impressions in Google Search | 311 in three months | 2026-08-15 to 2026-11-14 | Search Console, recorded in the ST-255 epic doc |
| Contact form submissions | Not counted in analytics | n/a | Only `cta_click` and `search` events are sent from `apps/web/src` |
| Outbound LinkedIn clicks, bounce rate | Not recorded | n/a | Not in any recorded figure |

Engaged sessions are the figure to plan with. 35 in 10 days is about 105 a month. Page visits, about 9,000 a month at 300 a day, count pages and not people, and may include bots.

## How many visitors a test needs

The numbers below are for two versions, 80% power and a 5% significance level, two-sided. The conversion rates are assumptions, because the site has no measured one.

| Starting conversion rate | Improvement to detect | Visitors needed, both versions | At 105 engaged sessions a month |
|---|---|---|---|
| 2% | 10% | 161,363 | 1,537 months |
| 2% | 50% | 7,650 | 73 months |
| 5% | 10% | 62,467 | 595 months |
| 5% | 25% | 10,664 | 102 months |
| 5% | 100% (double) | 869 | 8 months |
| 10% | 25% | 5,013 | 48 months |

Even if every page visit were a separate person, a 10% improvement from 2% would take about 18 months. The usual limit for one test is 4 to 8 weeks.

Method: the standard two-proportion sample size formula, with z = 1.960 and 0.842.

## When to look again

**Reopen this when one page has 6,000 engaged sessions and 300 conversions a month, for two months in a row.** At a 5% conversion rate, that finds a 25% improvement in eight weeks (10,664 visitors).

All three must be true:

1. The page under test passes both numbers above. Site-wide traffic does not count.
2. A conversion event, such as a contact form submission, has been recorded for at least two months.
3. The size of improvement worth acting on has been agreed before the test starts.

## What to test first, when the time comes

Scores run from 1 (low) to 3 (high). For effort, 3 means little work. The scores are judgement, not measurement.

| Surface | Impact | Effort | Traffic | Total |
|---|---|---|---|---|
| Homepage hero headline and button text | 3 | 3 | 3 | 9 |
| Homepage "Hi, I'm Bex" buttons | 2 | 3 | 2 | 7 |
| Homepage section order | 2 | 2 | 3 | 7 |
| Services page framing | 3 | 2 | 1 | 6 |
| Contact page headline | 2 | 3 | 1 | 6 |
| Call to action at the end of articles | 2 | 2 | 2 | 6 |

The first three tests, each a hypothesis:

1. **Homepage hero.** A headline that names the client's problem gets more clicks on the hero button than "I build the systems behind the content." Measure: the existing `cta_click` event in the hero.
2. **Homepage closing buttons.** "Book a call" in place of "The full story" brings more visits to the contact page. Measure: `cta_click`, then contact form submissions.
3. **Services page.** Leading with outcomes brings more "Book a call" clicks than leading with the client's problem. Measure: `cta_click` on the services page.

Until then, each of these can be made as a plain change, with the click rate noted for the month before and after. That shows a large change, not a small one, and it cannot rule out other causes.

## Tools compared

| | Netlify Split Testing | GrowthBook | Optimizely | Own cookie at the edge |
|---|---|---|---|---|
| Available to this site | Closed to new projects since 2026-08-26 | Yes | Yes | Yes |
| Price | Included for projects already using it | Free for 3 users and 1 project, 1 million requests a month | No public price | Netlify credits: 2 per 10,000 requests, from 300 free a month |
| Works with a single-page app | Not stated; whole branches only | Yes, has a React kit | Yes, by script | Yes |
| Work to set up (my estimate) | 2 to 4 hours, if it were open | 8 to 16 hours | 16 hours or more | 12 to 24 hours, analysis extra |
| Statistics | None | Bayesian or standard | Built in | None |
| Stores data in the browser | Yes, an `nf_ab` cookie | Features in local storage; cookie optional | Yes, cookies and local storage | Yes, a cookie |

**If testing starts, use GrowthBook.** It has a statistics engine, a free plan and a React kit. Its cost: reading Google Analytics results means sending that data to BigQuery first, and keeping a visitor on one version is a paid feature when the test settings change.

Netlify Split Testing is out. It is closed to new projects, still marked beta, and turns off the edge functions this site uses. The epic said that it needs no cookie. It does set one.

Sources, read 2027-01-02:
[Netlify Split Testing](https://docs.netlify.com/manage/monitoring/split-testing/),
[Netlify credits](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/),
[Netlify's cookie example](https://edge-functions-examples.netlify.app/example/abtest),
[GrowthBook pricing](https://www.growthbook.io/pricing),
[GrowthBook React kit](https://docs.growthbook.io/lib/react),
[GrowthBook with Google Analytics](https://docs.growthbook.io/guide/GA4-google-analytics),
[Optimizely plans](https://www.optimizely.com/plans/),
[Optimizely cookies](https://docs.optimizely.com/web-experimentation/docs/cookies-and-localstorage-in-snippets).

## Consent

**Run tests only for visitors whose analytics consent is in force.** The site already has a consent bar and one rule for analytics (`getEffectiveConsent()` in `apps/web/src/lib/consent.js`), so this needs no new banner. Everyone else sees the original page and is not counted.

- All four tools store something in the browser, so the EU and UK storage rules apply to each.
- France's regulator has said that A/B test trackers can be exempt from consent under strict conditions. That page dates from [2020](https://www.cnil.fr/en/sheet-ndeg16-use-analytics-your-websites-and-applications), and its [2026 questions page](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/FAQ) does not mention A/B tests.
- The UK has a newer exception for statistics. Whether it covers A/B tests was not confirmed: the regulator's page could not be opened.
- This is a reading of public guidance, not legal advice.

## If the decision changes to go

1. Add a contact form submission event, and record it for two months.
2. Add GrowthBook behind the analytics consent rule.
3. Run one test, the homepage hero, for a length fixed in advance.
4. Stop if it does not reach the planned number of visitors in eight weeks.
