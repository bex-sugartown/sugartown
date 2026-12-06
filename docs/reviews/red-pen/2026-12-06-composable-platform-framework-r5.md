# Red Pen: Seven Steps I Run Before Any Composable Platform Decision (article, PM voice)

- **Date:** 2026-12-06
- **Round:** 5, cold re-rate after round 4 Gate 2
- **Level:** strict (bar: every structure row strong, at most 1 adequate)
- **Draft:** `/Users/beckyalice/SUGARTOWN_DEV/sugartown/docs/drafts/ST-119-composable-platform-framework/ST-119-composable-platform-framework.html`
- **Prose words: 1,839** (hero 20 + body 1,692 + callout 127; tables, draft markers and citation markers excluded). Summary table: 193 words more.
  Command: `python3 -I /private/tmp/claude-502/s/489973430099/scratchpad/wc2.py <draft>` (strips `draftMarker` paragraphs, `[n]` citation links and `<table>` blocks, then whitespace-splits the text from the hero section to the citations section).
- The draft stamp's "Length 1633 body words" is stale: the same method gives 1,692 for body without hero and callout (finding A2).
- No earlier red-pen report was opened before the scorecard was written.

---

## 1. Accuracy

Sources: story bank = `/Users/beckyalice/SUGARTOWN_DEV/resume-factory/data/00 PROMPT + PROTOTYPE/Becky-Head_STORY-BANK_Master_2026.md`.

| # | Claim | Location | Outcome | Source |
|---|---|---|---|---|
| 1 | Four CMS RFPs and RFIs over seven years | Intro | Verified | Story bank Module 6 (Backroads 2017, StubHub 2019, Sephora 2021, ELC 2024) |
| 2 | More evaluations than that | Intro | Verified | Module 6 (PXM/PIM, Dynamic Media, work-management evaluations, counted separately) |
| 3 | PIM RFP ran Akeneo, Salsify, Pimcore and Riversand through one weighted scoring model with a five-year TCO line | Step 1 | Verified | Module 6 (weighted 1-4 model, five-year TCO, `PXM Vendor Assessment Scoring Master.xlsx`) |
| 4 | "I represented product." | Step 1 | Verified | Module 6, role confirmed 2026-10-09: "represented product in", never "led" |
| 5 | Riversand won | Step 1 | Verified | Module 6 (Riversand 98.64, Akeneo 81.30) |
| 6 | Callout 1: complete ecommerce site from scratch: cart, design system, CMS, design and content | Callout | Verified | Module 3, 2026-12-05 round 4 bullet |
| 7 | Callout 1: first of its kind in the org | Callout | Verified | Module 9 ("the enterprise's first headless implementation"), Module 3 |
| 8 | Callout 1: "in an org where that usually takes a year" | Callout | **Wrong** (overstates) | Module 3 gives a 9 to 12 month average, and step 4 of the draft says "nine to twelve month average". A year is the top of that range, not the usual case. Fix: A1 |
| 9 | Callout 2: headless CMS rollout on the homepage, 40-plus content types, the structure for essentially the whole site, also called the MVP | Callout | Verified | Module 12, 2026-12-05 round 4 bullet |
| 10 | Callout 2: roughly 300 million sessions and $1 billion online GMV a year (site, not homepage) | Callout | Verified | Module 0 medium version; Module 12 2026-12-05 ("describe the site, not the homepage alone"). The draft attaches it to the site. |
| 11 | Backroads: mapped all nine stages, current and future state, built personas, before the CMS RFI | Step 2 | Verified | Module 19 and Module 6 |
| 12 | tomfordbeauty.com was the first composable launch, meant to prove the approach for our use cases | Step 4 | Verified | Module 3, corrected 2026-12-05 |
| 13 | Three months, fixed by legal requirements, set for us | Step 4 | Verified | Module 3, approved public form 2026-12-05; the draft does not frame it as her goal |
| 14 | Against a nine to twelve month average for earlier rollouts | Step 4 | Verified | Module 3 |
| 15 | It launched in under three | Step 4 | Verified | Module 3 |
| 16 | Retailer's first model already under way, flat, one content type per page type | Step 4 | Verified | Module 12, corrected 2026-12-05 |
| 17 | Her condition: change a shared component in one place, every model inherits it; the button, one update or 37 (posed as a question, not a count) | Step 4 | Verified | Module 12 ("37, a hypothetical, not a count") |
| 18 | Engineering couldn't show a flat model allowed that reuse; an atomic model on references could | Step 4 | Verified | Module 12 |
| 19 | Drew the ERD, got it approved, built the 40 content types in Contentful herself, trained the team | Step 4 | Verified | Module 12 ("40 is the size of the model she built") |
| 20 | Landed early enough to ship with the launch, before the 500 pages migrated | Step 4 | Verified | Module 12 |
| 21 | "it arrived halfway through the build" | Step 4 | Handoff | Module 12 says the model was "partly built when it stopped". "Halfway" is not in the bank. |
| 22 | Token flattening after the Tom Ford launch; 4 to 6 sprints of rework or it wouldn't scale; carved out as sprints because it was caught late | Step 4 | Verified | Module 2, added 2026-12-05. "Drew the line" keeps the "made the case" guardrail and blames no one. |
| 23 | On the PIM, proving the cost would be prohibitive made a lot of decisions | Step 4 | Verified | Module 12 2026-12-05, approved public form |
| 24 | Own-platform CMS comparison: four platforms | Step 5 | Verified | `sugartown/docs/shipped/ST-177-cms-platform-comparison-aem-contentful-sanity.md` line 14 (AEM, Contentful, Storyblok, Sanity) |
| 25 | 132 claims | Step 5 | Verified | `sugartown/docs/diagrams/redpen-cms-platform-comparison.md` line 7 ("132 rows"). Note: 110 rows are `measured`, 22 are `convention` (drawing conventions and two ANALOGY rows). Each row is a claim under the diagram gate, so "132 claims" is accurate. "Every vendor claim" correctly scopes the sourcing to the 110. |
| 26 | Every vendor claim sourced to the vendor's own docs, all fetched on one date | Step 5 | Verified | Same file, lines 8 and 9 (all URLs fetched 2026-11-29, vendor documentation) |
| 27 | MACH = Microservices, API-first, cloud-native, headless [1] | Step 6 | Verified | Fetched 2026-12-06: machalliance.org MACH Maturity Assessment Whitepaper: "Microservices-based, API-first, Cloud native SaaS, Headless" |
| 28 | Each layer independently replaceable / swap it [2] | Step 6 | Verified | Fetched 2026-12-06: machalliance.org/mach-principles: "You can swap a component without a migration project." |
| 29 | Draft stamp: "1633 body words" | Metadata row | **Wrong** (stale) | Measured 1,692 by the command above. Fix: A2 |

