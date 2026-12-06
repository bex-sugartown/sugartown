# Red Pen: Seven Steps I Run on Every Composable Platform Decision (article, first-person PM), round 3

**Date:** 2026-12-05
**Round:** 3. Read cold first: Pass 0, the narrative map and the scorecard were written (and saved to a scratchpad note) before the round 1 and round 2 reports were opened. The earlier reports were then read for decisions already made and for the accuracy delta. No rating was carried forward.
**Tracking issue:** #119
**Reviewed:** working draft `docs/drafts/ST-119-composable-platform-framework/ST-119-composable-platform-framework.html` (status `drafting`, file modified 2026-12-05 05:03), rendered in the browser pane from its file URL, hero screenshotted, page text read from the rendered page.
**Sanity copy:** `drafts.35374994-a25e-436d-81c7-bf5076ef94e9`, `_rev` `CExpR06NzHRSckuOdAQhno`, `_updatedAt` 2026-08-08 (GROQ 2026-12-05). Older than the working draft: still carries the "DRAFT:" title, the old excerpt, 3 categories, no tools and no related. Not reviewed; the working draft is the copy of record.
**Guides read:** `docs/brand/master-voice-cheatsheet.md`, `docs/brand/brand-voice-guide.md`, `docs/write-pipeline-prompt.md` §3 to §5, `docs/write-blog-prompt.md` Step 2.6 (aiDisclosure values)
**Accuracy sources:** story bank (`resume-factory/data/00 PROMPT + PROTOTYPE/Becky-Head_STORY-BANK_Master_2026.md`, read only, cited by module; Anti-hallucination section and every module guardrail applied; 2026-12-05 bullets in Modules 2 and 12 override older text), the repo, Sanity (read-only GROQ), MACH Alliance primary pages fetched 2026-12-05, and the Feedback logs of rounds 1 and 2 (labelled author-confirmed).
**Audience lens:** hiring managers for senior platform PM roles, LinkedIn cross-post. Judged for commercial judgment (business cases, success measures, stop conditions) without reading as a job-search piece.

---

## Editor's verdict

