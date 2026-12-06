# ST-119 red-pen, round 6 (confirming cold re-rate)

- **Date:** 2026-12-06
- **Round:** 6, confirming re-rate, read cold (no earlier round opened)
- **Level:** strict (every structure row strong, at most 1 adequate)
- **Draft:** `/Users/beckyalice/SUGARTOWN_DEV/sugartown/docs/drafts/ST-119-composable-platform-framework/ST-119-composable-platform-framework.html`
- **Prose words:** 1,822 (hero 20, callout 113, body 1,689; tables excluded). Command: `python3 -I /private/tmp/claude-502/s/489973430099/scratchpad/wc2.py <draft>`. Per section: intro 72, step 1 209, callout 113, step 2 146, step 3 88, step 4 409, step 5 265, step 6 243, step 7 201, outro 56.

## 1. Accuracy

Story bank = `resume-factory/data/00 PROMPT + PROTOTYPE/Becky-Head_STORY-BANK_Master_2026.md` (SB, line numbers as read 2026-12-06).

| # | Claim | Location | Result | Source |
|---|---|---|---|---|
| 1 | Four CMS RFPs and RFIs over seven years | Intro | Verified | SB Module 6 (L334, L950): 2 RFIs + 2 RFPs, 2017 to 2024 |
| 2 | More evaluations than that | Intro | Verified | SB Module 6 (L334): PIM RFP, dynamic media evaluation |
| 3 | Retailer PIM RFP ran Akeneo, Salsify, Pimcore, Riversand through one weighted model with a five-year TCO line | Step 1 | Verified | SB L356 to 357 |
| 4 | "I represented product." Riversand won | Step 1 | Verified | SB L356 (verb guardrail "represented product" honoured) |
| 5 | Callout item 1: complete ecommerce site from scratch (cart, design system, CMS, design, content), first of its kind in the org | Callout | Verified | SB Module 3, L295 to 296 |
| 6 | Callout item 2: headless CMS on a retailer's homepage, 40-plus content types, structure for essentially the whole site | Callout | Verified | SB Module 12, L456 (public form) |
| 7 | ~300 million sessions and $1 billion online GMV a year, for the site | Callout | Verified | SB L456, L950 |
| 8 | That launch was also called the MVP | Callout | Verified | SB L456 |
| 9 | Backroads: all nine guest-journey stages, current and future state, personas, before the CMS RFI | Step 2 | Verified | SB Module 19, L618 to 622 |
| 10 | StubHub: 14 workshops, 29 stakeholder interviews, 100 requirements | Step 3 | Verified | SB L1141 to 1143 (confirmed 2026-12-06) |
| 11 | tomfordbeauty.com was the first composable launch, meant to prove the approach for our use cases | Step 4 | Verified | SB Module 3, L295 |
| 12 | Three months, fixed by legal requirements, against a nine to twelve month average | Step 4 | Verified | SB L295 (approved public form) |
| 13 | It launched in under three | Step 4 | Verified | SB Module 3 source facts |
| 14 | Retailer's first content model was under way and flat, one content type per page type | Step 4 | Verified | SB L455 |
| 15 | Condition: shared component changed in one place, every model inherits it; button example, "one update, or 37?" (posed as a hypothetical) | Step 4 | Verified | SB L455 (37 is a hypothetical; the draft frames it as one) |
| 16 | Engineering couldn't show a flat model allowed the reuse; an atomic model on references could | Step 4 | Verified | SB L455 (public form approved for this article) |
| 17 | Drew the ERD, got it approved, built the 40 content types in Contentful herself, trained the team | Step 4 | Verified | SB L455 to 456 |
| 18 | Landed early enough to ship with the launch, before the 500 pages migrated | Step 4 | Verified | SB L455 |
| 19 | The condition arrived halfway through the build | Step 4 | Verified | SB L457 (2026-12-06) |
| 20 | On the PIM, proving the cost would be prohibitive made a lot of decisions | Step 4 | Verified | SB L455, "Related, same day" (exact public form) |
| 21 | Beauty group: token flattening found after the Tom Ford launch, carved out as sprints, 4 to 6 sprints of rework or it wouldn't scale | Step 4 | Verified | SB Module 2, L274, L263 |
| 22 | Own platform: CMS comparison, four platforms, 132 claims, vendor claims sourced to vendor docs, all fetched on one date | Step 5 | Verified | `docs/diagrams/redpen-cms-platform-comparison.md` (132 rows; 110 `measured` from vendor docs; "Every source URL was fetched on 2026-11-29"); `docs/shipped/ST-177-*.md` L155 (AEM, Contentful, Sanity, Storyblok) |
| 23 | MACH = Microservices, API-first, cloud-native, headless | Step 6, cit. 1 | Verified | machalliance.org whitepaper, fetched 2026-12-06: "Microservices-based, API-first, Cloud native SaaS, Headless" |
| 24 | Each layer independently replaceable / swap without a migration project | Step 6, cit. 2 | Verified | machalliance.org/mach-principles, fetched 2026-12-06: "You can swap a component without a migration project." |

