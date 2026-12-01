# Red Pen — round 6: AI Illustration Review: The Node That Audited Itself (node, Claude / ChatGPT / Bex)

**Date:** 2026-12-01
**Document:** `drafts.node-ai-illustration-review-ethics-accessibility-ip`, rev `wUk5w4K530iGGLcHyouPsF`
**Read from:** the rendered page, local preview (`web`, draft perspective), 2026-12-01; working draft `docs/drafts/ST-116-ai-illustration-review/` for keys
**Brief (Bex):** update the red-pen and post-mortem counts, and propose workflow updates such as image-gate vs ai-image-gate.
**Reviewer note:** the session that runs this review drafted the round 6 additions ("What should it have looked like?", the step table, the diagram, the callout) earlier today. An editor reviewing its own prose grades too kindly. A fresh-context reviewer is offered below.

## Editor's verdict

The piece now ends where it should: the audit, the post-mortem, then what right looks like, and the mini process gives the scold somewhere to land. The weak link is freshness. Five claims went stale today: the cost line still says four rounds and one post-mortem, the showcase captions are described as unaudited when the script now flags them, "What is next?" says nothing re-checks live images when every ship now does, the guardrails intro says two rule sets when the gate has three, and the page tells readers that every quote of a rule points back to its source while its own copy of the gate does not. The subtitle in Sanity also differs from the working draft. Not publishable as-is: five status or count claims fail. Every fix is a phrase or one sentence.

## Cold read

Hero, as rendered: **AI Illustration Review: The Node That Audited Itself** / *Or, How an Announcement About AI Labels Ate Its Own* / tl;dr: "This node set out to announce how Sugartown labels AI images. Midway, an audit held this page's three illustrations to the rules it announces … The images have since been repaired, and a script now checks about half the rules. The rest still wait for someone to look, which is what the rest of this page is about."

A cold reader gets: an announcement that audited itself and failed, what was fixed, and that half the rules still need a human. One job per slot holds: title names it, subtitle names the irony, TL;DR gives the arc and what is open. No undefined terms in the hero. Turn position: "no alt text" at about word 27 of 1,897 (1%).

The TL;DR does not mention the closing lesson (how it should have rolled out). Adequate, not a finding: the TL;DR's job is the arc, and the lesson is the payoff.

## Narrative map

**Thesis:** An announcement about labelling AI images failed its own rules because the workflow did not exist yet; the fix is to build and run the check before making the claim.
**Beats:** hook (the announcement that audited itself) → tension (the gate nobody could run; grades written by a model) → escalation (image 3 live on three pages; 56 days at High) → resolution (redaction, stamping, the script) → aftermath (post-mortem, what it should have looked like, what is next). Node arc Failure → Investigation → Fix → Lesson is complete.
**Skim skeleton:** What are the guardrails? / How were they sourced? / What did the audit find? / What worked, and what did not? / What does a pass look like? / Post-Mortem: How did we get here? / What should it have looked like? / Skip vs. keep / What is next? Closer: "Run the gate on every AI image before it ships, including the ones already live. We will check."
**Length:** 1,897 prose words against the node band of 600 to 1,800. The debt is in "What should it have looked like?": its second paragraph says what the table, the diagram and the callout then say again.

| Structure | Rating | Why |
|---|---|---|
| Cold open | strong | Three slots, three jobs; turn at 1% |
| Thesis clarity | strong | Pass 1 findings change counts and freshness, not the claim |
| Beat completeness | strong | The Lesson beat is now explicit |
| Momentum | strong | Turn at word 27; each section answers a question the last one raised |
| Payoff | adequate | The closer's two items are stale (findings 4, 5) |
| Skim integrity | strong | Question headings tell the arc on their own |
| Length economy | adequate | About 100 words over the band; the middle-path paragraph repeats the table |
| Theme discipline | adequate | Speaker device holds; "we" in the new section means the models, consistent with its definition |

## What worked

- "The gate is the most useful thing on this page. Nobody could run it." Two sentences, the whole node.
- "The PM decides what done means and who checks each rule." The division of labour in one line, with no ceremony words.
- The diagram's dotted loop labelled "(#285, planned)": it shows the missing mechanism instead of hiding it.

## Findings