This is the best version of the piece so far, and it now does the thing a hiring manager reads for: step 4 shows a stop condition changing a decision, at two companies, with a price on each ("one update, or 37?", "four to six sprints of rework"). The closer finally spends the opening ("Then watch the demo."), and the summary table plus seven imperative headings give a skimmer the whole method. Every structure row is adequate or better; nothing needs a reframe. What keeps it below strong is distribution, not quality: all of the proof sits in one 230-word paragraph at 44 to 62% of the piece, steps 2, 3, 5 and 7 carry none, and the success-measure half of step 4 has no receipt at all. Two sentences still read like a resume rather than an article (step 1's PIM line is the resume bullet nearly word for word). Not publishable as-is for three front-matter reasons, not prose: the aiDisclosure claims "all ... voice" is Bex's after three rounds of session-drafted, Bex-approved prose (#1), the byline is empty (#4), and the approved hero image (R2 #15) is not made yet. This round did not draft any of the piece; it reviews prose drafted in earlier sessions, including the step 4 example extended in round 2's Gate 2, which no red-pen row had reviewed.

## Cold read

**Hero, quoted:** eyebrow "Article"; title "Seven Steps I Run on Every Composable Platform Decision". No subheading (the `heroSection` schema has a `subheading` field; it is empty) and no TL;DR. The excerpt ("The seven steps I run before a vendor demo gets to make the platform decision for me.") is metadata: cards and link previews, not the hero.

**What a cold reader gets:** a numbered, seven-step method for choosing and building on a composable platform, from someone who has run four CMS selections. It matters because a demo can make the decision before the requirements do; the first screen asserts this ("It never ends well.") rather than showing it. The takeaway is the table: each step, what it decides, what it rules out. All three arrive by the end of the first screen, but the hero itself carries only the topic; the turn (the demo deciding for you) is in the excerpt, which the page does not show.

**One job per slot:** one slot filled (title). The intro does the subtitle's job, the table does the TL;DR's. No duplication. The empty subheading is the cheapest place to put the turn on the page (#5).

**Undefined terms in the hero and first screen:** "composable" (fair for this audience); "RFPs and RFIs" (fair); "TCO" in table row 1, undefined until never (#6; a LinkedIn reader outside procurement will not decode it); "Voice of customer" (decoded by its own row); "Structure agnosticism" (decoded by its own row, "Where the data shape lives apart from any one tool"). Mid-piece: "experience platform" in step 6 is never decoded (#13).

**Notation before argument:** none. The table is a summary, not a key.

**Turn position:** "It never ends well." at word 34 of 1,269 prose words (2.7%; script count over the rendered body, headings and the 137-word table excluded). The first concrete case lands much later: "At Sephora, the first content model" at word 580 (45.7%).

## Narrative map

**Thesis:** Write down who the platform is for, what is broken, what success looks like and when you would stop, before a demo gets a vote, and keep making the open decisions on purpose through the build.

Versions in the draft: intro ("There's a version of this work that starts with a demo... It never ends well."), excerpt ("before a vendor demo gets to make the platform decision for me"), closer ("What doesn't change is the order. Decide who it's for, what's broken, what success looks like and when you'd stop. Then watch the demo."). They agree with each other. They do not cover the whole piece: the frame is "before the demo", and it describes steps 1 to 4. Steps 5 to 7 run after the pick (step 5 "keeps implementation moving", step 7 "Before anything ships"). Round 2's title change ("on Every") widened the title to cover them; the closer still recaps steps 2 to 4 only.

Tested against Pass 1: no Wrong claim touches the thesis. The aiDisclosure (#1) is Wrong but is front matter. The step 4 example's timing (the Sephora condition was stated with the model "already under way", while para 2 says "Written after the work starts, neither one holds") pulls against the step's own rule; #2 and #9 turn it into a before-launch versus after-launch contrast, which supports the rule instead.

**Beats (article arc: setup, decision, outcome):**
- Setup: the demo that makes the decision feel made. Present, 2.7%.
- Decision: seven steps, parallel, in a sound order. Present.
- Outcome: present in step 4 only, three cases in one paragraph: Sephora (shipped with launch), Estée Lauder (four to six sprints after launch), the PIM (cost decided it). Steps 1 to 3, 5 and 7 are method without a result; step 1's PIM line names a result (Riversand won) but not what the framework did.
- Aftermath: the closer, now specific and tied to the opening.

**Skim skeleton:**
- Title: Seven Steps I Run on Every Composable Platform Decision
- Intro: "There's a version of this work that starts with a demo."
- Table: seven rows, step / what it decides / what it rules out
- 1. Build and document frameworks before you evaluate: "Before any tool comparison, build the frameworks first: requirements templates, TCO models, scoring rubrics, prioritization matrices, agreed-upon glossary."
- 2. Voice of customer: map the personas, then game the scenarios: "VoC is not a survey."
- 3. Workshop the pain points, not the wishlist: "Requirements workshops have a trap: people show up with wishlists, not pain points."
- 4. Write the success measure and the stop condition first: "Every platform investment gets a success measure and a stop condition, written down before anyone builds."
- 5. Use AI for the repeatable work and the tech gaps: "Once the process is defined (the intake forms, evaluation scoring, requirements triage, documentation templates), AI is good at running the repeatable parts."
- 6. Design for structure agnosticism: "The systems that age well weren't designed around a specific tool."
- 7. Map the diffs, gaps and decisions: "Before anything ships, I map three things: what the current state is (not what people think it is), what the target state requires, and what decisions still haven't been made."
- Closer: "What doesn't change is the order. Decide who it's for, what's broken, what success looks like and when you'd stop. Then watch the demo."

A 30-second reader reconstructs the method and the thesis from this alone. They get no receipt, which is fine for skim integrity and is the Momentum and Beats problem instead.

**Length:** 1,269 prose words (script count; headings and table excluded) plus a 137-word table. The working draft's header says 1,347; that counts something else (headings bring the script count to about 1,337) and is not article copy. Inside the article band (engagement peaks near 1,600). Sections: intro 73, step 1 199, step 2 108, step 3 69, step 4 307, step 5 149, step 6 225, step 7 and closer 139. No section spends words the thesis does not get back. Step 4's third paragraph is dense, not padded: it is the piece's payload, and the fix is paragraphing (#9), not cutting.

| Structure | Rating | Why |
|-----------|--------|-----|
| Cold open | adequate | Turn at 2.7% and the table does the TL;DR's job, but the hero carries only the topic: no subheading, so the turn lives in an excerpt the page doesn't show; "TCO" undefined on the first screen. To strong: #5 and #6. |
| Thesis clarity | adequate | Intro, excerpt and closer agree, and the closer states it in one line, but the frame ("before the demo") covers steps 1 to 4 while the title and steps 5 to 7 cover the build. To strong: needs Bex's call (Notes, "Thesis covers four of seven steps"). |
| Beat completeness | adequate | Setup and decision complete; outcome lives in step 4 only, and step 4's success-measure half has no receipt. To strong: #7 (a verified receipt for step 2), #8, plus one success-measure receipt only Bex can supply (Notes). |
| Momentum | adequate | Turn at word 34 of 1,269 (2.7%), but the first case arrives at 45.7% and steps 2 and 3 (177 words) are method only; step 4's three cases sit in one 230-word paragraph. To strong: #7 moves a case to about 25%; #2 and #9 split step 4 so its timing contrast is visible. |
| Payoff | strong | "Then watch the demo." returns to the opening and states the thesis; no status claims in the ending. |
| Skim integrity | strong | Table, seven imperative headings and a thesis-bearing closer reconstruct the method alone. |
| Length economy | strong | 1,269 prose words, under the band; no padded section; step 4's density is payload. |
| Theme discipline | adequate | Framing device: seven numbered steps plus a summary table, rule "each row names its step". Holds except row 5 ("AI for process and gaps" vs heading "Use AI for the repeatable work and the tech gaps"). The demo is used as a bookend at a sensible budget (intro, steps 4 and 7, closer). No controlling metaphor. To strong: #10. |

## What worked

- **"If halfway through we need to add an icon to it, is that one update, or 37?"** A stop condition a CFO can follow, in one question. The 37 is a hypothetical and reads as one.
- **"On the PIM, cost did that job: proving the cost would be prohibitive made a lot of our decisions for us."** Commercial judgment stated as a working fact, not a boast; "did that job" points back to the stop condition without restating it.
- **"Written first, it's a contract."** Four words that carry step 4's whole argument; the next sentence ("not against the mood in the room") names the competitor of evidence.
- **"What doesn't change is the order. Decide who it's for, what's broken, what success looks like and when you'd stop. Then watch the demo."** The payoff the first two rounds asked for: it answers the opening and the paragraph before it ("What changes is the weighting").
- **"VoC is not a survey."** A section opener that corrects the reader's assumption in five words.
- **"The key word is 'once.'"** Turns an easy-to-skim clause into the step's whole caveat.
- **The table's "What it rules out" column**, especially "Being scored by whichever demo went last" and "Carrying on because of sunk cost". Each compresses a section into a line a skimmer keeps.

## Findings

Take #2 and #9 together: #9 splits step 4's third paragraph and #2 supplies the Estée Lauder sentences of the third new paragraph. #5 and #6 move Cold open; #7 and #9 move Momentum and Beats; #10 moves Theme. Nothing here re-proposes a row applied in rounds 1 or 2, the step 6 MACH position, step 7's prose form, or removal of the Estée Lauder or PIM parts of step 4.

| # | Tier | Location | Current | Proposed | Why | Decision |
|---|------|----------|---------|----------|-----|----------|
| 1 | Accuracy | Front matter: aiDisclosure | "Drafted with Claude from a structural outline; all frameworks, judgment calls, and voice are Bex's." | "Drafted with Claude from Bex Head's outline and revised with Claude over three review rounds. Edited and approved by Bex Head; the frameworks, examples and judgment calls are hers." | "All ... voice" is contradicted by the record: step 4, merged step 5, the step 4 example (rewritten twice), step 6's narrowed sentence and the closer were session-drafted and approved by Bex as written (R1 and R2 Gate 2 logs). Frameworks, examples and judgment calls are hers (story bank Modules 2, 6, 9, 12, 19; Feedback logs). Matches the pattern of published articles ("Drafted with Claude ..., edited by Bex Head", GROQ 2026-12-05). 177 characters, under the 300 cap. | approved (2026-12-05) |
| 2 | Accuracy | Step 4, para 3, Estée Lauder sentence | "At Estée Lauder the same problem surfaced after the Tom Ford launch, in the design tokens, so I drew the line: four to six sprints of rework, or the system wouldn't scale." | "At Estée Lauder the same flattening showed up in the design tokens, after the Tom Ford launch. Caught that late, the fix had to be carved out as sprints, so I drew the line: four to six sprints of rework, or the system wouldn't scale." | "The same problem" is not what the bank records: Sephora's was a flat page-by-page content model, Estée Lauder's a three-tier token hierarchy collapsed into one (Module 2). Both are flattening, which is accurate. The added clause is the bank's own causal link (Module 2, 2026-12-05: "at ELC it landed after launch, so it had to be carved out as sprints"; Module 12) and makes the example prove para 2's rule: caught early it shipped with launch, caught late it cost sprints. No blame on engineering; "drew the line" kept, never "rebuilt" (Module 2 guardrails). Take with #9. | approved (2026-12-05) |
| 3 | Accuracy | Citations (empty) and step 6, para 4 | Citations list empty; step 6 says "Microservices, API-first, cloud-native, headless: the whole point is that each layer is independently replaceable." | Add two citations to that sentence: (1) MACH Alliance, "MACH Maturity Assessment Whitepaper", machalliance.org/insights-hub/mach-maturity-assessment-whitepaper (expands MACH as "Microservices-based, API-first, Cloud native SaaS, Headless"); (2) MACH Alliance, "MACH Principles", machalliance.org/mach-principles ("You can swap a component without a migration project."). Both fetched 2026-12-05. No copy change. | The Alliance's current pages lead with Open, Composable, Connected and no longer spell out the letters, so a reader who checks the home page will not find the expansion. Citing the whitepaper makes the claim checkable; the principles page supports "independently replaceable" in the Alliance's own words. Citation mechanics per `docs/write-pipeline-prompt.md` §6. | approved (2026-12-05) |
| 4 | Structure | Front matter: Authors | (empty in the working draft; `authors` null in Sanity) | Becky Alice Head (`person-bex`) | A piece whose point is the author's judgment has no byline. The five most recent published articles all carry `person-bex` (GROQ 2026-12-05). The aiDisclosure names Bex; the byline should too. | approved (2026-12-05) |
| 5 | Structure | Hero subheading (`heroSection.subheading`, empty) | (none) | "Decide what you need before a vendor demo decides for you." | Cold open rated adequate because the hero carries only the topic and the turn sits in the excerpt, which the page does not render. The schema already has the field. Names the turn without repeating the title's "seven steps"; the excerpt stays as the card line. | approved (2026-12-05) |
| 6 | Structure | Table, row 1, "What it decides" | "The scoring rubric, TCO model and shared glossary" | "The scoring rubric, total cost of ownership (TCO) model and shared glossary" | First use of "TCO", on the first screen, never decoded. Hiring managers know it; a LinkedIn reader outside procurement does not, and it is the piece's most commercial word. | approved (2026-12-05) |
| 7 | Structure | Step 2, end of para 2 (after "What does a VP need to never think about?") | (no receipt in step 2) | Add: "At Backroads I mapped all nine stages of the guest journey, current state and future state, and built the personas from it before the CMS RFI started." | Moves the first concrete case from 45.7% to about 25% (Momentum) and gives step 2 an outcome (Beats). Verified: Module 19 (nine guest-lifecycle stages, current- and future-state maps, persona development, fed the RFI) and Module 6 ("before the RFI even started"). Claims nothing about the implementation (Module 6 guardrail). 28 words, all receipt. | approved (2026-12-05) |
| 8 | Structure | Step 1, para 2, last sentence | "At Sephora I represented product in the PIM RFP that selected Riversand over Akeneo, Salsify and Pimcore, on a weighted scoring model with a five-year TCO." | "At Sephora the PIM RFP ran Akeneo, Salsify, Pimcore and Riversand through one weighted scoring model with a five-year TCO line. I represented product. Riversand won." | The current sentence is the resume prototype bullet nearly word for word (Module 6, prototype decision 2026-10-09); it is the one line in the piece that reads as a job application. The proposal makes the framework the subject, which is step 1's point. Verb guardrail held: "represented product", never "led" or "ran the scoring" (Module 6). Same facts, same length. | approved (2026-12-05) |
| 9 | Structure | Step 4, para 3 (whole paragraph) | One 230-word paragraph: "The stop condition is the one teams skip ... It's also the one that protects the budget. At Sephora, the first content model, already under way, was flat, one content type per page type. My condition fit in one sentence: ... I always use a button. If halfway through ... is that one update, or 37? ... It landed early enough to ship with the launch, before the 500 pages migrated. At Estée Lauder ... On the PIM, cost did that job: proving the cost would be prohibitive made a lot of our decisions for us." | Three paragraphs. (a) "The stop condition is the one teams skip, because nobody wants to plan for failure at kickoff. It's also the one that protects the budget." (b) "At Sephora, the first content model was already under way, and it was flat: one content type per page type. My condition fit in one sentence: a component used across models gets changed in one place, and every model that uses it inherits the change. My example is always a button. If halfway through we need to add an icon to it, is that one update, or 37? Engineering couldn't show that a flat, page-by-page model would allow that reuse. An atomic model, built on references, could. I drew the ERD to make the case, got it approved, then built the 40 content types in Contentful myself and trained the team on them. It landed early enough to ship with the launch, before the 500 pages migrated." (c) the #2 Estée Lauder sentences, then "On the PIM, cost did that job: proving the cost would be prohibitive made a lot of our decisions for us." | The piece's whole payload sits in one block a skimmer passes over; splitting puts Sephora (before launch) and Estée Lauder (after launch) side by side, which is para 2's argument made visible. Two wording fixes inside (b): the first sentence's four commas become a colon; "I always use a button" reads as UI advice, "My example is always a button" is what it means (Module 12: "Her standard example is the button"). No facts added or removed; Module 12 guardrails held ("the first content model", never "my"). Take with #2. | approved (2026-12-05) |
| 10 | Structure | Table, row 5, "Step" column | "5. AI for process and gaps" | "5. AI for repeatable work and gaps" | The table's rule is that each row names its step; row 5 is the one label that drifts from its heading ("Use AI for the repeatable work and the tech gaps"). Theme discipline to strong. | approved (2026-12-05) |
| 11 | Structure | Front matter: Related | Two nodes: `poc-platform-agnostic-by-design`; `market-scan-top-headless-cms-platforms-2025` | Add a third: the published article "Platform selection risk is real. Here's what reduces it." (`b764ea17-4014-4721-aa28-94255b499395`, slug `platform-selection-risk-composable-architecture`, published 2026-05-30) | Same subject, same site, already published, and neither piece would link the other. Its excerpt ("how a working POC changes the calculus more than any scoring matrix") is a natural next read from step 1. Worth Bex skimming for overlap before publish (Notes). | approved (2026-12-05) |
| 12 | Voice | Closer, para 1 | "The framework doesn't change much between engagements." | "The framework doesn't change much between companies." | "Engagements" is consultancy register and reads as a services pitch; Backroads, StubHub, Sephora and Estée Lauder were roles, not engagements (Module 0, Module 6). | approved (2026-12-05) |
| 13 | Sharpness | Step 6, para 4, last sentence | "Moving between an experience platform and MACH, in either direction, is a different data story." | "Moving between an all-in-one experience platform (a DXP) and MACH, in either direction, is a different data story." | The only undefined term past the first screen, and it sits in the step's last sentence. Keeps Bex's round 1 wording and position; adds the decode only. | approved (2026-12-05) |
| 14 | Sharpness | Step 1, para 1 | "Before any tool comparison, build the frameworks first:" | "Before any tool comparison, build the frameworks:" | "Before" already says "first". | approved (2026-12-05) |
| 15 | Sharpness | Step 1, para 2 | "This matters because evaluation fatigue is real." | "Evaluation fatigue is real." | Held in rounds 1 and 2 "until the structure settles"; step 1's structure is now settled. The next sentence carries the reason. | approved (2026-12-05) |
| 16 | Sharpness | Intro, para 1 | "a team that leaves the meeting feeling like the decision is basically made." | "a team that leaves the meeting feeling like the decision is made." | "Feeling like" already carries the hedge; "basically" softens the setup the next line ("It never ends well.") is built to land on. | approved (2026-12-05) |

## Notes to the writer (no edit proposed)

- **What would move each below-strong row to strong.** Cold open: #5 and #6. Momentum: #7, #2 and #9. Theme: #10. Thesis clarity and Beat completeness need your input (next two notes).
- **Thesis covers four of seven steps (needs your call).** The open, the excerpt and the closer all say "before the demo"; steps 5 to 7 happen after the pick, and round 2 changed the title to "on Every" to cover them. Two honest options: (a) leave it, accepting the closer is the thesis for steps 1 to 4 and the rest is method; (b) give the closer one more beat for the build half, for example "Then watch the demo. Then make the open decisions before anyone writes the first ticket." That costs the closer some of its snap. No row, because it changes the ending's shape and is yours to choose.
- **Step 4's success measure has no receipt (needs your input).** The step names "time to publish, pages migrated, cost per content change", and all three cases that follow are stop conditions. One case where a number was written down before build and the work was judged against it would complete the step. Candidates from the bank that need your answer on timing before use: the Tom Ford launch in under three months against a 9 to 12 month average (Module 3), and the 60% cut in legacy Drupal 7 fields (Module 9). Do not use either unless the target existed before the work started. Remember the struck metrics: there is no time-to-publish number for the Estée Lauder workflows (Anti-hallucination, Metrics that do not exist).
- **Step 4's timing tension.** Para 2 says a condition written after the work starts doesn't hold; the Sephora condition was stated with the model already under way. #2 and #9 reframe the pair as early versus late, which is consistent with the bank. If you stated the reuse condition before the developers built the first model, one clause saying so would remove the tension entirely; the bank's 2026-11-04 entry (Module 12) says modularity was assumed and never written down, so I have not proposed it.
- **Step 1's "Build it cold." followed by the PIM sentence implies the Sephora scoring model was built before the demos.** Unverifiable (rounds 1 and 2 flagged it too). If it was, "before the first demo" in #8 would make step 1 strong evidence rather than a credential.
- **Steps 3 and 7 have no receipts.** The bank holds a step 3 candidate that is still PROPOSED and needs your role answer: the StubHub CMS RFI deck records stakeholder interviews and workshops ("14 Workshops", 2026-11-09 archive sweep). Step 7 has none on record. Both are fine without one; a method piece does not need a case per step.
- **Hiring-manager read.** Reads as practice, not a pitch: no "I'm looking", no adjectives about the author, an owned price on each decision. The two lines that read as resume are step 1's PIM sentence (#8) and, to a lesser degree, "got it approved, then built the 40 content types in Contentful myself and trained the team on them" in step 4; the second is inside a story and earns its place. The commercial signal is TCO (step 1), success measure and stop condition (step 4), "protects the budget", "cost did that job", and the table's "rules out" column. The bank's money figures (Dynamic Media business case) stay out of public copy.
- **Step 4, "Engineering couldn't show ...".** Modules 2 and 12 say to keep blame off engineering in public. Module 12's 2026-12-05 correction records this sentence as fact and as the approved public form, so it stands. A reader may still hear it as blame; "An atomic model, built on references, could." does the work on its own if you ever want to soften it.
- **Possible overlap with "Platform selection risk is real. Here's what reduces it."** (published 2026-05-30). Same topic (vendor evaluation, POC, scoring matrix). Not reviewed here; worth a skim so the two pieces don't contradict each other on scoring matrices.
- **SEO title.** "Seven Steps on Every Composable Platform Decision" was approved in round 2 (#14) and is not re-proposed. It reads slightly off ("steps on"); "for Every" would read cleaner if you revisit it.
- **Hero image.** Approved in round 2 (#15), not made yet. Still needed before publish; alt text and caption get a Pass 1 when it exists (`pnpm validate:content --doc composable-platform-framework`).
- **Working-draft header.** "Length: 1347 body words" does not match the script count (1,269 prose words, 1,337 with headings). Not article copy.
- **Story bank Module 6.** The brief said Modules 2, 6 and 12 were corrected today. Modules 2 and 12 carry 2026-12-05 bullets; Module 6 has none (grep for "2026-12-05" and "#119" on 2026-12-05). The draft's `ST-119-storybank-module12.diff` also touches only Modules 2 and 12. Nothing in the piece depends on a Module 6 correction; flagged in case one was intended.
- **Intentional rough edges kept:** "It never ends well." (an absolute, on purpose), the question runs in steps 2 and 3, the four-fragment opening of step 6, and the "you swap it" anaphora.
- **Pass 2 mechanical results:** zero em dashes in the body and in every proposed row. No banned vocabulary from `write-pipeline-prompt.md` §4, no filler transitions, no adjective triads, no emoji. "Actually" appears twice (intro, step 3), both contrasting with a stated belief; kept. Article first-person contract holds: Bex runs sessions, draws the ERD, builds the content model in Contentful (her hands-on work, Module 12), and credits AI only for repeatable execution. Voice target: no one is scolded by name.
- **Pass 3 show, don't tell:** the summary table already covers the piece; step 4's three cases are a candidate for a small table (case, when caught, cost), but #9's paragraphing does the same job in prose and step 7 stays prose by your decision. No row.
- **Pass 3.5:** framing device only (numbered steps plus table), audited in the scorecard; no controlling metaphor.
- **No status marks** (✅, Pass, approved) and no checklist or gate in the piece, so nothing to run.

## Pass 1 claim table

| # | Claim | Location | Outcome | Source |
|---|---|---|---|---|
| C1 | Four CMS RFPs and RFIs | Intro | Verified | Story bank Module 6: Backroads RFI 2017, StubHub RFI 2019, Sephora RFP 2021, Estée Lauder RFP 2024 ("four platform decisions") |
| C2 | "over seven years" | Intro | Verified | Module 6, "across a 7-year span" (2017 to 2024); R2 Gate 2 log |
| C3 | "more evaluations than that" | Intro | Verified | Module 6: Sephora PXM/PIM RFP, Dynamic Media discovery, Workfront RFI |
| C4 | Watching organizations buy platforms before they knew what they needed | Intro | Unverifiable | First-person observation; low risk |
| C5 | "It never ends well." | Intro | Unverifiable | Opinion stated as an absolute; deliberate rough edge |
| C6 | Represented product in the Sephora PIM RFP that selected Riversand over Akeneo, Salsify and Pimcore on a weighted scoring model with a five-year TCO | Step 1 | Verified | Module 6 (PIM role entry 2026-10-09: "represented product"; weighted 1 to 4 model with a five-year TCO line) |
| C7 | Implied: the Sephora scoring model was built before the demos ("Build it cold." then the PIM sentence) | Step 1 | Unverifiable | Not recorded in Module 6; flagged in R1 and R2 |
| C8 | "Skipping that gate is how projects end up rebuilding from scratch." | Step 1 | Unverifiable | General claim; low risk |
| C9 | "I outline the personas first, then game out representative use cases" | Step 2 | Verified, one instance | Module 19: Backroads persona development within the guest-journey audit, before the RFI |
| C10 | Engineer-friendly platforms often make editors hand-edit JSON; editor-friendly ones often have APIs engineers dislike | Step 2 | Unverifiable | General practice claim; low risk |
| C11 | "I run sessions specifically to surface pain before solutions" | Step 3 | Unverifiable | Module 19 records "two structured workshops" at Backroads; their method is not recorded |
| C12 | Every platform investment gets a success measure and a stop condition, written before anyone builds (first-person practice) | Step 4 | Unverifiable | No bank record of written success measures or stop conditions as a practice; the step's own Sephora case was stated mid-build (Module 12). Confirm before publish |
| C13 | Sephora's first content model was already under way and flat, one content type per page type | Step 4 | Verified | Module 12, 2026-12-05 correction ("partly built when it stopped", "flat, one content type per page type"); authorship guardrail held ("the first content model") |
| C14 | Her condition: a component used across models changes in one place and every model inherits it | Step 4 | Verified | Module 12, 2026-12-05 |
| C15 | Button example; "one update, or 37" | Step 4 | Verified | Module 12, 2026-12-05 ("a hypothetical, not a count") |
| C16 | Engineering couldn't show a flat model allowed that reuse; an atomic model built on references could | Step 4 | Verified | Module 12, 2026-12-05; recorded as the approved public form |
| C17 | Drew the ERD to make the case, got it approved | Step 4 | Verified | Module 12, 2026-12-05 |
| C18 | Built the 40 content types in Contentful herself and trained the team on them | Step 4 | Verified | Module 12, 2026-12-05 ("built the original 40 atomic content types in Contentful herself ... trained the team") |
| C19 | Landed early enough to ship with the launch, before the 500 pages migrated | Step 4 | Verified | Module 12, 2026-12-05 ("shipped in time for launch ... before migrating the 500 pages") |
| C20 | At Estée Lauder "the same problem surfaced" in the design tokens after the Tom Ford launch | Step 4 | Unverifiable as worded | Facts Verified (Module 2, 2026-12-05: Tom Ford token structure, after launch); "the same problem" is not recorded: Sephora's was a flat content model, ELC's a collapsed token hierarchy. Module 12 says Sephora "informed" the ELC red line. #2 |
| C21 | "I drew the line: four to six sprints of rework, or the system wouldn't scale" | Step 4 | Verified | Module 2, 2026-12-05 and Lens B; guardrails held ("drew the line", not "rebuilt"; no blame on engineering) |
| C22 | On the PIM, proving the cost would be prohibitive made a lot of the decisions | Step 4 | Verified (author-confirmed) | Module 12, 2026-12-05, approved public form; R2 Feedback log |
| C23 | AI is good at running intake, scoring, triage and templates once the process exists | Step 5 | Unverifiable | Practice claim; low risk |
| C24 | AI-generated scoring matrix from scratch is generic; populating a designed one is useful | Step 5 | Unverifiable | Opinion; low risk |
| C25 | Sanity schema authoring, GROQ, webhook architecture as learnable technologies | Step 5 | Verified | Repo: `docs/ai/repo-map.md` (Sanity Studio, GROQ queries) |
| C26 | AI shortens the "read the docs" phase while the team ramps up | Step 5 | Unverifiable | Practice claim; low risk |
| C27 | "The judgment stays mine." | Step 5 | Unverifiable | Practice claim; consistent with the article contract |
| C28 | "I push for structure agnosticism" | Step 6 | Verified | Module 9: CMS-agnostic atomic model scoped against Storyblok, Contentful, Contentstack and Drupal at Estée Lauder; proven in code in SUG-127 |
| C29 | MACH = Microservices, API-first, cloud-native, headless | Step 6 | Verified | MACH Alliance, "MACH Maturity Assessment Whitepaper", fetched 2026-12-05: "Microservices-based, API-first, Cloud native SaaS, Headless". The draft drops "SaaS"; fine for the audience |
| C30 | Each MACH layer is independently replaceable | Step 6 | Verified (as the Alliance's claim) | machalliance.org/mach-principles, fetched 2026-12-05: "You can swap a component without a migration project." |
| C31 | With a monolith, that swap is a replatforming project | Step 6 | Unverifiable | General claim; consistent with Module 12 (Oracle to commercetools and Contentful) |
| C32 | Under MACH the data shape stays the same; a few field formats need a mechanical mapping; nothing remodelled; no manual cleanup | Step 6 | Unverifiable (author-confirmed) | R1 and R2 Feedback logs; narrowed wording approved in R2 Gate 2. Not re-proposed |
| C33 | Experience platform to MACH, either direction, is a different data story | Step 6 | Unverifiable (author-confirmed) | R1 Feedback log |
| C34 | "I map three things" before anything ships | Step 7 | Unverifiable | Practice claim; low risk |
| C35 | Open decisions often get made implicitly by whoever writes the first ticket | Step 7 | Unverifiable | Opinion; low risk |
| C36 | The framework doesn't change much between engagements | Closer | Unverifiable | Practice claim; "engagements" is the wrong noun for in-house roles (#12) |
| F1 | Title "Seven Steps I Run on Every Composable Platform Decision" matches the hero | Front matter | Verified | Rendered page; R2 Gate 2 log #7, #8 |
| F2 | Excerpt matches the body's claim | Front matter | Verified | Read against intro and closer |
| F3 | SEO title and description | Front matter | Verified | Description names steps 1 to 4 and the closer's "Then the demo."; title approved R2 #14 |
| F4 | Categories: Product & Platform Strategy, Content Architecture | Front matter | Verified | GROQ 2026-12-05: both documents exist |
| F5 | Tags: 7 (Vendor Evaluation, Requirements, AI Workflows, Content Modeling, Headless, Stakeholder Alignment, POC) | Front matter | Verified | GROQ 2026-12-05: all seven resolve on the Sanity draft |
| F6 | Tools: Riversand, Contentful, Sanity, Claude | Front matter | Verified | GROQ 2026-12-05: `b9727392-...`, `tool-contentful`, `tool-sanity`, `tool-claude` exist; each is named or used in the body |
| F7 | Related: two nodes | Front matter | Verified | GROQ 2026-12-05: both exist and are published (2026-05-25, 2025-11-26) |
| F8 | Authors | Front matter | Verified empty | Working draft row empty; Sanity `authors` null (GROQ 2026-12-05). #4 |
| F9 | aiDisclosure: "all frameworks, judgment calls, and voice are Bex's" | Front matter | Wrong | R1 and R2 Gate 2 logs record session-drafted prose approved as written (step 4, merged step 5, step 4 example, step 6 sentence, closer). Frameworks and judgment calls hold; "all ... voice" does not. #1 |
| F10 | Citations | Front matter | Verified empty | Rendered page: Citations list empty. #3 |
| F11 | Hero image | Front matter | Verified absent | Rendered page; approved R2 #15, not made |
| F12 | Working-draft header "1347 body words" | Draft header | Unverifiable | Script count 1,269 prose words (1,337 with headings); not article copy |
| F13 | Zero em dashes in body | Whole body | Verified | Script over the rendered body region, 2026-12-05 |

**Counts:** 49 claims. Verified 29 (C1 to C3, C6, C9, C13 to C19, C21, C22, C25, C28 to C30, F1 to F8, F10, F11, F13), of which 1 author-confirmed (C22). Wrong 1 (F9). Unverifiable 19 (C4, C5, C7, C8, C10 to C12, C20, C23, C24, C26, C27, C31 to C36, F12), of which 2 author-confirmed (C32, C33). No story-bank guardrail is broken by the current text or by any proposed row.

Fact check complete: 49 claims, 29 verified against primary sources (story bank, repo, Sanity, MACH Alliance), 20 awaiting a human (1 Wrong, 19 Unverifiable).

## Unverifiable claims

Each needs Bex's confirmation before publish.

1. C12, the first-person practice "every platform investment gets a success measure and a stop condition, written down before anyone builds". Highest-risk line for this audience: a hiring manager may ask for the last one you wrote.
2. C20, "the same problem" at Estée Lauder: #2 replaces it with "the same flattening".
3. C7, whether the Sephora PIM scoring model was built before the demos (only matters if you want "before the first demo" in #8).
4. C32, C33: author-confirmed positions on MACH migration, kept as decided.
5. C4, C5, C8, C10, C11, C23, C24, C26, C27, C31, C34 to C36: first-person practice, opinion and general claims, low risk.
6. F12: working-draft header length, internal only.

---

## Gate 2 application log

- 2026-12-05, POC callout and step 4 fix (popup approvals). Bex: "POC" gets used for three things; she votes for the third and wants the first two stopped early.
  - New calloutSection after step 1 (`sec-1`), title "Three things people call a POC", three bullets and a closing paragraph, as shown in the working draft. No brand names (Bex's choice). Figures: 40-plus content types, roughly 300 million sessions and $1 billion online GMV a year (Bex 2026-12-05; matches the Sephora figures in the JD-1010 screen sheet), "usually takes a year" (story bank Module 3: 9 to 12 month average).
  - Step 4 old: "At Estée Lauder, tomfordbeauty.com was the single proof of concept for a composable system. Its job was to prove the approach worked for our use cases, by a deadline we didn't set:"
  - New: "At Estée Lauder, tomfordbeauty.com was the first composable launch, the one meant to prove the approach worked for our use cases, by a deadline we didn't set:" (so step 4 no longer calls a launch a POC, which the callout defines as a misuse)
  - **Unreviewed changes**, status stays drafting.


- 2026-12-05, Tom Ford correction and overall deliverables (popup approvals). Bex: tomfordbeauty.com was the single POC for a composable system, to prove it worked for their use cases; the three months was a legal requirement, not a target she set.
  - Step 4 para 1 old: "At Estée Lauder the success measure for tomfordbeauty.com was a launch in three months, against a nine to twelve month average for earlier rollouts. It launched in under three."
  - New: "At Estée Lauder, tomfordbeauty.com was the single proof of concept for a composable system. Its job was to prove the approach worked for our use cases, by a deadline we didn't set: three months, fixed by legal requirements, against a nine to twelve month average for earlier rollouts. It launched in under three." (wording "fixed by legal requirements" chosen over naming the acquisition)
  - Closer, new first paragraph: "Three deliverables frame the seven steps. At the start, a deck on the process, so everyone knows how the decision will be made before anyone sees a demo. At the end, the results of all seven steps at a high level. And an executive view: the decision, its pros and the next steps, nothing else." (Bex: the start deliverable is a deck on the process; the end deliverable is the seven steps' results at a high level; plus an executive view of the decision, pros and next steps.)
  - **Unreviewed changes**, status stays drafting.


- 2026-12-05, outline round (steps 5 and 7 reframed, step 6 reframed, deliverables column). Outline approved by Bex (popup, "Outline approved, draft it"): `docs/drafts/ST-119-composable-platform-framework/ST-119-outline-steps-5-7.md`. Also approved: AI uses "demo scripts from your scenarios" and "fit matrix with evidence"; deliverables as a table column; step 6 reframed as an evaluation question with the title back to "Before Any" (reverses R2 #8; SEO title to "Seven Steps Before Any Composable Platform Decision").
  - Step 5 (`sec-4`): rewritten from the outline. Kept the approved "key word is once" paragraph; cut the build-side tech-gap and caveat paragraphs.
  - Step 6 (`sec-7`): heading "Design for" became "Test for"; para 2 replaced with the evaluation question. Paras 1, 3 and 4 (the approved MACH text) unchanged.
  - Step 7 (`sec-8`): rewritten from the outline. Kept "Open decisions are the most dangerous...first ticket."
  - Summary table: rows 5 to 7 relabelled, Deliverable column added.
  - Step 1: added "Put it wherever the team already reads: a deck, Confluence, SharePoint."
  - Title: 3 occurrence(s) back to "Before Any"; SEO title updated.
  - **Unreviewed changes:** all of the above is new prose with no red-pen row. Status stays drafting. Next: a structure-only red-pen round (Pass 0, Pass 1 on new claims, Pass 4) covering this plus the step 4 additions.
  - Receipt in step 5 ("four platforms, 132 claims, each sourced to vendor docs fetched on one date") rests on CHANGELOG ST-177: "132 claim rows, each sourced to vendor docs fetched 2026-11-29".


- 2026-12-05, batch: Bex approved all 16 rows (popup, "Approve all 16"). Also approved in the same popup: C12 "Yes now; Sephora taught me" (clause added), and a success-measure example from Module 3 (Tom Ford, launched in under three months; Bex chose it as a target set up front). The C12 clause and the Tom Ford sentences are new prose with no red-pen row: **Unreviewed changes**, status stays drafting.
  - #1: "<td>Drafted with Claude from a structural outline; all frameworks, judgment calls, and voice are Bex's.</td>" became "<td>Drafted with Claude from Bex Head's outline and revised with Claude over three review rounds. Edited and approved by Bex Head; the frameworks, examples and judgment calls are hers.</td>"
  - #3: "Microservices, API-first, cloud-native, headless: the whole point is that each layer is independently replaceable." became "Microservices, API-first, cloud-native, headless: the whole point is that each layer is independently replaceable.<a href="#cit-1">[1]</a><a href="#cit-2">[2]</a>"
  - #3: "<h2>Citations</h2>
<ol>

</ol>" became "<h2>Citations</h2>
<ol>
<li id="cit-1">MACH Alliance, MACH Maturity Assessment Whitepaper. Expands MACH as Microservices-based, API-first, Cloud native SaaS, Headless. Fetched 2026-12-05. <a href="https://machalliance.org/insights-hub/mach-maturity-assessment-whitepaper">machalliance.org</a></li>
<li id="cit-2">MACH Alliance, MACH Principles: &quot;You can swap a component without a migration project.&quot; Fetched 2026-12-05. <a href="https://machalliance.org/mach-principles">machalliance.org</a></li>
</ol>"
  - #4: "<tr><th>Authors</th><td></td></tr>" became "<tr><th>Authors</th><td>Becky Alice Head (person-bex)</td></tr>"
  - #5: "<h1>Seven Steps I Run on Every Composable Platform Decision</h1>
</section>" became "<h1>Seven Steps I Run on Every Composable Platform Decision</h1>
<p class="draftMarker">subheading</p><p>Decide what you need before a vendor demo decides for you.</p>
</section>"
  - #6: "<td>The scoring rubric, TCO model and shared glossary</td>" became "<td>The scoring rubric, total cost of ownership (TCO) model and shared glossary</td>"
  - #7: "What does a VP need to never think about?</p>" became "What does a VP need to never think about? At Backroads I mapped all nine stages of the guest journey, current state and future state, and built the personas from it before the CMS RFI started.</p>"
  - #8: "At Sephora I represented product in the PIM RFP that selected Riversand over Akeneo, Salsify and Pimcore, on a weighted scoring model with a five-year TCO." became "At Sephora the PIM RFP ran Akeneo, Salsify, Pimcore and Riversand through one weighted scoring model with a five-year TCO line. I represented product. Riversand won."
  - #9: "one paragraph (budget, Sephora, ELC, PIM)" became "three paragraphs, verbatim per row #9"
  - #2: "At Estée Lauder the same problem surfaced after the Tom Ford launch, in the design tokens, so I drew the line: four to six sprints of rework, or the system wouldn't scale." became "At Estée Lauder the same flattening showed up in the design tokens, after the Tom Ford launch. Caught that late, the fix had to be carved out as sprints, so I drew the line: four to six sprints of rework, or the system wouldn't scale."
  - #C12: "(Sephora paragraph ended at 'before the 500 pages migrated.')" became "added: "That's where the rule comes from. The condition worked, but it arrived halfway through the build. Now it goes in before the first model.""
  - #success: "The stop condition says what result would make the team pause, pivot or walk away." became "The stop condition says what result would make the team pause, pivot or walk away. At Estée Lauder the success measure for tomfordbeauty.com was a launch in three months, against a nine to twelve month average for earlier rollouts. It launched in under three."
  - #10: "<td>5. AI for process and gaps</td>" became "<td>5. AI for repeatable work and gaps</td>"
  - #11: "(node-market-scan-top-headless-cms-platforms-2025)</td>" became "(node-market-scan-top-headless-cms-platforms-2025); Platform selection risk is real. Here's what reduces it. (b764ea17-4014-4721-aa28-94255b499395)</td>"
  - #12: "doesn't change much between engagements." became "doesn't change much between companies."
  - #13: "Moving between an experience platform and MACH" became "Moving between an all-in-one experience platform (a DXP) and MACH"
  - #14: "Before any tool comparison, build the frameworks first:" became "Before any tool comparison, build the frameworks:"
  - #15: "This matters because evaluation fatigue is real." became "Evaluation fatigue is real."
  - #16: "the decision is basically made." became "the decision is made."
  - Check: every replacement asserted a single exact match.


_Empty. Gate 2 has not run._

## Feedback log

_Empty._
