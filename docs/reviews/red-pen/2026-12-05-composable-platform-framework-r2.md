# Red Pen: Seven Steps I Run Before Any Composable Platform Decision (article, first-person PM), round 2

**Date:** 2026-12-05
**Round:** 2. Read cold first: Pass 0, the narrative map and the scorecard were written before the round 1 report was opened. Round 1 was then read for decisions already made and for the accuracy delta.
**Tracking issue:** #119
**Reviewed:** working draft `docs/drafts/ST-119-composable-platform-framework/ST-119-composable-platform-framework.html` (status `drafting`, file modified 2026-12-05 03:20), rendered in the browser pane, hero screenshotted
**Sanity copy:** `drafts.35374994-a25e-436d-81c7-bf5076ef94e9`, `_rev` `CExpR06NzHRSckuOdAQhno`, `_updatedAt` 2026-08-08 (GROQ 2026-12-05). Older than the working draft: it has neither round 1's applied rows nor the step 4 Sephora Restart prose.
**Guides read:** `docs/brand/master-voice-cheatsheet.md`, `docs/brand/brand-voice-guide.md`, `docs/write-pipeline-prompt.md` §4
**Accuracy sources:** story bank (`resume-factory/data/00 PROMPT + PROTOTYPE/Becky-Head_STORY-BANK_Master_2026.md`, read only, cited by module; Anti-hallucination section and guardrails applied), the repo, Sanity (read-only GROQ), MACH Alliance primary pages
**Audience lens:** hiring managers for senior platform PM roles, LinkedIn cross-post. Judged for commercial judgment (business cases, success measures, stop conditions) without reading as a job-search piece.

---

## Editor's verdict