| # | Tier | Location | Current | Proposed | Why | Decision |
|---|---|---|---|---|---|---|
| 1 | Accuracy | "What should it have looked like?", p1 (`shouldp00001`) | "paid for it with four red-pen rounds, a post-mortem and an unpublish" | "paid for it with six red-pen rounds, two post-mortems and an unpublish" | Counted: red-pen round files 2026-11-14 (×2), 11-26, 11-29, 11-30, and this one; post-mortems 2026-11-29 and 2026-12-01 | approved |
| 2 | Accuracy | Step table, row 6 (`miniagile002`) | "One red-pen pass, then the PM reads it as a reader" / "/st-red-pen, once" | "One red-pen pass, then the PM reads it as a reader (planned)" / "/st-red-pen, once (this page took six)" | The diagram marks this step planned; the table presents it as current | superseded by 12 |
| 3 | Accuracy | "What are the guardrails?", p1 | "Every AI image on Sugartown answers to two sets of rules: the label, and an IP and brand review. We put both in one gate" | "Every AI image on Sugartown answers to three sets of rules: the label, accessibility, and an IP and brand review. We put all three in one gate" | The gate below has three groups and is titled "(AI, accessibility, IP)"; "How were they sourced?" lists three questions | approved |
| 4 | Accuracy | Same paragraph, after "says who checks it." | (no source named) | Add: "The source is `docs/ai/ai-generated-images.md` in the site's repo; this copy is from 1 December." (linked to the file on GitHub) | The page says "every page that quotes it points back there"; this page quotes the gate and does not | approved |
| 5 | Accuracy | "Not there yet", bullet 1 | "The captions on the design-system showcase page have not been audited against these rules." | "On the design-system showcase page, the script flags three captions that do not name the tool. They are open in #295." | `pnpm validate:content`, 2026-12-01: three `caption-no-tool` warnings on `/ds-section-showcase` | approved |
| 6 | Accuracy | Post-mortem, after Bex's "WE'RE NOT DONE YET!!!" | "She is right. The captions on the showcase page have still never been audited." | "She is right. Three captions on the showcase page still fail the gate (#295)." | Same source as 5 | approved |
| 7 | Accuracy | "What is next?" item 1 (`a0efb02d9f77`) | "Changing a rule should trigger a re-audit of every live image. Today nothing does (#285)." | "Every ship now re-checks every live image against the [script] lines, and a missing alt text stops it. When a rule changes, nothing re-runs the [review] lines (#285)." | `/st-ship` step 2b ran on all 141 live images on 1 December and stopped the push on six | approved |
| 8 | Accuracy | "What is next?" item 2 (`95bf56a15711`) | "Run the gate on every AI image before it ships, including the ones already live. We will check." | "Clear what the script found on the images already live: 109 warnings on 1 December (#295). We will check." | The audit ran; the open work is the 109 findings | approved |
| 9 | Accuracy (sync) | Hero subtitle | Sanity: "Or, How an Announcement About AI Labels Ate Its Own"; working draft: "…Found Three Images Without Any" | Keep the Sanity version; copy it into `build.mjs` | Not in any round report, so a Studio edit; keeping it overwrites nothing. `export:draft check` never compares the subtitle (`renderSection` drops `subheading`) | approved |
| 10 | Structure | "What should it have looked like?", p2 (`shouldp00002`) | "The middle path is small. The PM decides … not a note in a chat nobody reopens." (75 words) | "The middle path is small. The PM decides what done means and who checks each rule; we build the check before we write the announcement. Anything left over becomes an issue on the board, not another round and not a note in a chat nobody reopens." (46 words) | The table, diagram and callout carry the steps; the paragraph keeps the division of labour and the black-hole line. Saves about 30 words | approved |
| 11 | Structure | "What should it have looked like?", new paragraph after `shouldp00002` | (none) | "Two steps were missing entirely, and both have names outside a mini process: release and launch. The public rule, the check and a release note ship together, so the policy page never promises what the site does not do. Then the announcement goes out, using images already live that passed the gate as its examples. We did both backwards. Principle 13 was rewritten on 30 October, two months after this node was drafted, and the node's three examples were new images meeting the rules for the first time on this page." | Bex, 2026-12-01: where should the ethics content and the announcement have happened? Facts already on the page ("How were they sourced?"; post-mortem bullet 2) | approved |
| 12 | Structure | Step table (`miniagile002`) | Rows 5 Build, 6 Review, 7 Ship, 8 Learn | Rows 5 Fix live, 6 Release, 7 Announce, 8 Review (planned, "this page took six"), 9 Learn, as in the proposal | Release and launch as steps; supersedes 2 | approved |
| 13 | Structure | Diagram (`miniagile001`) and its source and claim table | 8 boxes | 9 boxes matching row 12; loop still to step 4 | Diagram and table must agree; red-pen diagram gate | approved |
| 14 | Sharpness | Callout "Never skips" bullet | "…the audit of everything live, and one source for each rule." | "…the audit of everything live, one source for each rule, and an announcement whose examples already pass." | Carries the launch step into the summary | approved |

## Notes to the writer (no edit proposed)

- **Length after the edits:** findings 3 to 8 add about 40 words and finding 10 cuts about 30. The node stays about 100 over the band. The next cut, if wanted, is "What does a pass look like?": the table's "Now" column repeats caption text that the gallery above already shows. Held as an option, not a row.
- **"UPDATED NOVEMBER 29, 2026"** in the hero comes from the `updatedAt` field. Confirm it is set to the publish date at publish.
- **The four-rounds line in the post-mortem** ("Before this rewrite, the node took four red-pen rounds and 46 findings") stays: it describes the state before the rewrite and is correct.

## Proposed workflow updates (repo, not node copy)

| # | Proposal | Where | Gate |
|---|---|---|---|
| W1 | Rename the rule doc section "Pre-publish media gate" to "Pre-publish image gate", to match the node and the scope (AI, accessibility, IP) | `docs/ai/ai-generated-images.md:34`; `docs/diagrams/redpen-mini-ai-agile.md:12`. Leave `st-red-pen` SKILL line 74 and its eval: they describe #116's original five-row gate | Rule-file write gate |
| W2 | `export:draft check` compares the hero's subtitle (and title and eyebrow), so a Studio edit to the hero shows as a difference | `scripts/export-draft/render.mjs` `renderSection` heroSection case; tool issue | `/st-new-tool` |
| W3 | Rename the rule doc file to cover all image rules | already #295 scope | — |

## Unverifiable claims

None new. Earlier rounds' citations unchanged.

## Gate 2 application log

**2026-12-01.** Bex approved all 13 live rows, then asked for a fresh-context review before applying. After it, she approved the revised set (rows 1, 3 to 18 as amended under "Independent review"), two Greek-myth uses (row 18: subtitle and the Athena line; not post-mortem bullet 2), W1 and W2, and closing #285. Row 9: Bex confirmed "Ate Its Own" was hers, meant as Cronus; row 18 makes it "Ate Its Own Young". Row 2 superseded by 12. Original rows 6, 7, 11, 12 and 13 applied in their revised form.

- Working draft: `build.mjs` edited, rebuilt (1,954 prose words, 76 blocks). Diagram source (9 steps, loop now current) and claim table updated.
- Sanity: one revision-guarded `sanity exec` patch from `wUk5w4K530iGGLcHyouPsF`. The text section was rebuilt by position with live block keys kept and every non-text block (images with `provenanceFiles`) carried over unchanged; a dry run first listed exactly the 10 changed text blocks, the insert (`shouldp00004`) and the table. Also set: hero subtitle, `miniagile001.code`, `miniagile003.body`, and the two "What is next?" spans by live key. New rev `0tGQfK8nEPHW5iDCHPjRym`.
- `pnpm export:draft check`: all 5 sections match, stamp synced. `validate:content --doc` check M: all 4 images pass.
- Browser, local preview (draft): subtitle, three rule sets, source link to `#pre-publish-image-gate`, Athena line, six rounds / three post-mortems, no "reboots", Lesson as h2, 9-row table, 9-box diagram, callout, both "What is next?" items render.
- W1 committed `584ca66a`. W2 filed #298. #285 closed (not planned) under its kill criterion.
- Not published.

**Unreviewed changes:** none. Every edit is an approved row's text; the table's nine rows and the diagram follow row 12 as recorded under Independent review.

## Feedback log

- 2026-12-01, Bex: the subtitle "Ate Its Own" was a Greek-myth nod (Cronus eating his children; earlier, rules born from Zeus's forehead). Asked for the theme with suggestions; settled at two uses, kept out of the spec sections.
- 2026-12-01, Bex: asked where the AI ethics update and the announcement with existing images belonged. Answer recorded as release and launch steps (rows 11, 12).

## Independent review, 2026-12-01 (fresh-context agent)

Bex asked for a fresh-context review before applying. The reviewer read cold (notes in the session scratchpad, `cold.md`), then judged the rows. Verified by this session before recording: three #116 post-mortems exist (`docs/reviews/post-mortem/2026-11-29-…`, `2026-11-30-red-pen-on-116.md`, `2026-12-01-…`); #285's kill criterion ("retire if #284 runs on every published image at ship and covers the same rules") is met; `galleryImage.ts` has carried `Rule.required().max(125).warning('Alt text should be concise…')` since `1ab5ee19` (2026-03-28).

Its scorecard differed: Cold open adequate (subtitle ambiguous: "its own" what?), Thesis adequate (the process lesson arrives unpromised), Momentum adequate, Skim adequate (the Lesson is an h3 under the post-mortem), Length **weak** (about 2,000 words once rows apply).

### Revised rows (replace the originals; approval pending)

| # | Revised proposal | Why |
|---|---|---|
| 1 | "paid for it with six red-pen rounds, three post-mortems and an unpublish" | Three post-mortems, not two |
| 6 | Cut to "She is right." | Row 5 says it in "Not there yet"; saying it three times is debt |
| 7 | "Every ship now re-checks every live image against the [script] lines, and a missing alt text stops it. Nothing re-runs the [review] lines: someone still has to look." | #285 is a script, not the review lines, and its kill criterion is met |
| 11 | "Two steps were missing, and both have names: release and launch. The rule, its check and a release note ship together, so the policy page never promises what the site does not do. Then the announcement goes out, with examples that already pass. We did both backwards." (about 50 words) | The original claimed the examples were new images; the page says image 3 was live on three pages. Also a third telling of 30 October |
| 12 | Nine rows: 1 Frame · 2 Rule · 3 Check · 4 Audit and fix live (AI; one issue with every live finding, cleared or declined; the validator, `/st-ship` step 2b) · 5 Release (AI runs it, PM approves; the check, the public policy page and a release note as one version; `/st-ship --release`) · 6 Build (AI drafts; the announcement, using live images that pass as its examples; `/st-write-node`, `/st-write-blog`) · 7 Review (Agent, then PM; one red-pen pass, then the PM reads it as a reader (planned); `/st-red-pen`, once (this page took six)) · 8 Announce (PM publishes; the piece goes live and is shared; Studio Publish) · 9 Learn | Review must come before Announce: publishing first and reading 16 minutes later is what happened here |
| 13 | Diagram matches row 12; the loop label becomes "every ship re-checks live images (script lines)", solid, not planned; claim table counts updated (six red-pen files; #285 row reclassed) | Loop is now current practice via ship step 2b |

### New rows

| # | Tier | Location | Current | Proposed | Why |
|---|---|---|---|---|---|
| 15 | Accuracy | Post-mortem bullet 3 | "The only Studio warning fires when an image is already flagged as AI-generated. Ours were not flagged, so it said nothing." | "Studio did warn about the empty alt text, in a message about length: \"Alt text should be concise.\" The AI warning fires only when an image is already flagged. Ours were not." | Schema since 2026-03-28; the 2026-11-29 post-mortem doc carries the same error (record correction, not copy) |
| 16 | Structure | "What should it have looked like?" | h3 under the post-mortem | h2 | It is the Lesson beat; a skimmer files it under the post-mortem |
| 17 | Sharpness | `pmhuman00001`, last two sentences | "Imagine rolling this out without four total reboots. I would rather not." | (cut) | "Reboots" is undefined; four then six two paragraphs apart |
| 18 | Theme | Hero subtitle; "How were they sourced?" p2 | "…Ate Its Own"; "arrived in June" | "…Ate Its Own Young"; "sprang from one head in June, fully armed and with no workflow behind it" | Cronus and Athena at two beats; nowhere in the spec sections |

### Notes added

- "fifty-six days" and "three published pages" each appear twice; cut candidates if length must come down.
- The closer "We will check." is the models promising to check their own work, on a page about that failure. Keep only if deliberate.
- #285 can close as redundant under its own kill criterion (Bex's call).
