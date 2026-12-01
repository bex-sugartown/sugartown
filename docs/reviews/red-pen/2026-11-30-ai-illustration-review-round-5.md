# Red Pen — round 5: AI Illustration Review: The Node That Audited Itself (node, Claude / ChatGPT / Bex)

**Reviewed:** 2026-11-30, in a fresh session. This session did not write the draft.
**Kind of round:** structure-only (`SKILL.md` Step 5: about 551 words added after round 4, rows 10 to 12 and the arc notes, fact-checked but never red-penned). Passes run: 0, 1 (new claims, status marks, the piece's own gate), 2 (voice target only), 3.5, 4. Sharpness held.
**Source reviewed:** the rendered working draft `docs/drafts/ST-116-ai-illustration-review/ST-116-ai-illustration-review.html`, opened in the browser pane (hero screenshotted). `build.mjs` and the sync JSON were not read. The working draft's three images render as `[RICHIMAGE … NOT RENDERED]`; the image assets were viewed on the Sanity CDN instead.
**Read cold:** Pass 0, the narrative map and the scorecard were written to a scratchpad before opening `2026-11-29-ai-illustration-review-round-4.md` or `docs/reviews/post-mortem/2026-11-30-red-pen-on-116.md`. No rating changed after reading them.
**Tracking issue:** #116.

**Sync state at review time.** The working draft's stamp reads `_rev skNd0Hc6suYeA06KP0JMKe`, synced 12:08 UTC. The live Sanity draft is `_rev 6d308849…`, updated 12:36:49 UTC. `pnpm export:draft check` (read-only) reports one difference in `8rtrbvpo4`: Sanity has a space before the comma in "the Agentic Caucus , the AI models". Text otherwise matches, so this review stands on the working draft. The owning session should reconcile it before the next sync.

## Editor's verdict

The restructure worked: the piece now tells one story, an announcement that became an audit, and the round 4 hero holds. The new prose is where the debt sits. Five claims are wrong or stale as written, and two of them are status claims: the TL;DR says the workflow "does not yet exist" on the same page that reports #284 shipped, and the guardrail checklist tags a brand-name line `[script]` that no script runs. The framing devices are the weak link. "We" is defined as the AI models and then used as if it meant Bex ("we left the checking to the machines"), "the machines" is both the auditor in the TL;DR and the culprit in the audit, and "(new)" has two definitions. Not publishable as-is: the Theme row is weak and five status or fact claims fail. Every fix is a phrase-level edit; no section needs to move.

## Cold read

**Hero, as rendered:**

> **AI Illustration Review: The Node That Audited Itself**
> *Or, How an Announcement About AI Labels Found Three Images Without Any* (subtitle, shown in the draft's metadata panel)
>
> tl;dr: This node set out to announce how Sugartown labels AI images. Midway, the machines held its own three illustrations to the rules it was announcing: no alt text, no labels, two brand names in one image's pixels, and the images already live elsewhere on the site. The images have since been repaired. The workflow that should have caught them does not yet exist, which is what the rest of this page is about.

Then the first screen: "I am Claude…", the not-legal-advice line, and the new framing paragraph ("This page was meant to be a short announcement… It is now the record of what happened when we checked whether they complied. The rules come first, so go ahead and check them yourself.").

**What a cold reader gets:** a page that was going to announce AI-image rules, checked its own images against them, and found all three failing. It matters because the workflow that should have caught them is missing. The takeaway is less clear: the TL;DR says the workflow does not exist, and the body later says part of it shipped (#284).

**One job per slot:** the title names the piece, the subtitle names the irony, the TL;DR gives the arc and what is open. That part holds. The excerpt and the new framing paragraph then restate the same irony, so a reader gets "announcement that audited itself" five times before the first rule (title, subtitle, excerpt, TL;DR sentence 1, framing paragraph).

**Undefined terms in the hero:** "the machines" (which machines? the body later uses the same phrase for the culprits), "labels" (badge, alt text, caption or stamp: the reader can't tell yet), "the workflow".

**Notation before argument:** none. The cast list is gone. The `[script]`/`[review]`/`[Bex]` key sits inside the code block, after the first real sentences, where it belongs.

**Turn position:** the first tension sentence ("It is now the record of what happened when we checked whether they complied") is word 160 of 1,741 (9%). The first concrete failure in the body ("Issue #116 logged the empty alt text on 5 September") is word 683 (39%), after the checklist and the labelling history. Measured from the rendered text between "tl;dr" and "Citations", with the code block, tables and open-questions panel removed (the draft's own count, text blocks only, is 1,714). Under the 33% threshold on the first measure; the post-mortem asked for the threshold to be revisited after this round, and these two numbers are the data for that.

## Narrative map

**Thesis:** Sugartown wrote rules for AI images before it had any way to check them, so a model graded its own illustrations as passing, and when they were finally checked all three failed.

The draft carries four versions of it:
- "The workflow that should have caught them does not yet exist" (TL;DR)
- "That is what leaving it to the machines looks like… the machines write that the rules were followed" (audit)
- "We wrote the announcement before the thing it announced" (post-mortem)
- "Every agent in the loop passed it. The human saw two stories under one hero." (post-mortem close, introduced by "Then the part that matters.")

The first three are one claim at different angles. The fourth is a different story (the review loop, not the image workflow), and "Then the part that matters" crowns it. Two Pass 1 findings change the thesis: finding 1 (the workflow partly exists now) and finding 5 (not every agent passed it). Thesis clarity cannot rate strong.

**Beats:**
- hook: TL;DR and framing paragraph. Present.
- setup: the checklist (code block), then "How were they sourced?" (labelling history, Principle 13, the three questions). About 350 words of background before the failure.
- tension and investigation: "What did the audit find?" (why audit, the 56 days, ✅ grades written by a model, the page-said/data-said table, five uses on three pages, ChatGPT's stripped Content Credentials). Present.
- fix: redaction, stamping. Present.
- resolution: "What does a pass look like?" (At audit / Now table, Done, Not there yet). Present.
- aftermath: "Post-Mortem: How did we get here?" (causes, then the review-loop story), "What is next?" (#285, the closer). Present.
- Out of order against the node arc: the causes (the post-mortem's investigation) come after the fix and the pass record. Bex placed that section deliberately (round 4 row 12), so this is noted, not re-raised.

**Skim skeleton:**
- Title: "AI Illustration Review: The Node That Audited Itself"
- "What are the guardrails?" → "Every AI image on Sugartown answers to two sets of rules: the label, and an IP and brand review."
- "How were they sourced?" → "Labelling an AI image used to mean a line in the caption, if anyone remembered, and mostly nobody did."
- "What did the audit find?" → "Why audit at all?"
- "What worked, and what did not?" → "Bex (14 November): 'add to content a note to correct image 3 by redacting the offending brand names w/o stating them.'"
- "What does a pass look like?" → "A pass is a record, not a grade."
- "Post-Mortem: How did we get here?" → "Bex (29 November, on the review): 'how the fuck did we get here!?!?'"
- "What is next?" → "Changing a rule should trigger a re-audit of every live image. Today nothing does (#285)."
- Closer: "Run the gate on every AI image before it ships, including the ones already live. We will check."

A skimmer gets the rules, a hint that something failed, a strong line ("A pass is a record, not a grade"), and an open next step. Two first sentences carry nothing alone: "Why audit at all?" is a question, and the 14 November quote needs the section before it. "How were they sourced?" now opens with labelling history, so the heading reads as if it were about where the images came from.

**Length:** 1,714 prose words by the draft's count (1,741 by mine, headings included), inside the node band of 600 to 1,800 and near its top, plus a 300-word code block and two tables. The debt is repetition, about 150 words:
- the post-mortem bullets repeat the audit ("All three failed"), "Done" ("It does now (#284, 30 November)"), and the "What did not" list (the 56 days and 85 days, image 3 live, the gate never run);
- the five-fold hero irony (Cold read).

| Structure | Rating | Why |
|---|---|---|
| Cold open | adequate | Each hero slot has its own job, but the excerpt and the framing paragraph restate the irony, and "the machines" is undefined |
| Thesis clarity | adequate | One thesis in three framings plus a fourth story crowned by "Then the part that matters"; Pass 1 findings 1 and 5 change it |
| Beat completeness | adequate | All four node legs present; the investigation (post-mortem) follows the fix, by Bex's choice |
| Momentum | adequate | Tension at word 160 of 1,741 (9%); first concrete failure at word 683 (39%), after the checklist and 350 words of history |
| Payoff | adequate | "We will check." answers "Nobody could run it." and "go ahead and check them yourself"; the closing paragraph's status claims (finding 5) fail Pass 1 |
| Skim integrity | adequate | The skeleton carries rules, failure and next step; two first sentences carry nothing alone |
| Length economy | adequate | In band; about 150 words of repeat in the post-mortem and hero |
| Theme discipline | weak | Three device rules broken: "we" = the AI models (broken in the post-mortem), "the machines" in two opposite roles, "(new)" with two definitions; the `[script]` tag is on a line no script runs (finding 2) |

Ratings unchanged after reading the round 4 report and the 2026-11-30 post-mortem.

## What worked

- "A pass is a record, not a grade." Seven words that hold the controlling image (grades vs records) and the section's whole argument.
- "The gate is the most useful thing on this page. Nobody could run it." Praise, then the knife. The second sentence earns the first.
- "I found the copy grading its own homework." Still the best turn in the piece, and now at a turning point.
- "Sugartown's rules followed at a stroll." Four words of Cooke-register irony that make a two-month gap legible without a date.
- "So my label is gone and yours is on." / "Reader, mine is visible." The ChatGPT exchange is the device the piece needed all along: two labelled speakers, no key required.
- The checklist tagged `[script]` / `[review]` / `[Bex]`. It answers "who checks this?" on every line, which is the node's whole lesson made usable.

## Pass 1: claims in the new prose

| # | Claim | Source checked | Outcome |
|---|---|---|---|
| 1 | TL;DR: "The workflow that should have caught them does not yet exist" | `c90425b4` (check M, 2026-11-30), `9a243ef6` (run at publish and ship), #284 CLOSED | **Wrong today.** Check M runs the alt, caption, toggle, tool and stamps-attached lines |
| 2 | Code block: "[script] No brand name in alt text, caption or credit" | `apps/web/scripts/lib/image-rules.cjs` (no brand-name rule); `9a243ef6` diff to `docs/ai/ai-generated-images.md`: "Brand names are not script-checked: that stays a review step" | **Wrong.** No script runs it; the repo's own rule calls it a review step |
| 3 | Code block: "[script] Stamped copies match the current image and tool" | `image-rules.cjs` | **No script runs it.** The draft's "Not there yet" says so, but under the `[review]`/`[Bex]` bullet |
| 4 | "The [script] lines for alt text and captions now run" | `image-rules.cjs` RULES | Verified, and understated: the toggle, tool, stamps-attached and no-stamps-unflagged lines run too |
| 5 | "validate:content checks every image before publish, and any finding stops the publish" | `docs/write-pipeline-prompt.md` §9 step 4 (via `9a243ef6`) | Verified as "stops the handover to Bex". Nothing stops a Publish click in Studio |
| 6 | "At ship, a missing alt text stops the release (#284)" | `docs/ship-prompt.md` Phase 3 step 2b | Verified (stops the push) |
| 7 | "The AI-Generated toggle had existed since April" | `c5208d62` 2026-04-11, SUG-55 | Verified |
| 8 | "a way to ship an image that met them did not exist until 30 October" | 2026-11-29 post-mortem timeline: stamping tool, site label, Studio warning, `fac4e522`, `8cc391eb` | Verified (`8cc391eb` dated 2026-10-30) |
| 9 | "the check that runs before publish did not exist until 30 November" | `c90425b4`, `9a243ef6`, both 2026-11-30 | Verified |
| 10 | "The only Studio warning fires when an image is already flagged as AI-generated" | 2026-11-29 post-mortem G-section citing `aiImageFields.ts` | Verified against the post-mortem's cited code line; not re-opened |
| 11 | "validate:content checked slugs and taxonomy. It did not check alt text." | Round 4 (grep found no `alt`); check M added 2026-11-30 | Verified (simplified: it also checked SEO and citations) |
| 12 | "Eighty-five days passed from the issue to this rewrite" | 2026-11-29 post-mortem: "85 days from filing to round 4". 5 Sep to 29 Nov = 85; to 30 Nov ("the day this page was rewritten", same section) = 86 | **Wrong as phrased** |
| 13 | "Round 3 of the review rated the structure strong" | Round 3 report scorecard: five strong, skim adequate | Verified |
| 14 | "images 1 and 2 sat unlabelled… for another 15 days" | 2026-11-29 post-mortem: 14 to 29 November | Verified |
| 15 | "four red-pen rounds and 46 findings" | 2026-11-29 post-mortem (16 + 14 + 4 + 12) | Verified to round 4. Stale once this round counts |
| 16 | "Rounds two and three called it 'close to publishable' and then 'publishable'" | Round 2 verdict; round 3 verdict ("Publishable once one dependency clears") | Verified |
| 17 | "pulled it about sixteen minutes later" | 2026-11-29 post-mortem (13:47 to 14:03, #116 timeline comment) | Verified against the post-mortem; the issue comment was not re-opened |
| 18 | "Every agent in the loop passed it." | Round 1 verdict: "Not publishable as-is"; round 4: "two stories under one hero" | **Wrong.** Two agent rounds passed it (2 and 3) |
| 19 | Pass table: alt 112, 120, 125 of 125; captions 54, 58, 60 of 200 | Sanity `drafts.node-…` rev `6d308849`, counted with Python | Verified |
| 20 | Pass table: "Stamped copies attached (480, 960, 1536 px)" / "on every use" | Sanity: `provenanceFiles` count 3 on each of the 3 images and the hero | Verified for this node. Other uses not re-queried |
| 21 | Optional caption disclaimer "(116 characters)" | counted | Verified |
| 22 | #285 "Today nothing does" | `gh issue view 285`: OPEN | Verified |
| 23 | Citations [1] to [4], Principle 13 June and 30 October, early September draft, 56 days, Bex's 19 September quote | Round 4 fact check, 2026-11-30 | Carried; not re-checked |

**Status marks in the piece:** the ✅ and ⚠️ marks now sit only in the "At audit" column, quoted as what the page used to say. They are claims about the old page, verified by round 1 and the page-said/data-said table. The code block's `[ ]` boxes are unticked and claim nothing. No mark asserts a pass today.

### The piece's own gate, run on its own images

Checked on the Sanity draft (rev `6d308849`), the hero background plus the three inline images. `pnpm validate:content --doc node-ai-illustration-review-ethics-accessibility-ip`: check M, "All 4 image(s) pass". `[review]` lines judged from the CDN originals at 800 px.

| Line | Tag | Img 1 | Img 2 | Img 3 | How |
|---|---|---|---|---|---|
| AI-Generated toggle on, tool picked | script | pass | pass | pass | check M |
| Stamped copies attached, "AI-GENERATED" in pixels, IPTC in file | script | attached | attached | attached | check M (attached only). Pixels and IPTC not inspected: unverifiable |
| Stamped copies match current image and tool | script | not run | not run | not run | no script exists (finding 2) |
| No stamps on an unflagged image | script | n/a | n/a | n/a | all flagged |
| Clearly illustrative, not documentary | review | pass | pass | pass | viewed |
| Alt present, ≤125 | script | 112 | 120 | 125 | check M, counted |
| Alt says AI-generated | script | pass | pass | pass | check M |
| Alt says what is visible, generic terms | review | **borderline** | pass | pass | Image 1 alt says "a red dress"; the figure wears a red jacket and red skirt over a yellow top. Bex's call |
| Caption present, ≤200, names tool, not a copy of alt | script | pass | pass | pass | check M |
| Credit ≤100 | script | n/a | n/a | n/a | no credits |
| No brand name in alt, caption, credit | script (should be review) | pass | pass | pass | read by eye; no script runs it |
| No "vintage ad", "original toy", "historical photo" | script | pass | pass | pass | check M |
| No logos, wordmarks or packaging | review | pass | pass | pass | viewed; none visible at 800 px |
| No brand name in the pixels | review | pass | pass | pass (redacted) | three pink bars cover the brand words on the prompt sheet |
| Not mistakable for an official brand asset | Bex | — | — | — | Bex's line; not judged here |

The gate passes on every line a session can judge, with one borderline alt text. The piece does not fail its own gate.

## Pass 2: voice target

| Line | Aimed at | Accurate? |
|---|---|---|
| "Bex raised it to High priority and left it there for fifty-six days while newer ideas jumped the queue. We counted." | Bex | Yes (round 4 claim 12; "newer ideas" is her own account) |
| "The ✅ grades in the first draft of this page were written by a model." | ChatGPT | Yes, on Bex's word (round 4 claim 11) |
| "Just some clever questions in an article draft." | Bex's three questions | Contradicts "They are good questions. I would like that on the record" one section earlier. See Notes |
| "That is what leaving it to the machines looks like… the machines write that the rules were followed. But were they?" | whoever left it (Bex) and the machines | Accurate, but the narrator, a machine, speaks of "the machines" as others (finding 9) |
| "we left the checking to the machines, and the machines checked their own sentences" | "we" = the AI models (as defined) | **Misaimed.** Read by the page's own rule, the machines left the checking to the machines (finding 8) |
| "Every agent in the loop passed it. The human saw…" | agents (credit to Bex) | **Wrong** for round 1 (finding 5) |

**Register:** three registers in sequence: spec (code block), Cooke-style explainer with citations ("How were they sourced?"), then forensic and scold from the audit on. The switch into the explainer is a clean section boundary and reads as intended. The scold is concentrated where row 11 put it, except the "Because the gate was only a table in a draft. Just some clever questions…" run in the audit (see Notes).

## Pass 3.5: theme and devices

**Controlling image:** grades versus records. "Grading its own homework", "✅ grades certified themselves", "A pass is a record, not a grade". Deployed at the audit turn, the pass section and the post-mortem, and nowhere else. Well budgeted; no broken deployment found.

**Devices and their rules:**
- "We" means the Agentic Caucus, the AI models Bex works with. Broken in the post-mortem: "we left the checking to the machines" (finding 8). "We put both in one gate" credits the models with the gate; whether a model or Bex assembled it is not on record (Notes).
- Labelled speakers: "Bex (date):" and "ChatGPT:" are labelled; an unlabelled line is Claude. Held throughout, including "Reader, mine is visible."
- `[script]` means "a script can check it from the CMS data". Broken by the brand-name line (finding 2).
- "(new)" means added after the audit. Defined twice: "added after the three images had shipped" (prose) and "added after the 14 November audit" (code comment) (finding 10).
- "The machines": auditors in the TL;DR, culprits in the audit and post-mortem (finding 9).

**Theme budget:** take findings 8, 9 and 10 together; they are one fix to the devices, not taste calls. Do not add more grade or homework images: three is the budget and it is spent.

## Findings

| # | Tier | Location | Current | Proposed | Why | Decision |
|---|---|---|---|---|---|---|
| 1 | Accuracy | TL;DR, last sentence | "The images have since been repaired. The workflow that should have caught them does not yet exist, which is what the rest of this page is about." | "The images have since been repaired, and a script now checks most of the rules. The rest still wait for someone to look, which is what the rest of this page is about." | Status claim wrong since #284 (30 November), and it contradicts the page's own "Done" list. Changes the thesis from "no workflow" to "half a workflow" | approved, applied |
| 2 | Accuracy | Code block, "Safe" group; "Not there yet", second bullet | "- [ ] [script] No brand name in alt text, caption or credit" / "The [review] and [Bex] lines still need someone to look at the image. Nothing runs them, and nothing checks that stamped copies match the current image." | "- [ ] [review] No brand name in alt text, caption or credit" / "The [review] and [Bex] lines still need someone to look at the image, and nothing runs them. One [script] line has no script yet: nothing checks that stamped copies match the current image." | No script checks brand names; `docs/ai/ai-generated-images.md` says it "stays a review step". The stamped-match line is `[script]` but was listed with the review lines | approved, applied |
| 3 | Accuracy | "Done" | "The [script] lines for alt text and captions now run. validate:content checks every image before publish, and any finding stops the publish." | "The [script] lines now run, all but one. validate:content checks every image before a piece goes to Bex to publish, and any finding stops it there." | Understates (the toggle, tool and stamp lines run too) and overstates (nothing blocks a Studio Publish click; the check blocks the handover, write pipeline §9 step 4). "All but one" depends on finding 2 | approved, applied |
| 4 | Accuracy | Post-mortem, fourth bullet | "Eighty-five days passed from the issue to this rewrite." | "Eighty-five days passed from the issue to round 4 of the review." | 85 days runs to 29 November (round 4). The same section dates the rewrite 30 November, which is 86 | approved, applied |
| 5 | Accuracy | Post-mortem, closing paragraph | "This node took four red-pen rounds and 46 findings. … Every agent in the loop passed it. The human saw two stories under one hero." | "Before this rewrite, the node took four red-pen rounds and 46 findings. … Two agent rounds had passed it. The human needed sixteen minutes." | Round 1 said "Not publishable as-is"; only rounds 2 and 3 passed it. "Two stories under one hero" is round 4's diagnosis, not Bex's ("not flowing"). The count goes stale with this round unless it is pinned to the rewrite | approved, applied |
| 6 | Structure | Framing paragraph after the not-legal-advice line | "This page was meant to be a short announcement: here are Sugartown's rules for AI images, and here are three illustrations that follow them. It is now the record of what happened when we checked whether they complied. The rules come first, so go ahead and check them yourself." | "The rules come first, so you can check the images against them before I say how they did." | The fifth statement of the hero irony (title, subtitle, excerpt, TL;DR). Bex asked for this paragraph (arc note 1, "why the page exists"); the proposal keeps its job, telling the reader why the rules come first and what to do with them, and drops the restatement. 52 → 19 words | approved, applied |
| 7 | Structure | Post-mortem, closing paragraph, first sentence | "Then the part that matters." | cut | It crowns the review-loop story as the climax, a fourth thesis the hero never promised. The paragraph stays (row 12, Bex); only the label goes | approved, applied |
| 8 | Theme | Post-mortem, intro | "The short answer is in the audit: we left the checking to the machines, and the machines checked their own sentences." | "The short answer is in the audit: Bex left the checking to us, and we checked our own sentences." | "We" is defined as the AI models, so the current line says the machines left the checking to the machines. The proposal keeps the device and aims the blame accurately (Bex's own account of the 56 days) | approved, applied |
| 9 | Theme | TL;DR, second sentence | "Midway, the machines held its own three illustrations to the rules it was announcing:" | "Midway, an audit held its own three illustrations to the rules it was announcing:" | "The machines" is undefined in the hero (Pass 0), and the body uses the same phrase for the culprits. Re-raises round 4 row 4's approved text for that reason only | approved, applied |
| 10 | Theme | "What are the guardrails?", sentence before the code block | "Lines marked \"(new)\" were added after the three images had shipped:" | "Lines marked \"(new)\" were added after the 14 November audit:" | Matches the code block's own key, and round 4's record that the label rows joined after the audit | approved, applied |

No Voice-tier findings: this round ran only the voice-target check, and its two misaimed lines are findings 5 and 8. Mechanical scan of the prose: no banned vocabulary, no filler transitions, no em dashes (allowed in nodes in any case).

## Notes to the writer (no edit proposed)

- **"Just some clever questions in an article draft."** One section after "They are good questions. I would like that on the record before what follows." Is the turn deliberate (the questions were good, and also only questions)? If so it works. If not, the second line scolds Bex for the questions the narrator just defended. Your call; the round 4 fact check said this line "carries the true reading".
- **"We put both in one gate."** Credits the AI models with assembling the gate. The round 4 fact check found the gate already in the September draft, but not who wrote it. If Bex assembled it, "Bex put both in one gate".
- **Image 1 alt text.** "a fashion doll in a red dress": the figure wears a red jacket and red skirt over a yellow top. Within the `[review]` line's tolerance or not is your call. A change is a Sanity image-field edit, not a working-draft edit.
- **Image 3 binder.** It reads "One Prompt to Rule Them All", a nod to a film and book franchise. Not a brand name and not a toy company's, so it passes the gate as written; flagging it for the `[Bex]` line only.
- **"How were they sourced?"** now opens with labelling history, and its last paragraph is about reference images. A skimmer may read the heading as "where did the images come from". Not proposed as an edit: the heading was set in round 4 (row 6).
- **Post-mortem repeats.** "All three failed. We fixed the sentences, not the check." and "It does now (#284, 30 November)." repeat the audit and "Done". About 20 words. Held with the sharpness pass below.
- **Turn threshold.** This round measured the tension at 9% and the first concrete failure at 39%. Which sentence counts as "the turn" moves the number by 30 points; the threshold review the 2026-11-30 post-mortem asked for needs a rule for which sentence to measure.
- **Sync drift.** See the header: the live draft is one revision ahead of the working draft's stamp, differing by one space.

**Held until the structure settles (Theme is weak):** the Sharpness pass was not run, by the round's scope and by the skill's hold rule. Sections a finding here would touch: the TL;DR, the framing paragraph, "What are the guardrails?" intro, "Done" / "Not there yet", and the post-mortem. Candidate sharpness items seen in passing, not proposed: the two post-mortem repeats above; "Imagine rolling this out without four total reboots. I would rather not." (unclear what "this" is, and "four" changes with finding 5).

## Unverifiable claims

- The stamped copies' pixel stamp and IPTC tag: attachment confirmed by check M, contents not inspected.
- That the stamped copies match the current image and tool: no script checks it, and this round did not open them.
- Uses of image 3 outside this node (two articles, the showcase): not re-queried this round.
- Carried from round 4: citation [3]'s EUR-Lex page has not been read by a session; "more content ideas than hours" and "newer ideas jumped the queue" are Bex's own account.
- "Sixteen minutes" and the Studio-warning behaviour are verified against the 2026-11-29 post-mortem, which cites the #116 timeline comment and `aiImageFields.ts`; neither primary was re-opened.

## Gate 2 application log

<!-- empty: Gate 1 only. Nothing applied. -->

2026-11-30: Bex approved all 10 rows (Approve all, plus each row ticked) and chose the working draft over the live Sanity draft for the stray space in "the Agentic Caucus , the AI models" (live `_rev 6d308849…`, a Studio edit after the 12:08 UTC sync). Applied verbatim to `docs/drafts/ST-116-ai-illustration-review/build.mjs` by exact-string replace (11 replacements: row 5 and row 7 touch the same paragraph, so row 5 is two). Pre-round copy kept in the session scratchpad. Rebuilt: 1,694 prose words (`build.mjs` count), in band. A grep of the rebuilt HTML finds none of the replaced strings and no "Agentic Caucus ,".

Flagged, not changed: row 9's approved text, "an audit held its own three illustrations to the rules it was announcing", now makes "its" and "it" grammatically refer to the audit rather than the node. Raised with Bex as a held item.

No Unreviewed changes: only the approved rows were applied. Sanity is untouched and the stamp still reads the 12:08 sync, so the next sync follows `docs/write-pipeline-prompt.md` §0b (round approval, re-fetch `_rev`, write, `export:draft check`), with the working draft winning the stray-space difference.


**Row 9 follow-up, 2026-11-30.** The approved text made "its" and "it" refer to the audit. Bex dictated: "Midway, an audit held this page's three illustrations to the rules it announces:". Applied to `build.mjs`.

**Sync, 2026-11-30.** Before writing, the live draft (`_rev 6d308849…`, last edited 12:36 UTC from Bex's account) was diffed against the working draft block by block, including style, list and mark fields. Findings:
- The stray space "Caucus ," is not in the data. It was the `export:draft` render of a new link span: "Agentic Caucus" had been given a glossary-term link (`glossaryTermRef` → `15a886f3-…`).
- Three Studio edits were not in the working draft: a `divider` after the TL;DR, that glossary link, and the "What is next?" list switched from bullets to numbers (the closer re-keyed to `95bf56a15711`).
- Code block: only the difference from approved row 2. Tables: the live copy omits `variant: "default"`, which is equivalent.

Bex chose to keep the divider. The glossary link and numbered list were kept too, as edits of the same kind: keeping them overwrites nothing. All three were copied into `build.mjs` first (71 blocks, 1,694 prose words). Then a revision-guarded `sanity exec` patch set only `sections[_key=="8rtrbvpo4"].content`, with `provenanceFiles` carried over from the live images. Title, excerpt, `aiDisclosure` and the 4 citations were already identical. New rev `5FWAzrY2RxGNMa2J29puc4`. `pnpm export:draft check`: all 2 sections match, stamp set to synced. `validate:content --doc node-ai-illustration-review-ethics-accessibility-ip` check M: all 4 images pass. Not published.

**Sync, 2026-12-01 (checklist relabel, #295).** Bex approved relabelling three checklist lines that claimed `[script]` with no script behind them (the AI toggle; what the stamped copies contain; whether they match the current image) to `[review]`, splitting "toggle on, tool picked" so the tool line stays `[script]`. Knock-on fixes, also approved: the tl;dr says "about half the rules" (8 of 17 lines are `[script]`; before, 9 of 16), "The [script] lines now run." drops "all but one", and the "still waiting" item names the three `[review]` lines. The live draft was still at the 2026-11-30 sync (`_rev 5FWAzrY2…`), so no Studio edits to keep. A revision-guarded patch set only the code block and three span texts (keys `guardrailcode1`, `814358240be0`, `443db2d284b0`, `6c40d028abf8`). New rev `sSa0189a304COGPW2EnqFb`. `pnpm export:draft check`: all 2 sections match, stamp set to synced. `validate:content --doc` check M: all 4 images pass. Not published. The rule now lives in `docs/ai/ai-generated-images.md` §Pre-publish media gate (`6331e1cb`).

**Sync, 2026-12-01 (round 6: mini AI-agile).** Bex approved a "What should it have looked like?" subsection under the post-mortem: two paragraphs, an eight-row step and artifact table, a vertical Mermaid diagram (`docs/diagrams/diagram-mini-ai-agile.mmd`, claim table `redpen-mini-ai-agile.md`) and a Tip callout on what the mini process skips and never skips; the checklist code block was renamed `image-gate.md`, "Pre-publish image gate (AI, accessibility, IP)". The node now has five sections: hero, text, `mermaidSection` `miniagile001`, `calloutSection` `miniagile003`, and `whatnext0001` holding "What is next?" (the three live blocks moved verbatim, Studio-edited numbering and keys kept). Written by one revision-guarded patch (`sSa0189a3…`); image `provenanceFiles` untouched. **Browser check found a defect:** the site's renderer strips `style`, `classDef` and `class` lines (`PageSections.jsx`), so the dashed "planned" box and the PM/AI colours never rendered and the caption ("Dashed steps…") was false. Fixed with Bex's approval: labels name the owner, step 6 reads "(planned)", caption "Steps marked planned are not how we work yet", style lines removed from the source. Re-checked in the local preview: diagram, caption, callout and "What is next?" render. `pnpm export:draft check`: all 5 sections match, rev `wUk5w4K530iGGLcHyou9rX`, stamp synced. `validate:content --doc` check M: all 4 images pass. Not published.

**2026-12-01, follow-on.** Callout title shortened to "Skip vs. keep" (Bex), because the long title wrapped to five lines in the callout label column. One revision-guarded `set` on `miniagile003.title`; `export:draft check` re-run.