**Counts:** 29 checkable claims. Verified 26, Wrong 2, Handoff 1.

**Stances:** 22 stances, not checked.

**Handoff list for Bex**
1. Step 4, "it arrived halfway through the build". The bank says "partly built". Is "halfway" fair? If not, use "partway".
2. For finding S3 only: the bank holds a PROPOSED StubHub figure (2026-11-09 archive sweep, `StubHub Content Ecosystem - EXPLAINER 2020(2).pdf`): "29 Stakeholder Interviews, 100 Requirements Written, 14 Workshops". It needs your ownership answer before any copy carries it.

---

## 2. Cold read

**Hero, quoted:**
- Title: "Seven Steps I Run Before Any Composable Platform Decision"
- Subheading: "Decide what you need before a vendor demo decides for you."
- No TL;DR slot. The excerpt ("The seven steps I run before a vendor demo gets to make the platform decision for me.") goes on cards, not in the hero.

**What a cold reader gets:** a senior PM's pre-decision checklist for composable platforms (what the piece is). The demo will make the decision if you haven't (why it matters). Do the deciding before the demo, in an order (what to take). All three are there by the end of the intro and its summary table.

**One job per slot:** the title names the piece. The subheading names the stakes. They don't overlap. The excerpt repeats the subheading at a different length, but it never sits next to it on the page.

**Undefined terms in the hero:** none for this audience. "Composable" is native to senior platform PM readers. TCO and VoC are spelled out the first time they appear in the body.

**Notation before argument:** the summary table comes before step 1. It earns its place: it is the skim layer and it carries the Deliverable column.

**Turn position:** the first tension sentence, "It never ends well.", is **word 54 of 1,839 (2.9%)**.

---

## 3. Scorecard (current)

**Thesis:** Decide who the platform is for, what is broken, what success looks like and when you would stop before any vendor demo; the weighting changes between companies, the order does not. Title, subheading and closer all state this. No Accuracy finding changes it.

**Skim skeleton:** the title, then seven imperative subheads (Build frameworks / Voice of customer / Pain points, not the wishlist / Success measure and stop condition first / AI, facts only / Test for structure agnosticism / Map what the decision needs), the summary table, and the closer's last line, "Then watch the demo." A 30-second reader can rebuild the thesis and the order from those alone.

