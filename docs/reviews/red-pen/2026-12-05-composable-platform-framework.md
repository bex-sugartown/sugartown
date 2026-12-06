# Red Pen: Seven Steps I Run Before Any Composable Platform Decision (article, first-person PM)

**Date:** 2026-12-05
**Round:** 1 (first red-pen round on this piece)
**Tracking issue:** #119
**Reviewed:** working draft `docs/drafts/ST-119-composable-platform-framework/ST-119-composable-platform-framework.html` (status `drafting`), rendered in the browser pane, hero screenshotted
**Sanity copy:** `drafts.35374994-a25e-436d-81c7-bf5076ef94e9`, `_rev` `CExpR06NzHRSckuOdAQhno` (GROQ 2026-12-05: matches the working draft's export rev; never published). The working draft carries this round's new prose that Sanity does not have yet.
**Guides read:** `docs/brand/master-voice-cheatsheet.md`, `docs/brand/brand-voice-guide.md`, `docs/write-pipeline-prompt.md` §4
**Audience lens:** hiring managers for senior platform PM roles, LinkedIn cross-post. Judged for commercial judgment without reading as a job-search piece.

---

## Editor's verdict

The bones are good and the piece knows what it is: a practitioner's checklist that opens on the demo trap and never pretends a vendor will save you. The hook lands in 35 words, the summary table does the TL;DR's job, and the numbered steps give a skimmer the whole arc. The weak link is the new step 4, the one a hiring manager will read hardest. Its receipt is true (the Sephora PIM RFP, verified against the supplied resume facts) but it proves the wrong thing: it shows a selection made on a weighted model with a five-year TCO, which is step 1's evidence, not a stop condition that changed a decision. The second weak point is step 6's MACH paragraph, which says swapping a layer is "largely a configuration decision" two sections before step 7 warns that migration work hides from demos. The closer then spends none of what the piece earned. Not publishable as-is: Payoff rates weak, two accuracy rows need a decision, and the front matter is unfinished (title prefix, 3 categories, no tools, no related, no hero image, no `seo`). None of this needs a reframe. It is a receipt in the wrong step, one overclaim, and a closer.

## Cold read

**Hero, quoted:** eyebrow "Article"; title "Seven Steps I Run Before Any Composable Platform Decision". No subtitle, no TL;DR block. The excerpt ("A working methodology for evaluating, scoping, and building on composable platforms, without getting lost in vendor demos or scope that was never defined.") is metadata and does not render in the hero.

**What a cold reader gets:** a numbered method from someone who has done platform selections; it matters because teams buy on demos; the takeaway is "decide what you need before you watch the demo". All three are present by the end of the first screen, because the summary table sits directly under the intro and does the TL;DR's work.

**One job per slot:** only one hero slot is filled (title), so no slot duplicates another. The intro's first paragraph and the table do the subtitle and TL;DR jobs adequately. A subtitle is optional; no finding proposed.

**Undefined terms in the hero:** "composable" is assumed knowledge, which is fair for this audience. The table introduces "TCO" and "VoC"-adjacent terms; "TCO" is undefined at first use but every hiring manager in the target audience knows it. No finding.

**Notation before argument:** none.

**Turn position:** "It never ends well." at word 35 of 1,103 prose words (3%). Strong.

## Narrative map

**Thesis:** Platform decisions go right when the criteria (frameworks, personas, pain points, success and stop conditions, open decisions) are written down before anyone watches a demo or writes a ticket.

Tested against Pass 1: finding #1 (the step 4 receipt supports a different claim) and finding #2 (the MACH overclaim) do not change the thesis, but #2 undercuts it locally: if a swap is "a configuration decision", step 7's diff-mapping matters less. The thesis is never stated in one sentence anywhere; the intro implies it and the closer gestures at it ("the decisions that compose them are intentional").

**Beats (article arc: setup, decision, outcome):**
- Setup / hook: the demo that makes the decision feel made. Present, strong.
- Tension: "It never ends well." Present.
- Decision: steps 1 to 7. Present, in a sound order (criteria, people, pain, measure, execution, architecture, decisions).
- Outcome: thin. The only outcome in the piece is the Sephora selection in step 4, which is in the wrong step (#1, #5). No step shows the framework changing a result.
- Aftermath / lesson: the closer ("weighting changes") is present but generic (#6).

**Skim skeleton:**
- Title: Seven Steps I Run Before Any Composable Platform Decision
- Intro first line: "There's a version of this work that starts with a demo."
- Table: seven rows, step / what it decides / what it rules out
- 1. Build and document frameworks before you evaluate: "Before any tool comparison, build the frameworks first: requirements templates, TCO models, scoring rubrics, prioritization matrices, agreed-upon glossary."
- 2. Voice of Customer: map the personas, then game the scenarios: "VoC is not a survey."
- 3. Workshop the pain points, not the wishlist: "Requirements workshops have a trap: people show up with wishlists, not pain points."
- 4. Write the success measure and the stop condition first: "Every platform investment gets a success measure and a stop condition, written down before anyone builds."
- 5. Use AI for the repeatable work and the tech gaps: "Once the process is defined (...), AI is genuinely good at running the repeatable parts."
- 6. Design for structure agnosticism: "The systems that age well weren't designed around a specific tool."
- 7. Map the diffs, gaps, and decisions: "Before anything ships, I map three things: ..."
- Closer: "But only if the decisions that compose them are intentional."

A 30-second reader reconstructs the arc and most of the thesis from this. The closer is the weakest line in the skeleton.

**Length:** 1,103 prose words (script count, body text only, headings and table excluded; the draft's own header says 1,144 including headings). Inside the article band (engagement peaks near 1,600). Debt sits in two places: step 1 does two jobs (frameworks, then a POC/architecture gate) in about 190 words, and step 6's MACH paragraph spends 80 words on a claim the piece contradicts.

| Structure | Rating | Why |
|-----------|--------|-----|
| Cold open | adequate | Hook lands at 3%; title names the piece; no subtitle or TL;DR, but the summary table under the intro does that job. |
| Thesis clarity | adequate | Clear by implication, never stated in one sentence; #2 undercuts it in step 6. |
| Beat completeness | adequate | Setup and decision are complete; the outcome beat is one example, and it sits in a step it doesn't support (#1). |
| Momentum | adequate | Numbered steps carry the reader; step 6 sags in its MACH paragraph. Turn at word 35 of 1,103 (3%). |
| Payoff | weak | The closer does not return to the demo hook or spend the new step 4; "rewards this kind of rigor" could close any methodology piece. No status claims in it. |
| Skim integrity | strong | Table plus seven imperative headings reconstruct the arc alone. |
| Length economy | adequate | Inside band; debt in step 1's second job and step 6's last paragraph. |
| Theme discipline | n/a | No controlling metaphor and no framing device. One local plumbing image in step 6, cut by #2. |

## What worked

- **"It never ends well."** A four-word paragraph after a long, seductive one. The rhythm does the scolding, so the prose doesn't have to.
- **"Written after the work starts, neither one holds. By then the team has sunk cost and a demo it likes, and the measure bends to fit whatever got built."** This is commercial judgment shown, not claimed. "A demo it likes" is specific and a little unkind, which is the register.
- **"The POC from step 1 answers its questions against these numbers, not against the mood in the room."** Ties step 4 back to step 1 and names the real competitor of evidence: mood.
- **"What breaks when someone is on vacation?"** The best requirements question in the piece, because it is concrete and every reader has lived it.
- **"Open decisions are the most dangerous: they often get made implicitly, by whoever writes the first ticket."** Stakes, not status (cheat sheet principle 2). The table reuses it well.
- **The table's "What it rules out" column.** "Being scored by whichever demo went last" and "Wishlist features dressed up as requirements" each compress a section into a line. This column is the piece's best skim device.
- **"This isn't abstraction for its own sake. It's risk management. Platforms change. The structure should outlast them."** Four short sentences that turn an architecture preference into a business argument, which is what this audience reads for.

## Findings

Take #1 and #5 together (they move one receipt). #6 is the Payoff fix.

| # | Tier | Location | Current | Proposed | Why | Decision |
|---|------|----------|---------|----------|-----|----------|
| 1 | Accuracy | Step 4, para 3, last two sentences | "At Sephora I represented product in the PIM RFP, which selected Riversand over Akeneo, Salsify and Pimcore on a weighted scoring model with a five-year TCO. A five-year horizon is what makes a stop condition possible: it puts a number on what carrying on would cost." | Cut both sentences from step 4, so the step ends on "It's also the one that protects the budget." The receipt moves to step 1 (#5). | The facts are Verified (supplied resume facts). The inference is not: the example shows a selection on a scoring model and a TCO, not a success measure or stop condition that changed a decision. The structure proposal asked for exactly that and said "I won't invent one." A hiring manager reads this step hardest and will see the gap. See Notes for the receipt step 4 still needs. | pending |
| 2 | Accuracy | Step 6, para 4, last three sentences | "With MACH, it's largely a configuration decision. The architecture work is mostly done. You're reconnecting pipes, not rebuilding the plumbing." | "With MACH, it's a migration of one layer. Step 7 is how you find out how big that layer is." | Overclaim the piece itself contradicts: step 7 says "Diffs surface the migration work that's invisible in vendor demos" and step 1 warns of "rebuilding from scratch at month six". A CMS swap under MACH still moves content, models and every front-end query. Anyone who has run one stops trusting the piece here. Shorter, and it hands off to step 7. | modified, then approved (2026-12-05) |
| 3 | Accuracy | Intro, para 3 | "Here's the framework I actually use, built up over years of headless CMS selections, digital transformation engagements, and watching organizations buy platforms before they knew what they needed them to do." | "Here's the framework I actually use. It comes from a PIM RFP, an enterprise CMS RFP across nine vendors, and watching organizations buy platforms before they knew what they needed them to do." | "Years of headless CMS selections" is Unverifiable: the facts available show one CMS RFP (9 vendors, 3 shortlisted, 8 weeks) and one PIM RFP. The proposed line is specific and checkable (cheat sheet principle 1) and shorter. If Bex has run more CMS selections than the one on record, reject this row and keep the original. | modified, then approved (2026-12-05) |
| 4 | Structure | Title (front matter and hero) | "DRAFT: Seven Steps I Run Before Any Composable Platform Decision" (front matter); hero already renders without the prefix | "Seven Steps I Run Before Any Composable Platform Decision" | Issue #119 scope item. The slug `composable-platform-framework` is already clean; the title change is not material, so the slug stays. | pending |
| 5 | Structure | Step 1, para 2, after "Build it cold." | (no receipt in step 1) | Add: "At Sephora I represented product in the PIM RFP that selected Riversand over Akeneo, Salsify and Pimcore, on a weighted scoring model with a five-year TCO." | Step 1 names scoring rubrics and TCO models as the frameworks to build first; this receipt shows exactly those two, so it proves step 1 rather than step 4. Wording is the verified fact only. Do not add "built before the demos" unless Bex confirms it (Unverifiable list). | pending |
| 6 | Structure | Closer, para 2 | "The composable platform space rewards this kind of rigor. The flexibility these architectures promise is real. But only if the decisions that compose them are intentional." | "What doesn't change is the order. Decide who it's for, what's broken, what success looks like and when you'd stop. Then watch the demo." | Payoff rated weak. The current closer could end any methodology piece. The proposal returns to the opening demo, names steps 2 to 4 (including the new stop condition), and states the thesis in one line for the first time. Shorter by 6 words. | pending |
| 7 | Structure | Front matter: categories | Product & Platform Strategy, Content Architecture, Documentation | Product & Platform Strategy, Content Architecture | Schema prefers 2 (issue #119). Documentation describes one sub-point of step 1, not the piece. Both kept categories exist (GROQ 2026-12-05). | pending |
| 8 | Structure | Front matter: tools | (empty) | Riversand, Sanity, Claude | Each is named in the body and each has an existing tool document (GROQ 2026-12-05). Akeneo, Salsify and Pimcore have no tool documents; propose none, create none. | pending |
| 9 | Structure | Front matter: related | (empty) | "POC: Platform-agnostic by design. But was it really? Reader, yes it was." (`poc-platform-agnostic-by-design`); "Market Scan: Top Headless CMS Platforms (2025)" (`market-scan-top-headless-cms-platforms-2025`) | Both published nodes (GROQ 2026-12-05). The first is a worked case of step 6; the second is the market view a reader of step 1 wants next. Issue #119 names POC nodes as candidates. | pending |
| 10 | Structure | Front matter: `seo` | (no `seo` object) | Title: "Seven Steps Before Any Composable Platform Decision" (51 characters). Description: "Seven steps I run before any composable platform decision: frameworks, personas, pain points, a success measure and a stop condition. Then the demo." | Issue #119 scope item. Description echoes the proposed closer (#6); if #6 is rejected, end the description at "stop condition." | pending |
| 11 | Structure | Hero image | (none) | Generate via `/st-becky-boop` or a chosen illustration, with alt text naming the generation tool. No copy proposed here. | Issue #119 scope item. Alt text goes through Pass 1 when it exists. | pending |
| 12 | Voice | Headings for steps 2 and 7 | "2. Voice of Customer: map the personas, then game the scenarios"; "7. Map the diffs, gaps, and decisions" | "2. Voice of customer: map the personas, then game the scenarios"; "7. Map the diffs, gaps and decisions" | Match the summary table's labels and the piece's own no-serial-comma style ("pause, pivot or walk away"). | pending |
| 13 | Voice | Step 4, para 1 | "The stop condition says what result would make us pause, pivot or walk away." | "The stop condition says what result would make the team pause, pivot or walk away." | Unearned "us": the only first-person plural in the piece; everywhere else it is "the team". | pending |
| 14 | Voice | Step 5, para 1 | "AI is genuinely good at running the repeatable parts." | "AI is good at running the repeatable parts." | "Genuinely" is an intensifier doing nothing; the next paragraph's "The key word is 'once'" carries the emphasis. | pending |
| 15 | Voice | Step 2, para 2 | "What does a content editor actually need to do on a Tuesday?" | "What does a content editor need to do on a Tuesday?" | "Actually" appears 4 times; "on a Tuesday" already does the work here. Keeps the intro's and step 3's uses, where it contrasts with a stated belief. | pending |
| 16 | Voice | Step 7, para 1 | "what the current state actually is (not what people think it is)" | "what the current state is (not what people think it is)" | Same as #15; the parenthesis already supplies the contrast. | pending |
| 17 | Sharpness | Step 2, para 1 | "It's a structured exercise in understanding who will interact with the platform (...) and what success looks like for each." | "It's a structured map of who will use the platform (...) and what success looks like for each." | Verb hiding in a noun phrase ("exercise in understanding"); "map" matches the heading's verb. Parenthesis unchanged. | pending |

## Notes to the writer (no edit proposed)

- **Step 4 still needs a receipt.** Once #1 lands, step 4 is all method and no proof, and it is the step that shows commercial judgment. The ask is unchanged from the structure proposal: one real case where a success measure or a stop condition changed a decision (a POC that ended early, a vendor dropped when a number missed, a scope cut). If none exists that can be named, the step stands without one; do not borrow the Sephora selection for it. An alternative if Bex prefers to keep Sephora in step 4: state only what the TCO did in that RFP, in her words, once she confirms it.
- **Hiring-manager read.** The piece reads as practice, not a pitch: no "I'm looking", no adjectives about the author. The commercial-judgment signal lives in step 1 (TCO), step 4 and the table's "rules out" column. It would be stronger with one number in step 4 (see above). The opening 35 words work as a LinkedIn preview.
- **Held until the structure settles (#5 moves content into step 1):** step 1 para 2, "This matters because evaluation fatigue is real." could be "Evaluation fatigue is real." Step 1 also does two jobs (frameworks, then the POC and architecture gate); if it feels long once the Sephora sentence lands, the POC paragraph is the one to tighten, not cut, because step 4 points back to it.
- **Intentional rough edges kept:** the question runs in steps 2 and 3 ("What does... What does... What does", "What is slow? What requires...") and the "If the CMS isn't working, you swap it" anaphora in step 6 are deliberate rhythm. Flagged so a later pass doesn't "fix" them as sentence-opening repetition.
- **Show, don't tell:** the summary table satisfies issue #119's scope item; a Mermaid flow would add nothing a seven-row table doesn't already show, and would trigger the technical-diagram gate. Step 7's "three things" is short enough to stay prose.
- **aiDisclosure.** It says "Drafted with Claude from a structural outline; all frameworks, judgment calls, and voice are Bex's." This round's step 4 and merged step 5 prose was session-drafted from the approved structure. The disclosure still reads true if Bex approves the prose; worth a glance before publish.
- **Article first-person contract:** holds throughout. Bex runs sessions, maps, pushes for structure; AI is credited for repeatable execution only. No violations.
- **Pass 2 mechanical results:** zero em dashes in the body (grep of the body region; the 64 in the file are all in CSS comments and the export header). No banned vocabulary from `write-pipeline-prompt.md` §4, no filler transitions, no adjective triads, no emoji.
- **Pass 3.5:** no controlling metaphor or framing device; n/a.

## Pass 1 claim table

| Claim | Location | Outcome | Source |
|---|---|---|---|
| Represented product in the Sephora PIM RFP that selected Riversand over Akeneo, Salsify and Pimcore on a weighted scoring model with a five-year TCO | Step 4 | Verified | Resume facts supplied in the review brief |
| "A five-year horizon is what makes a stop condition possible" | Step 4 | Unsupported inference (see #1) | The example shows a selection, not a stop condition |
| "years of headless CMS selections, digital transformation engagements" | Intro | Unverifiable | Facts on record show one enterprise CMS RFP and one PIM RFP |
| MACH = Microservices, API-first, cloud-native, headless | Step 6 | Unverifiable this pass | Not fetched; MACH Alliance spells the C as "Cloud-native SaaS". Low risk |
| "With MACH, it's largely a configuration decision" | Step 6 | Wrong by the piece's own step 7 (see #2) | Step 7 para 2; step 1 para 4 |
| "The POC from step 1" | Step 4 | Verified | Step 1 para 3 and 4 define the POC and its questions |
| Sanity schema authoring, GROQ, webhooks as named technologies | Step 5 | Verified | Repo stack (`docs/ai/repo-map.md`) |
| Table rows match step headings | Table | Verified, two label mismatches (#12) | Read side by side |
| Zero em dashes in body | Whole body | Verified | grep of the rendered body region |
| 3 categories, no tools, no related, no `seo`, title prefix | Front matter | Verified | GROQ on `drafts.35374994-...`, 2026-12-05 |
| Proposed tools and related docs exist | Front matter | Verified | GROQ, published documents, 2026-12-05 |

No status marks (✅, Pass, approved) and no checklists or gates in the piece, so nothing to run.

## Unverifiable claims

Each needs Bex's confirmation before publish.

1. "built up over years of headless CMS selections, digital transformation engagements" (intro): plural selections and engagements. Finding #3 replaces it with the two RFPs on record.
2. Whether the Sephora weighted scoring model and five-year TCO were built before vendor demos. Needed only if a "before the demos" clause is added to #5.
3. "Skipping that gate is how projects end up rebuilding from scratch at month six" (step 1): reads as a general pattern; confirm Bex is comfortable it isn't taken as a specific project.
4. MACH acronym expansion (step 6): not fetched this pass; the MACH Alliance uses "Cloud-native SaaS".
5. First-person method claims ("I outline the personas first", "I run sessions specifically to surface pain", "I map three things", "I push for structure agnosticism"): the author's own practice, low risk, unverifiable from the repo.
6. aiDisclosure wording after this round's session-drafted prose (see Notes).

---

## Gate 2 application log

- 2026-12-05, row #2, modified then approved (Bex's position, see Feedback log). Applied to section `sec-7` (step 6), last paragraph.
  - Old: "With MACH, it's largely a configuration decision. The architecture work is mostly done. You're reconnecting pipes, not rebuilding the plumbing."
  - New: "With MACH, each platform still has fundamentals to account for, but the data shape stays the same, whether the platform calls it a schema or a content type. That's what makes the migration fast: content moves without transformation scripts or a round of manual cleanup afterwards. Moving between an experience platform and MACH, in either direction, is a different data story."
  - Check: `grep -c` on the new text in the working draft returned 1.


- 2026-12-05, step 4 example, new prose approved by Bex (popup, "Use it as written"). Source: story bank Module 12, Lens C (Sephora Restart); guardrails kept: "the first content model", never "my first model"; nothing claimed beyond the restart. Inserted in section `(new)` (step 4), after "It's also the one that protects the budget."
  - Text: "At Sephora, the first Contentful content model came out flat: too much duplication, no reuse. The question was whether to patch it or restart. The condition for patching fit in one sentence: the flat shape can support 40-plus content types without duplication. A couple of days of audit said it couldn't, so we stopped patching and rebuilt it as an atomic model."
  - **Unreviewed change:** 58 words of new prose, not covered by a red-pen row. Needs a Pass 1 and voice check in the next round. Until row #1 is decided, step 4 still also carries the Sephora PIM sentences after this text.
- 2026-12-05, row #3 evidence: story bank Module 6 records four CMS platform decisions (Backroads RFI 2017, StubHub RFI 2019, Sephora RFP 2021, ELC RFP stopped before demos). Unverifiable claim 1 is now Verified.


- 2026-12-05, row #3, modified then approved. Applied to the working draft (`docs/drafts/ST-119-composable-platform-framework/ST-119-composable-platform-framework.html`, section `sec-intro`, paragraph 3).
  - Old: "Here's the framework I actually use, built up over years of headless CMS selections, digital transformation engagements, and watching organizations buy platforms before they knew what they needed them to do."
  - New: "Here's the framework I actually use. It comes from four CMS RFPs and RFIs over nine years, more evaluations than that, and watching organizations buy platforms before they knew what they needed them to do."
  - Check: `grep -c` on the new sentence in the working draft returned 1. Rows 1, 2 and 4 to 17 remain pending.


_Empty. Gate 2 has not run._

## Feedback log
- 2026-12-05, row #3: Bex confirms the intro plural is true: 4 CMS RFPs/RFIs over 9 years, several further evaluations, and key stakeholder on more. Unverifiable claim 1 is now author-confirmed. Row #3 stays pending: keep the original sentence, or a revised version naming the figures.
- 2026-12-05, row #2: Bex rejects the finding as written. Her position: every platform has fundamentals to account for, but under MACH the data shape (schema or content type) stays the same, so content migrates without transformation scripts or much manual editing afterwards. Experience platform to MACH, or the reverse, is a different data story. A revised #2 carrying that position was proposed; pending her approval.
- 2026-12-05, step 7: Bex asked whether step 7 should show an architecture map and an API comparison with pros and cons. Options offered: criteria table, vendor-by-vendor table from the ST-177 claims, or a diagram. Decision: leave step 7 as prose, no structure change.