The piece is better than round 1's. Step 4 now carries a real story with a real number: a flat content model, a one-sentence condition for patching it ("40-plus content types without duplication"), a couple of days of audit, and a decision. That is the commercial judgment a hiring manager reads for, and it does not read as a pitch. The weak link is that the story proves something slightly different from the step it sits in. The step says the stop condition is "written down before anyone builds". The Sephora condition was written after the flat model was built, to decide between patch and restart. Told straight, with the unstated assumption that caused the flat model (story bank Module 12, Lens B), it becomes the reason the rule exists, which is a stronger receipt than the one on the page (#4). Step 4 also still carries the Sephora PIM sentences, which are step 1's evidence (#2, #5). The closer still spends none of what the piece earned (#6). One factual claim is contradicted by the author's own repo: step 6's "content moves without transformation scripts" (SUG-127 documents two different rich-text shapes between Sanity and Contentful). The author's position on that stands from round 1, so it is a note, not a row. Not publishable as-is: Payoff rates weak, the front matter is unfinished, and the MACH migration claim and the aiDisclosure need Bex's eyes before publish. No reframe needed.

## Cold read

**Hero, quoted:** eyebrow "Article"; title "Seven Steps I Run Before Any Composable Platform Decision". No subtitle and no TL;DR (Sanity draft: hero `subheading` null, `tldr` null). The excerpt ("A working methodology for evaluating, scoping, and building on composable platforms, without getting lost in vendor demos or scope that was never defined.") is metadata; it shows on cards and in link previews, not in the hero.

**What a cold reader gets:** a practitioner's seven-step method for platform selection; it matters because demos make decisions that requirements should; the takeaway is the seven steps, summarised in the table on the first screen. All three arrive by the end of the first screen. What a budget holder would want first (what this saved, or what it stopped) is not on the first screen; the first commercial claim lands at step 4.

**One job per slot:** one slot filled (title). The intro does the subtitle's job and the table does the TL;DR's. The excerpt repeats the title's promise in vaguer words ("a working methodology") (#9).

**Undefined terms in the hero and first screen:** "composable" (fair for this audience); "TCO" and "Voice of customer" in the table (fair for this audience); "Structure agnosticism" in table row 6 is not decoded until step 6. Low cost; no row.

**Notation before argument:** none. The table is a summary, not a key the reader must learn.

**Turn position:** "It never ends well." at word 34 of 1,396 rendered words (2.4%; body including headings and table, script count). The commercial payload starts later: step 4 at word 617 (44%), the Sephora receipt at word 747 (54%).

## Narrative map

**Thesis:** Decide the frameworks, the users, the pain, the success measure and stop condition, and the open decisions before a demo decides for you; composable flexibility only pays when those decisions are made on purpose.

The draft carries two versions: the intro's "There's a version of this work that starts with a demo... It never ends well." and the closer's "The flexibility these architectures promise is real. But only if the decisions that compose them are intentional." They agree. Neither states the thesis in one line.

Tested against Pass 1: the step 6 MACH migration claim (Wrong on repo evidence, see Notes) does not change the thesis, but it pulls against step 6's own argument: if the data shape already stayed the same across MACH platforms, the step's case for separating "the content model from the CMS that hosts it" would be unnecessary. The step 4 timing mismatch (#4) does not change the thesis; fixing it strengthens it.

**Beats (article arc: setup, decision, outcome):**
- Hook: the demo that makes the decision feel made. Present.
- Tension: "It never ends well." Present at 2.4%.
- Decision: steps 1 to 7, a sound order. Parallel, not escalating, which is right for a method piece.
- Outcome: one story (step 4, Sephora Restart), and it ends at the decision, not the result. The bank records the result (Module 12: the rebuild is what let a bulk tool later migrate 500-plus pages). Optional row #10.
- Aftermath: the closer ("weighting changes") is present but generic (#6).

**Skim skeleton:**
- Title: Seven Steps I Run Before Any Composable Platform Decision
- Intro: "There's a version of this work that starts with a demo."
- Table: seven rows, step / what it decides / what it rules out
- 1. Build and document frameworks before you evaluate: "Before any tool comparison, build the frameworks first: requirements templates, TCO models, scoring rubrics, prioritization matrices, agreed-upon glossary."
- 2. Voice of Customer: map the personas, then game the scenarios: "VoC is not a survey."
- 3. Workshop the pain points, not the wishlist: "Requirements workshops have a trap: people show up with wishlists, not pain points."
- 4. Write the success measure and the stop condition first: "Every platform investment gets a success measure and a stop condition, written down before anyone builds."
- 5. Use AI for the repeatable work and the tech gaps: "Once the process is defined (...), AI is genuinely good at running the repeatable parts."
- 6. Design for structure agnosticism: "The systems that age well weren't designed around a specific tool."
- 7. Map the diffs, gaps, and decisions: "Before anything ships, I map three things: ..."
- Closer: "But only if the decisions that compose them are intentional."

The skimmer gets the whole method and none of the proof: the only receipt sits in the middle of step 4's third paragraph.

**Length:** 1,144 body words (text blocks, the draft's own count); 1,396 rendered with headings and table. Inside the article band (engagement peaks near 1,600). Step 4 is now the longest section (248 words) because it carries two Sephora examples; step 6 is next (219), most of it the MACH paragraph. Both debts are addressed by #2 and #4.

| Structure | Rating | Why |
|-----------|--------|-----|
| Cold open | adequate | Hook at 2.4%, title names the piece, table does the TL;DR's job. No first-screen signal of commercial stakes; excerpt repeats the title vaguely (#9). |
| Thesis clarity | adequate | Implied by intro and closer, never stated in one line. Step 6's MACH migration claim pulls against step 6's own argument (Notes). |
| Beat completeness | adequate | Setup and decision complete; outcome is one story that stops at the decision (#10). |
| Momentum | adequate | Turn at word 34 of 1,396 (2.4%). Steps are parallel, so momentum is carried by the numbering; the strongest section sits at 44 to 62%. |
| Payoff | weak | The closer returns to neither the demo hook nor step 4; "rewards this kind of rigor" could end any methodology piece (#6). No status claims in it. |
| Skim integrity | adequate | Table and imperative headings reconstruct the method alone; the skeleton carries no receipt. |
| Length economy | adequate | Inside band; debt in step 4's second example and step 6's MACH paragraph. |
| Theme discipline | adequate | Framing device: seven numbered steps plus a summary table. Rules: (1) each table row names its step; (2) every step runs before the platform decision. Rule 1 holds except row 4's label (#17) and R1's two heading mismatches (#16). Rule 2 bends at step 5 ("keeps implementation moving while the team ramps up") and step 7 ("Before anything ships") (#8, taste call). No controlling metaphor. |

## What worked

- **"The condition for patching fit in one sentence: the flat shape can support 40-plus content types without duplication."** A decision reduced to a testable sentence with a number in it. This is the line a hiring manager quotes back in an interview.
- **"A couple of days of audit said it couldn't"**. The cost of the test is stated, and it is small. That is the commercial argument for stop conditions in seven words.
- **"Written after the work starts, neither one holds. By then the team has sunk cost and a demo it likes, and the measure bends to fit whatever got built."** Still the best paragraph in the piece. "A demo it likes" is a little unkind, which is the register.
- **"It never ends well."** Four words after a long, seductive paragraph; the rhythm does the scolding.
- **"What breaks when someone is on vacation?"** The most concrete requirements question in the piece.
- **"Open decisions are the most dangerous: they often get made implicitly, by whoever writes the first ticket."** Stakes, not status (cheat sheet principle 2).
- **The table's "What it rules out" column.** "Being scored by whichever demo went last" compresses step 1 into one line.
- **"This isn't abstraction for its own sake. It's risk management. Platforms change. The structure should outlast them."** Turns an architecture preference into a business argument.

## Findings

Take #2, #4 and #5 together: they settle step 4 (one story, told as the reason for the rule) and move the PIM receipt to step 1, where it proves scoring rubrics and TCO models. #1 is the fallback if #4 is rejected. #10 is optional and only makes sense with #4. #6 is the Payoff fix. #8 is a taste call.

| # | Tier | Location | Current | Proposed | Why | Decision |
|---|------|----------|---------|----------|-----|----------|
| 1 | Accuracy | Step 4, para 3 | "A couple of days of audit said it couldn't, so we stopped patching and rebuilt it as an atomic model." | "A couple of days of audit said it couldn't, so we restarted with an atomic model." | The story bank records a decision between patch and restart, then "we restarted" (Module 12, Lens C). "Stopped patching" says patching was under way, which the source does not record. Shorter. Folded into #4 if #4 is approved. New. | superseded by the 2026-12-05 rewrite |
| 2 | Accuracy | Step 4, para 3, last two sentences | "At Sephora I represented product in the PIM RFP, which selected Riversand over Akeneo, Salsify and Pimcore on a weighted scoring model with a five-year TCO. A five-year horizon is what makes a stop condition possible: it puts a number on what carrying on would cost." | Cut both sentences from step 4. The receipt moves to step 1 (#5). | The facts are Verified (Module 6). The link is not: the bank records the five-year TCO as a selection criterion, not as a stop condition, so the second sentence implies something the record does not hold. With the Restart in place, step 4 has its own receipt and the PIM example now reads as a second "At Sephora" in one paragraph. Carries R1 #1. | approved (2026-12-05) |
| 3 | Accuracy | Step 1, para 4 | "Skipping that gate is how projects end up rebuilding from scratch at month six." | "Skipping that gate is how projects end up rebuilding from scratch." | "At month six" reads as a specific project and has no receipt (R1 Unverifiable list item 3, never resolved). The Sephora rebuild in step 4 is not recorded at month six, and a reader will connect the two. Shorter. New. | approved (2026-12-05) |
| 4 | Structure | Step 4, para 3, from "At Sephora, the first..." to the end of the Restart example | "At Sephora, the first Contentful content model came out flat: too much duplication, no reuse. The question was whether to patch it or restart. The condition for patching fit in one sentence: the flat shape can support 40-plus content types without duplication. A couple of days of audit said it couldn't, so we stopped patching and rebuilt it as an atomic model." | "At Sephora, the first Contentful content model came out flat: too much duplication, no reuse. I had assumed modularity was a given and never wrote it down, so no requirement caught it. The question became patch or restart. The condition for patching fit in one sentence: the flat shape can support 40-plus content types without duplication. A couple of days of audit said it couldn't, so we restarted with an atomic model. That sentence goes in the requirements now, before anyone builds." | The step's rule is "written down before anyone builds"; the example's condition was written after the build, so as it stands it illustrates a mid-course test, not the rule. Module 12 Lens B supplies the missing beat in Bex's own words (she assumed modularity was a given and never made it a requirement; "Now the data shape goes in the requirements and gets checked before build"). That turns the example into the reason the rule exists, and an owned failure reads as judgment, not a pitch. Guardrails kept: "the first content model", never "my model"; no hands-on build claim. With #2, step 4's third paragraph drops from about 103 words to 82. Reviews the Restart prose added after round 1 with no row. New. | superseded by the 2026-12-05 rewrite |
| 5 | Structure | Step 1, para 2, after "Build it cold." | (no receipt in step 1) | Add: "At Sephora I represented product in the PIM RFP that selected Riversand over Akeneo, Salsify and Pimcore, on a weighted scoring model with a five-year TCO." | Step 1 names scoring rubrics and TCO models as the frameworks to build first; this receipt shows both. Wording is the Verified fact only (Module 6). Do not add "built before the demos" unless Bex confirms it. Carries R1 #5. | approved (2026-12-05) |
| 6 | Structure | Closer, para 2 | "The composable platform space rewards this kind of rigor. The flexibility these architectures promise is real. But only if the decisions that compose them are intentional." | "What doesn't change is the order. Decide who it's for, what's broken, what success looks like and when you'd stop. Then watch the demo." | Payoff rated weak in both rounds. The proposal answers the first closing paragraph ("What changes is the weighting"), returns to the opening demo, names steps 2 to 4 including the stop condition, and states the thesis in one line for the first time. 6 words shorter. Carries R1 #6. | approved (2026-12-05) |
| 7 | Structure | Front matter: title | "DRAFT: Seven Steps I Run Before Any Composable Platform Decision" | "Seven Steps I Run Before Any Composable Platform Decision" (or the #8 wording, if #8 is approved) | Issue #119 scope item; the hero already renders without the prefix. Slug `composable-platform-framework` unchanged. Carries R1 #4. | approved (2026-12-05) |
| 8 | Structure | Title (front matter and hero) | "Seven Steps I Run Before Any Composable Platform Decision" | "Seven Steps I Run on Every Composable Platform Decision" | Taste call. The title's rule is "before the decision", but step 5's tech-gap paragraph runs while "the team ramps up" and step 7 runs "before anything ships", both after the platform is picked. "On every" covers before and during, and "every" is a firmer claim than "any". Reject to keep the current title; nothing else depends on it except #14's SEO title. New. | approved (2026-12-05) |
| 9 | Structure | Front matter: excerpt (cards, link previews) | "A working methodology for evaluating, scoping, and building on composable platforms, without getting lost in vendor demos or scope that was never defined." | "The seven steps I run before a vendor demo gets to make the platform decision for me." | The excerpt is what a LinkedIn or card reader sees under the title. "A working methodology" restates the title in vaguer words; the proposal carries the piece's tension (the demo deciding) in 17 words instead of 24. New. | approved (2026-12-05) |
| 10 | Structure | Step 4, end of para 3 (optional; only with #4) | (the example ends at the decision) | Add: "The rebuild is why we could later migrate 500-plus pages with a bulk tool instead of by hand." | The only story in the piece stops at the decision; this is its outcome, and the piece's only result number. Source: Module 12 ("later migrate 500-plus pages with a bulk tool instead of by hand") and Module 4. Says nothing about who built the tool. Adds 18 words, all receipt. New. | superseded by the 2026-12-05 rewrite |
| 11 | Structure | Front matter: categories | Product & Platform Strategy, Content Architecture, Documentation | Product & Platform Strategy, Content Architecture | Schema prefers 2 (issue #119). Documentation describes a sub-point of step 1. Both kept categories exist (GROQ 2026-12-05). Carries R1 #7. | approved (2026-12-05) |
| 12 | Structure | Front matter: tools | (empty) | Riversand, Contentful, Sanity, Claude | Each is named in the body and has a published tool document (GROQ 2026-12-05: `b9727392-...` Riversand, `tool-contentful`, `tool-sanity`, `tool-claude`). Contentful is new since round 1 (the Restart example). Akeneo, Salsify and Pimcore have no tool documents; create none. Carries R1 #8, modified. | approved (2026-12-05) |
| 13 | Structure | Front matter: related | (empty) | `poc-platform-agnostic-by-design`; `market-scan-top-headless-cms-platforms-2025` | Both published nodes (GROQ 2026-12-05). The first is a worked case of step 6; the second is the market view a reader of step 1 wants next. Carries R1 #9. | approved (2026-12-05) |
| 14 | Structure | Front matter: `seo` | (no `seo` object) | Title: "Seven Steps Before Any Composable Platform Decision" (51 characters), or "Seven Steps on Every Composable Platform Decision" if #8 is approved. Description: "Seven steps I run before any composable platform decision: frameworks, personas, pain points, a success measure and a stop condition. Then the demo." | Issue #119 scope item. Description echoes #6; if #6 is rejected, end it at "stop condition." Carries R1 #10. | approved (2026-12-05) |
| 15 | Structure | Hero image | (none) | Generate via `/st-becky-boop` or a chosen illustration, alt text naming the generation tool. No copy proposed. | Issue #119 scope item; alt text gets a Pass 1 when it exists. Carries R1 #11. | approved, not yet done (image to generate) |
| 16 | Voice | Headings, steps 2 and 7 | "2. Voice of Customer: map the personas, then game the scenarios"; "7. Map the diffs, gaps, and decisions" | "2. Voice of customer: map the personas, then game the scenarios"; "7. Map the diffs, gaps and decisions" | Match the table's labels and the piece's no-serial-comma style ("pause, pivot or walk away"). Carries R1 #12. | approved (2026-12-05) |
| 17 | Voice | Table, row 4, first column | "4. Success and stop conditions" | "4. Success measure and stop condition" | The heading says "success measure", and the step is careful to call it a measure, not a condition. Matches the heading. New. | approved (2026-12-05) |
| 18 | Voice | Step 4, para 1 | "The stop condition says what result would make us pause, pivot or walk away." | "The stop condition says what result would make the team pause, pivot or walk away." | Generic "us"; the rest of the step says "the team". The Sephora "we" is a real team and stays. Carries R1 #13, reason updated. | approved (2026-12-05) |
| 19 | Voice | Step 5, para 1 | "AI is genuinely good at running the repeatable parts." | "AI is good at running the repeatable parts." | Intensifier doing nothing; "The key word is 'once'" carries the emphasis. Carries R1 #14. | approved (2026-12-05) |
| 20 | Voice | Step 2, para 2 | "What does a content editor actually need to do on a Tuesday?" | "What does a content editor need to do on a Tuesday?" | "Actually" appears 4 times in the body (script count); "on a Tuesday" already does the work. Carries R1 #15. | approved (2026-12-05) |
| 21 | Voice | Step 7, para 1 | "what the current state actually is (not what people think it is)" | "what the current state is (not what people think it is)" | Same as #20; the parenthesis supplies the contrast. Carries R1 #16. | approved (2026-12-05) |
| 22 | Sharpness | Step 2, para 1 | "It's a structured exercise in understanding who will interact with the platform (...) and what success looks like for each." | "It's a structured map of who will use the platform (...) and what success looks like for each." | Verb hiding in a noun phrase; "map" matches the heading's verb. Parenthesis unchanged. Carries R1 #17. | approved (2026-12-05) |

## Notes to the writer (no edit proposed)

- **Step 6, the MACH migration claim (author position stands, R1 Feedback log).** Pass 1 classifies "the data shape stays the same, whether the platform calls it a schema or a content type" and "content moves without transformation scripts" as Wrong on the repo's own evidence. SUG-127 (`docs/shipped/zArchive/2026/SUG-127-contentful-vercel-poc-platform-vendor-evaluation.md`, lines 64, 75, 84) records that Sanity rich text is a block array and Contentful rich text is a tree, that the slug is nested in one and flat in the other, and that Contentful content was created by CMA scripts. Those are the two headless platforms the piece's readers will think of. The MACH Alliance's own principles page does support the swap half ("You can swap a component without a migration project.", machalliance.org/mach-principles, fetched 2026-12-05), but it is an advocacy body's claim and says nothing about data shape. No row, because the position was decided in round 1. If Bex wants a version that keeps the stance and survives a technical hiring manager, the narrowest change is to the second sentence only, for example "That's what makes the migration fast: the content model carries over, so you map fields instead of redesigning them." Hers to take or leave.
- **Step 6, the MACH letters.** Verified against the MACH Alliance maturity whitepaper (2023): Microservices, API-first, Cloud-native SaaS, Headless. The piece's "cloud-native" drops "SaaS"; fine for this audience. The Alliance's current principles pages lead with Open, Composable, Connected and no longer spell out the letters; a reader who checks will find the expansion only in older Alliance material. No change needed.
- **"Moving between an experience platform and MACH, in either direction, is a different data story."** Applied in round 1 with Bex's wording, so no row. "Experience platform" is undefined for a reader outside CMS work (a DXP, AEM-style); the sentence also ends the step on an aside rather than on step 6's point.
- **Intro, "four CMS RFPs and RFIs over nine years".** Author-confirmed in the R1 Feedback log. The bank's Module 6 dates the four CMS decisions 2017 to 2024 ("a 7-year span"); nine years reads correctly only as 2017 to today. A hiring manager comparing it with a LinkedIn timeline may count seven. "Since 2017" would make the span checkable; Bex's call.
- **Commercial judgment, hiring-manager read.** The piece reads as practice, not a pitch: no "I'm looking", no adjectives about the author, one owned failure if #4 lands. The commercial signal lives in step 1 (TCO, rubric), step 4 (success measure, stop condition, budget) and the table's "rules out" column. A business case with money in it is absent. The story bank's only one (Module 25) carries vendor pricing that the bank marks as off public material, so it stays out. The approved resume form of Module 25 (storage grew from 15 TB to 60 TB in a year; three options framed; PRD; business case presented to the Enterprise Architecture Council) is public and is a business-case receipt if Bex ever wants one in step 1 or 4; it would add words and is not proposed.
- **Held until the structure settles (#5 inserts into step 1, para 2):** "This matters because evaluation fatigue is real." could be "Evaluation fatigue is real." Step 1 still does two jobs (frameworks, then the POC and architecture gate); if it feels long once #5 lands, tighten the POC paragraph rather than cut it, because step 4 points back to it.
- **aiDisclosure.** "Drafted with Claude from a structural outline; all frameworks, judgment calls, and voice are Bex's." The step 4 Restart example was session-drafted from the story bank and approved "as written" (R1 Gate 2 log). The facts and the judgment are Bex's; whether "voice" is still all hers after session-drafted prose is her call before publish.
- **Intentional rough edges kept:** the question runs in steps 2 and 3, the four-fragment list opening step 6, and the "If the CMS isn't working, you swap it" anaphora are deliberate rhythm, not sentence-opening repetition.
- **Pass 2 mechanical results:** zero em dashes in the body (all 64 in the file sit in CSS and the export header). No banned vocabulary from `write-pipeline-prompt.md` §4, no filler transitions, no adjective triads, no emoji. Article first-person contract holds: Bex runs sessions and makes calls; AI is credited only for repeatable work. Voice target: the piece scolds no one by name; the only blame (#4) is aimed at Bex, which the bank supports (Module 12, Lens B).
- **Step 7 stays prose** (R1 Feedback log). No table, diagram or API comparison proposed.
- **Pass 3.5:** framing device only (numbered steps plus table), audited in the scorecard; no controlling metaphor.
- **No status marks** (✅, Pass, approved) and no checklist or gate in the piece, so nothing to run.

## Pass 1 claim table

| # | Claim | Location | Outcome | Source |
|---|---|---|---|---|
| C1 | Four CMS RFPs and RFIs | Intro | Verified | Story bank Module 6: Backroads RFI 2017, StubHub RFI 2019, Sephora RFP 2021, Estée Lauder RFP 2024 |
| C2 | "over nine years" | Intro | Unverifiable (author-confirmed) | R1 Feedback log, 2026-12-05. Module 6 dates the four decisions across "a 7-year span"; nine years holds as 2017 to 2026 |
| C3 | "more evaluations than that" | Intro | Verified | Module 6: Sephora PXM/PIM RFP, Dynamic Media discovery, Workfront RFI |
| C4 | Watching organizations buy platforms before they knew what they needed | Intro | Unverifiable | First-person observation; low risk |
| C5 | "Skipping that gate is how projects end up rebuilding from scratch at month six" | Step 1 | Unverifiable | No receipt; reads as a specific project (#3) |
| C6 | "I outline the personas first, then game out representative use cases" | Step 2 | Verified, one instance | Module 6 / 19: Backroads 2017, personas and guest-journey audit before the RFI |
| C7 | Engineer-friendly platforms often make editors hand-edit JSON; editor-friendly ones often have APIs engineers dislike | Step 2 | Unverifiable | General practice claim; low risk |
| C8 | "I run sessions specifically to surface pain before solutions" | Step 3 | Unverifiable | Practice claim; Module 25 records her running cross-functional requirements sessions, not their method |
| C9 | The first Contentful content model at Sephora came out flat: too much duplication, no reuse | Step 4 | Verified | Module 12 source facts; authorship guardrail kept ("the first", not "my") |
| C10 | The question was whether to patch it or restart | Step 4 | Verified | Module 12, Lens C |
| C11 | The condition for patching: the flat shape can support 40-plus content types without duplication | Step 4 | Verified | Module 12, Lens C, near verbatim |
| C12 | A couple of days of audit said it couldn't | Step 4 | Verified | Module 12, Lens C |
| C13 | "so we stopped patching and rebuilt it as an atomic model" | Step 4 | Unverifiable | Module 12 records "we restarted"; no patching under way is recorded (#1). The atomic rebuild itself is Verified |
| C14 | Represented product in the Sephora PIM RFP | Step 4 | Verified | Module 6 ("ran or led" the PXM/PIM RFP; the piece understates) |
| C15 | Riversand selected over Akeneo, Salsify and Pimcore on a weighted scoring model with a five-year TCO | Step 4 | Verified | Module 6 (weighted 1 to 4 model, five-year TCO line, Riversand 98.64 vs Akeneo 81.30) |
| C16 | "A five-year horizon is what makes a stop condition possible" (as tied to the PIM RFP) | Step 4 | Unverifiable | Module 6 records the TCO as a selection criterion only (#2) |
| C17 | AI is good at running intake forms, scoring, triage and templates once the process exists | Step 5 | Unverifiable | Practice claim; low risk |
| C18 | Sanity schema authoring, GROQ, webhook architecture named as learnable technologies | Step 5 | Verified | Repo: `docs/ai/repo-map.md` (Sanity, GROQ); webhooks in `docs/shipped/SUG-67-dynamic-trust-reporting-pipeline.md` and SUG-127 |
| C19 | "The judgment stays mine." | Step 5 | Unverifiable | Practice claim; consistent with the article contract |
| C20 | "I push for structure agnosticism" | Step 6 | Verified | Module 9: CMS-agnostic atomic model scoped against four platforms at Estée Lauder; proven in code in SUG-127 |
| C21 | MACH = Microservices, API-first, cloud-native, headless | Step 6 | Verified | MACH Alliance, "MACH Maturity Whitepaper", 2023-07-11 (machalliance.org/insights-hub/mach-maturity-assessment-whitepaper): "Cloud-Native SaaS" |
| C22 | Each MACH layer is independently replaceable | Step 6 | Verified (as the Alliance's claim) | machalliance.org/mach-principles, fetched 2026-12-05: "You can swap a component without a migration project." |
| C23 | With a monolith, that swap is a replatforming project | Step 6 | Unverifiable | General claim, consistent with Module 12 (Oracle to commercetools and Contentful). A MACH member article (machalliance.org/insights-hub/data-in-a-mach-vs-monolithic-tech-setup, 2022) is a lead, not a citation |
| C24 | Under MACH "the data shape stays the same, whether the platform calls it a schema or a content type" | Step 6 | Wrong (repo evidence); author position stands | SUG-127 lines 64, 75, 84: rich text is a block array in Sanity and a tree in Contentful; slug nested vs flat. R1 Feedback log records Bex's position |
| C25 | "content moves without transformation scripts or a round of manual cleanup afterwards" | Step 6 | Wrong (repo evidence); author position stands | Same SUG-127 lines; Contentful entries created by CMA scripts (line 185). Not proposed for edit (Notes) |
| C26 | Experience platform to MACH, either direction, is a different data story | Step 6 | Unverifiable (author-confirmed) | R1 Feedback log |
| C27 | "I map three things" before anything ships | Step 7 | Unverifiable | Practice claim; low risk |
| C28 | The framework doesn't change much between engagements | Outro | Unverifiable | Practice claim; low risk |
| C29 | Table rows match step headings | Table | Verified, three label mismatches | Read side by side (#16, #17) |
| C30 | aiDisclosure: "all frameworks, judgment calls, and voice are Bex's" | Front matter | Unverifiable | Step 4 Restart prose was session-drafted from the story bank and approved as written (R1 Gate 2 log); confirm before publish |
| C31 | Zero em dashes in body | Whole body | Verified | Script over the rendered body region |
| C32 | Front matter: "DRAFT:" prefix, 3 categories, no tools, no related, no `seo`, no TL;DR, no hero subheading | Front matter | Verified | GROQ on `drafts.35374994-...`, 2026-12-05 |
| C33 | Proposed tools (Riversand, Contentful, Sanity, Claude) exist as published tool documents | Front matter | Verified | GROQ, 2026-12-05 |
| C34 | Proposed related nodes exist and are published | Front matter | Verified | GROQ, 2026-12-05 |

**Counts:** 34 claims. Verified 18 (C1, C3, C6, C9 to C12, C14, C15, C18, C20 to C22, C29, C31 to C34). Wrong 2 (C24, C25, both on repo evidence, author position stands). Unverifiable 14 (C2, C4, C5, C7, C8, C13, C16, C17, C19, C23, C26 to C28, C30), of which 2 are author-confirmed (C2, C26). No story-bank guardrail is broken by the current text; #4's proposed wording was checked against the Module 12 authorship guardrail.

## Unverifiable claims

Each needs Bex's confirmation before publish.

1. C2, "over nine years": author-confirmed; see Notes on the 7-year span.
2. C5, "rebuilding from scratch at month six": #3 cuts "at month six".
3. C13, "stopped patching": #1 or #4 replaces it with the bank's "restarted".
4. C16, the five-year horizon as a stop-condition enabler: #2 cuts it.
5. C30, aiDisclosure "voice are Bex's" after session-drafted step 4 prose.
6. C4, C7, C8, C17, C19, C23, C27, C28: first-person practice and general claims, low risk, not checkable from the repo or the bank.

## Round 1 pending rows: carried or superseded

Rows #2 and #3 were applied in round 1 and are not re-proposed.

| R1 row | Status in round 2 | Reason |
|---|---|---|
| #1 Cut PIM sentences from step 4 | Carried as #2 | Still in step 4, after the Restart example |
| #4 Remove "DRAFT:" title prefix | Carried as #7 | Prefix still in front matter (GROQ 2026-12-05) |
| #5 Add PIM receipt to step 1 | Carried as #5 | Step 1 still has no receipt |
| #6 New closer | Carried as #6 | Closer unchanged; Payoff still weak |
| #7 Categories to 2 | Carried as #11 | Still 3 |
| #8 Tools | Carried as #12, modified | Contentful added: now named in step 4 |
| #9 Related | Carried as #13 | Still empty; both nodes still published |
| #10 `seo` object | Carried as #14 | Still absent; title alternative added for #8 |
| #11 Hero image | Carried as #15 | Still none |
| #12 Heading labels, steps 2 and 7 | Carried as #16 | Unchanged |
| #13 "us" to "the team" | Carried as #18, reason updated | "us" is no longer the only first-person plural (the Sephora "we" is a real team), but it is still generic |
| #14 "genuinely" | Carried as #19 | Unchanged |
| #15 "actually" in step 2 | Carried as #20 | Unchanged |
| #16 "actually" in step 7 | Carried as #21 | Unchanged |
| #17 "exercise in understanding" | Carried as #22 | Unchanged |

None superseded.

---

## Gate 2 application log

- 2026-12-05, batch: Bex approved all remaining rows ("we can accept all findings and then re-run red-pen"). #8 taken, so #7 applied as part of it (prefix dropped) and #14 uses the "on Every" SEO title. Front matter rows carry Sanity _ids. #15 (hero image) approved but not done: needs `/st-becky-boop` or a chosen illustration.
  - #3: "rebuilding from scratch at month six." became "rebuilding from scratch."
  - #6: "<p>The composable platform space rewards this kind of rigor. The flexibility these architectures promise is real. But only if the decisions that compose them are intentional.</p>" became "<p>What doesn't change is the order. Decide who it's for, what's broken, what success looks like and when you'd stop. Then watch the demo.</p>"
  - #8: "Seven Steps I Run Before Any Composable Platform Decision" became "Seven Steps I Run on Every Composable Platform Decision"
  - #7: "<td>DRAFT: Seven Steps I Run on Every" became "<td>Seven Steps I Run on Every"
  - #9: "<td>A working methodology for evaluating, scoping, and building on composable platforms, without getting lost in vendor demos or scope that was never defined.</td>" became "<td>The seven steps I run before a vendor demo gets to make the platform decision for me.</td>"
  - #11: "<td>Product &amp; Platform Strategy, Content Architecture, Documentation</td>" became "<td>Product &amp; Platform Strategy (category-product-platform-strategy), Content Architecture (category-content-architecture)</td>"
  - #12: "<tr><th>Tools</th><td></td></tr>" became "<tr><th>Tools</th><td>Riversand (b9727392-5ca1-45a5-9a5e-ca1e838ac650), Contentful (tool-contentful), Sanity (tool-sanity), Claude (tool-claude)</td></tr>"
  - #13: "<tr><th>Related</th><td></td></tr>" became "<tr><th>Related</th><td>POC: Platform-agnostic by design. But was it really? Reader, yes it was. (2246d8e1-9d1a-469e-b0d5-f0d19e3f3f07); Market Scan: Top Headless CMS Platforms (2025) (node-market-scan-top-headless-cms-platforms-2025)</td></tr>
<tr><th>SEO title</th><td>Seven Steps on Every Composable Platform Decision</td></tr>
<tr><th>SEO description</th><td>Seven steps I run before any composable platform decision: frameworks, personas, pain points, a success measure and a stop condition. Then the demo.</td></tr>"
  - #14: "(no seo object)" became "SEO title and description rows added to front matter"
  - #16: "Voice of Customer: map the personas" became "Voice of customer: map the personas"
  - #16: "Map the diffs, gaps, and decisions" became "Map the diffs, gaps and decisions"
  - #17: "<td>4. Success and stop conditions</td>" became "<td>4. Success measure and stop condition</td>"
  - #18: "would make us pause, pivot or walk away." became "would make the team pause, pivot or walk away."
  - #19: "AI is genuinely good at running the repeatable parts." became "AI is good at running the repeatable parts."
  - #20: "What does a content editor actually need to do on a Tuesday?" became "What does a content editor need to do on a Tuesday?"
  - #21: "what the current state actually is (not what people think it is)" became "what the current state is (not what people think it is)"
  - #22: "It's a structured exercise in understanding who will interact with the platform" became "It's a structured map of who will use the platform"
  - Check: 3 title occurrence(s) replaced; every replacement asserted an exact single match (title: all occurrences).


- 2026-12-05, C2 ("over nine years"), approved by Bex (popup, "Change to 'over seven years'"). Section `sec-intro`, para 3: "four CMS RFPs and RFIs over nine years" became "four CMS RFPs and RFIs over seven years". Source: story bank Module 6, four CMS decisions 2017 to 2024. C2 now Verified.


- 2026-12-05, step 4 example extended (popup, "Sephora, ELC and the PIM line"). Section `(new)`, para 3.
  - Old: "I drew the ERD to make the case, we got consensus, and that's the model we built."
  - New: "I drew the ERD to make the case, got it approved, then built the 40 content types in Contentful myself and trained the team on them. It landed early enough to ship with the launch, before the 500 pages migrated. At Estée Lauder the same problem surfaced after the Tom Ford launch, in the design tokens, so I drew the line: four to six sprints of rework, or the system wouldn't scale."
  - Sources: Bex 2026-12-05 (author-confirmed); story bank Modules 12 and 2, guardrails kept ("drew the line", not "rebuilt"; no blame on engineering). Internal context on developer familiarity and speed pressure kept off the page.


- 2026-12-05, step 4 example rewritten on Bex's corrected facts (popup, "Use it as written"; first sentence adjusted to "already under way" per her answer "Partly built when we stopped"). Section `(new)`, para 3, after "It's also the one that protects the budget."
  - Old: "At Sephora, the first Contentful content model came out flat: too much duplication, no reuse. The question was whether to patch it or restart. The condition for patching fit in one sentence: the flat shape can support 40-plus content types without duplication. A couple of days of audit said it couldn't, so we stopped patching and rebuilt it as an atomic model. At Sephora I represented product in the PIM RFP, which selected Riversand over Akeneo, Salsify and Pimcore on a weighted scoring model with a five-year TCO. A five-year horizon is what makes a stop condition possible: it puts a number on what carrying on would cost."
  - New: "At Sephora, the first content model, already under way, was flat, one content type per page type. My condition fit in one sentence: a component used across models gets changed in one place, and every model that uses it inherits the change. I always use a button. If halfway through we need to add an icon to it, is that one update, or 37? Engineering couldn't show that a flat, page-by-page model would allow that reuse. An atomic model, built on references, could. I drew the ERD to make the case, we got consensus, and that's the model we built. On the PIM, cost did that job: proving the cost would be prohibitive made a lot of our decisions for us."
  - Rows #1, #4, #10 superseded; row #2 applied by this replacement (PIM sentences cut from step 4).
- 2026-12-05, row #5 applied (its move was part of the approved rewrite). Section `sec-1`, para 2, appended after "Build it cold.": "At Sephora I represented product in the PIM RFP that selected Riversand over Akeneo, Salsify and Pimcore, on a weighted scoring model with a five-year TCO."
  - "37" is a hypothetical inside a question, not a count. "Proving the cost would be prohibitive" is author-confirmed, Bex's words.


- 2026-12-05, C24/C25 step 6 wording, approved by Bex (popup, "Use the narrowed wording"). Applied to section `sec-7`, last paragraph.
  - Old: "That's what makes the migration fast: content moves without transformation scripts or a round of manual cleanup afterwards."
  - New: "That's what makes the migration fast: a few field formats, like rich text, need a mechanical mapping, but nothing gets remodelled and there's no round of manual cleanup afterwards."
  - Check: `grep -c` on the new sentence in the working draft returned 1. "There's no round of manual cleanup" stays author-confirmed, not Verified.


_Empty. Gate 2 has not run._

## Feedback log
- 2026-12-05, C24/C25 (step 6): Bex holds that field-format differences (rich text, slug) are the exception, not the rule. Correction to the evidence: SUG-127 line 185 records CMA scripts that created Contentful content types and seed entries for the Sugartown POC, not a transformation of migrated content; the Sephora migration scripts were Oracle ATG to a new atomic model, a remodel, not like for like. C25 downgraded from Wrong to Unverifiable. C24 stands as narrowed: model shape carries across; rich text (block array vs document tree) and slug (object vs string) need a mechanical field mapping. Proposed wording names the mapping as small; pending Bex approval.
- 2026-12-05, step 4 Sephora example (A / #1 / #4): Bex corrects the facts. The 40-plus content types came later. The first proposal was flat, by page type. Her condition: a component repeated across models is updated structurally in one place and every model inherits the change (her standard example: adding icon support to a button, one place or 37). Engineering could not show a flat page-by-page model allowed reuse; an atomic model using references could. She made the case with an ERD and got consensus. For the PIM (and the dynamic imaging feature), proving the cost would be prohibitive made many of the decisions. Rows #1, #4 and #10 superseded by a rewrite built on these facts; pending approval. Open: story bank Module 12 says engineering built the first model; Bex now says "initial proposal".
- 2026-12-05, step 4 guardrail correction: Bex built the second, atomic model herself: ERD, review and approval, then the original 40 content types in Contentful, documented, and trained the team. Earlier session wording "claims nothing beyond the restart" understated her role. Further facts: the change landed early enough to ship with launch, before the 500-page migration; this informed her ELC red line (4 to 6 sprints of token rework after the Tom Ford launch, to scale). Context for the writer, not the page: developers in both roles were new to modular content and component structure, and speed pressure made the conversation hard to get.