| Row | Rating | Why |
|---|---|---|
| Cold open | strong | The hook (a demo, a team that thinks it's decided, "It never ends well.") lands at 2.9%. The credentials sentence follows straight after. Each hero slot does its own job. |
| Thesis clarity | strong | One claim, said the same way in the subheading and the closer. No Accuracy finding touches it. |
| Beat completeness | adequate | Setup, then decision, then outcome holds in steps 1, 2, 4 and 5, which each have a receipt. Step 3 (77 words) is method only: it claims a practice and shows no instance of it. Step 7 is method only too, but it is the mechanics step and prose by decision. **To reach strong:** S3 (needs a fact only Bex has). |
| Momentum | adequate | The turn is early. Step 4 (410 words, 22% of the piece) moves between the two unnamed employers four times: beauty group, general, retailer, then beauty group and retailer in one paragraph. The reader has to track which "the" company each sentence means just where the receipts are densest. **To reach strong:** S1. |
| Payoff | adequate | The last line spends what the subheading and hook set up ("Then watch the demo."). But the closer opens with new process material (the three deliverables), so the callback arrives in its third paragraph, after the reader has switched into new-information mode. **To reach strong:** S2. |
| Skim integrity | strong | Parallel imperative subheads, a table that is the article in seven rows, and steps that refer back by number ("the step 1 template", "the step 3 pain"). |
| Length economy | adequate | 1,839 prose words against a band that peaks around 1,600. The overage is mostly receipts and the callout. Some of it repeats a point the piece makes elsewhere: callout last line, step 5 rules sentence, step 1 doc sentence, callout duration. **To reach strong:** A1, L1, L2, L3, and a further cut of about 150 words that would have to come from step 4 or step 6. Both are decided content, so this review does not propose that cut. |
| Theme discipline | strong | Framing device: the demo as the thing that decides if you don't. Deployed at the hook, the subheading, step 1 ("whichever demo went last"), step 4 ("a demo it likes"), step 5 ("demo your Tuesday instead of their highlight reel") and the last line. It is used at the key turns, not in every paragraph. The step-number cross-references follow one rule and never break it. |

**Current: 4 strong, 4 adequate, 0 weak.** This does not meet the strict bar.

---

## 4. Findings

Net words are prose words. Every finding states the row it raises and confirms it lowers no other row.

| ID | Tier | Location | Current (verbatim, unique) | Proposed | Raises | Net words | Why |
|---|---|---|---|---|---|---|---|
| A1 | Accuracy | Callout, item 1 | `The first of its kind in an org where that usually takes a year.` | `The first of its kind in the org.` | Accuracy; Length | −6 | The bank's figure is a 9 to 12 month average, and step 4 already carries it exactly. Cutting the duration removes the overstatement and a second copy of the same fact. The callout's point (a launch, not a POC) still stands on "complete ... from scratch". Lowers nothing. If Bex wants the duration kept here, the alternative is "where that usually takes nine to twelve months" (+2 words, Accuracy only). |
| A2 | Accuracy | Draft stamp, Length row | `1633 body words` | The measured count after this round's edits (1,692 today by the command in the header) | Accuracy (metadata) | 0 reader words | The stamp is stale. Not reader-facing. |
| S1 | Structure | Step 4, paragraphs 4 and 5 | `Caught that late, the fix had to be carved out as sprints, so I drew the line: four to six sprints of rework, or the system wouldn't scale. On the retailer's PIM, cost did that job: proving the cost would be prohibitive made a lot of our decisions for us.` and `Now it goes in before the first model.` | Delete the PIM sentence from the last paragraph. Then make the retailer paragraph end: `Now it goes in before the first model. On the PIM, cost did that job: proving the cost would be prohibitive made a lot of our decisions for us.` | Momentum; Skim | −1 | Position only. The PIM sentence returns to the bank's approved public form, word for word. The step then reads beauty group, general, retailer (model and PIM), then "Back at the beauty group" (tokens), one move each way instead of four. It ends on the costliest example (caught late, carved out as sprints). Retailer, token and PIM content is unchanged, so this is not a re-proposal of decided content. Bex may still decline it as decided. Lowers nothing. |
| S2 | Structure | Closer, paragraph 1 | `Three deliverables frame the seven steps.` (the whole paragraph, ending `nothing else.`) | Move the paragraph unchanged to the end of step 7, after "Those surface before the recommendation, not after it." The closer becomes two paragraphs: weighting, then order, then "Then watch the demo." | Payoff | 0 | The smallest change that lets the closer spend the opening: no new material comes before the callback. The paragraph keeps its wording and still exists, and in step 7 it sits next to "before the recommendation goes up", which its executive view belongs with. Step 7 stays prose. Lowers nothing (Skim improves: the closer reads as the thesis alone). Fallback if Bex wants it in the closer: put it second, after "The framework doesn't change much..." (0 words). That is a weaker fix. |
| S3 | Structure | Step 3, after `That list becomes the real requirements. Everything else is optional.` | One sentence, 15 to 20 words, giving one real instance: workshops held, pain points found, or one pain point that became the deciding requirement. **Needs a fact only Bex has.** If she confirms the PROPOSED StubHub figures (handoff 2), a shape to work from is: "At StubHub that was 14 workshops and 29 stakeholder interviews, and 100 requirements came out of them." Placement is Bex's call: after "I run sessions..." may read better than after "Everything else is optional." | Beat completeness | about +17, paid for by A1, L1, L2 and L3 (−28) | Step 3 is the only step that asserts a practice with no receipt before step 7. Hiring managers read the receipts as the evidence. Do not apply until Bex has confirmed the figure and her role in it. StubHub stays named. Lowers nothing once the cuts are taken with it. |
| L1 | Sharpness | Step 5, last paragraph | `The anti-hallucination rules get written before the first prompt, and a person reads every row before it reaches a scoring meeting.` | `A person reads every row before it reaches a scoring meeting.` | Length | −11 | Says for a third time what paragraph 3 ("a saved prompt with its rules written in ... The rules:") and paragraph 4 ("No source, no claim") already said. The human-review half is new and stays. Lowers nothing. |
| L2 | Sharpness | Callout, last sentence | `Agree on the third before the evaluation starts.` | (delete) | Length | −8 | Step 1, directly above the callout, already says "Before the evaluation starts, the team needs to agree: what is a POC". Without it the callout ends on "the label hides the risk", which is the sharper line. Lowers nothing. |
| L3 | Sharpness | Step 1, last paragraph | `and put it wherever the team already reads` | `wherever the team already reads` | Length | −3 | Removes a joining phrase that adds nothing. Full sentence becomes: "Document what you build, including the gatekeeping milestones, wherever the team already reads: a deck, Confluence, SharePoint." Lowers nothing. |

**Totals by tier:** Accuracy 2 (A1, A2), Structure 3 (S1, S2, S3), Sharpness 3 (L1, L2, L3), Voice 0.

**Voice pass:** clean. No em dashes in article copy. No banned vocabulary, scanned for leverage, utilize, facilitate, delve, robust, scalable, seamless, unlock, innovative, the filler transitions, passionate and just. The repeated "What does..." and "What is...?" openings in steps 2 and 3 are deliberate rhetorical runs and are left alone. The first-person contract holds: Contentful types built by Bex (2021, bank-verified), and the AI work is directed ("I ran the vendor-fact half").

**Net words with every finding applied:** −29 without S3, about −12 with it. Prose ends at about 1,810 to 1,827.

---

## 5. Projected scorecard, every finding applied

| Row | Projected | Condition |
|---|---|---|
| Cold open | strong | unchanged |
| Thesis clarity | strong | unchanged |
| Beat completeness | **strong** | only with S3, which needs Bex's fact |
| Momentum | **strong** | S1 |
| Payoff | **strong** | S2 |
| Skim integrity | strong | unchanged (helped by S1 and S2) |
| Length economy | adequate | About 1,810 to 1,827 words, still over the 1,600 peak. The remaining overage sits in decided content: step 4 (409 words after S1) and step 6's MACH paragraph. Reaching strong would take about 150 more words cut from those, and this review does not propose that. |
| Theme discipline | strong | unchanged |

**Projected: 7 strong, 1 adequate (Length economy). This meets the strict bar, conditional on S3.**

**What only Bex can supply:**
1. The step 3 receipt (S3): one real workshop instance. The bank's PROPOSED StubHub line ("29 Stakeholder Interviews, 100 Requirements Written, 14 Workshops") needs her confirmation of the figures and of her role before it is used.
2. Handoff 1: whether "halfway through the build" is fair against the bank's "partly built".

Without S3, Beat completeness stays adequate. That makes two adequate rows, and the draft does not meet the strict bar.

---

## Gate 2 application log

- 2026-12-06: Bex approved A1, L1, L2, L3, S1 and S2 by popup. Applied to the working draft as one scripted exact replace; each current text occurred exactly once. Backup: scratchpad `ST-119-before-r5.html`.
- S3: Bex confirmed the StubHub figures and that she ran the workshops and interviews. She chose the wording by popup: "That list becomes the real requirements. Everything else is optional. At StubHub, 14 workshops and 29 stakeholder interviews produced 100 requirements." Applied.
- Handoff 2 ("halfway through the build"): Bex says it is fair; kept.
- Story bank: two bullets added after the diff was approved (`docs/drafts/ST-119-composable-platform-framework/ST-119-storybank-r5.diff`): StubHub figures confirmed and canonical (2026-11-09 sweep, candidate 1), and "halfway" as a fair public form (Module 12). Backup: scratchpad `storybank-before-r5.md`.
- A2: draft stamp updated to 1,689 body words, 1,822 with hero and callout (`wc2.py`, 2026-12-06). Net change this round: 1,839 to 1,822 prose words.
- Not yet done: a re-rate to confirm the projected 7 strong, 1 adequate.