**Counts:** 24 checked: 24 Verified, 0 Wrong, 0 Handoff in the article body.

**33 stances, not checked.**

**Handoff list (1):**
- aiDisclosure says "four review rounds. Four." The aiDisclosure is decided content and no change is proposed. Flagging only so Bex can confirm the count still means what she intends now that rounds 5 and 6 have run.

## 2. Cold read (Pass 0)

**Hero, quoted:** Title "Seven Steps I Run Before Any Composable Platform Decision". Subheading "Decide what you need before a vendor demo decides for you."

**What a cold reader gets:** A senior PM's pre-decision method for composable platforms, built from four real evaluations. It matters because demos make the decision when nobody has decided what is needed first. Take-away: frameworks, personas, pain points, a success measure and a stop condition come before the demo, in that order. Title names the piece; subheading names the stakes; the intro and summary table do the TL;DR job. No slot repeats another. No undefined hero term for this audience ("composable" is native vocabulary for senior platform PM hiring managers). No notation before the argument: the table follows the intro and summarises, it does not gate reading.

**Turn position:** "It never ends well." is word 54 of 1,822 (3%). The subheading carries the tension even earlier (word ~13).

## 3. Scorecard

Thesis: *Decide who the platform is for, what is broken, what success looks like and when you would stop before any vendor demo, because the order is what keeps the demo from making the call.* Title, subheading and closer state the same claim, and no Accuracy row changes it.

| Row | Rating | Reason |
|---|---|---|
| Cold open | strong | Title, subheading and intro each do one job; the tension lands at 3%. |
| Thesis clarity | strong | One claim, held from subheading to closer; 0 Wrong claims to undercut it. |
| Beat completeness | strong | Setup (demo trap) → seven decisions, five with a named receipt (Riversand, Backroads, StubHub, Tom Ford and the retailer model, the 132-claim comparison) → outcome (under three months, 40 types shipped with launch) → closer. |
| Momentum | strong | Turn at 3%; cross-references (step 1 POC in step 4, step 2 scenarios and step 1 template in step 5, steps 3 and 4 in step 7) pull each step into the next. Step 4 (409 words) is the heaviest block, and it is carried by the piece's best story. |
| Payoff | strong | The closer returns to the opening demo ("Then watch the demo.") and states the order; it carries no status claim. |
| Skim integrity | strong | Title + summary table + seven imperative headings + closer reconstruct the thesis and the arc without the body. |
| Length economy | adequate | 1,822 prose words against an article band that peaks near 1,600. The words mostly pay (each step carries a receipt), but the overrun sits mainly in step 4 and step 6, which hold decided content. |
| Theme discipline | strong | The framing device is the numbered seven steps with the summary table: each step decides one thing and names a deliverable, and every cross-reference points at the right step. No step breaks the rule. |

**Length economy, to reach strong:** F1 trims 18 words and lowers no row. The rest of the ~220-word overrun sits in content listed as decided (step 4's retailer, tokens and PIM content, the MACH paragraph, step 7), so strong is not reachable by cuts without reopening decided content. Holding at adequate is within the strict bar.

## 4. Findings

| ID | Tier | Location | Current (verbatim, unique) | Proposed | Raises | Net words | Why |
|---|---|---|---|---|---|---|---|
| F1 | Sharpness (cut) | Step 6, paragraph 3 | "This isn't abstraction for its own sake. It's risk management. Platforms change. The structure should outlast them." | Cut the paragraph. | Length economy (toward strong; does not get there alone) | -18 | It restates the step's opening sentence and closes on an aphorism; the MACH paragraph after it makes the same point with evidence. Not a first sentence, so skim integrity is unchanged; no other row lowered. |

Voice pass: 0 em dashes, 0 en dashes, no banned vocabulary; the two "we" uses refer to a real team.

## 5. Verdict

**Meets the strict bar:** 7 strong, 1 adequate (Length economy), 0 Wrong claims. Cleared to move to the Sanity draft. F1 is optional.

---

## Gate 2 application log

- 2026-12-06: Bex chose by popup: aiDisclosure becomes "for six review rounds. Six." Applied, exact match found once.
- F1 (cut step 6's "This isn't abstraction..." paragraph): declined by Bex, kept. Length economy stays the one adequate row allowed at the strict level.
- Sanity sync: not yet, per Bex. The working draft is local only; Sanity is still on rev `CExpR06NzHRSckuOdAQhno`.
- 2026-12-06, after round 6, Bex's edit: the intro now says "Here's the framework I actually use when the platform is one piece of a composable content and commerce ecosystem." "composable" carries a glossary link to Composable architecture (`ed0080f2-9da3-42d9-b32d-7c74e21c67e0`), chosen by popup. +14 words, not re-rated; Length economy stays the one adequate row. Backup: scratchpad `ST-119-before-intro.html`.
