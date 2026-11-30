# Red Pen — round 4: AI Illustration Review: Every Image Passed. None of Them Should Have. (node, Claude / ChatGPT / Bex)

**Reviewed:** 2026-11-29, in a fresh session. This session did not write the draft.
**Source reviewed:** `docs/drafts/ST-116-ai-illustration-review/build.mjs` (the text) and `ST-116-sync.json`, read cold. The round 3 ratings were not relied on.
**Tracking issue:** #116 (On Hold). Bex's brief: [28 Nov note on #116](https://github.com/bex-sugartown/sugartown/issues/116#issuecomment-7240783809).
**Why a fourth round:** Bex judged the copy not flowing, unpublished the node on 2026-11-28, and rejected sentence trims as the fix. Round 3 rated structure strong on every row and missed it.
**Inputs from Bex during the round:** a step-through and takeaways list (2026-11-29, recorded in the Feedback log below).

## Editor's verdict

The piece does not flow because it is two stories under one hero. The hero sells a scold: Bex's checklist passed bad images. The body is a policy document, and that document turns out to be its own subject. Bex's note names the real story: a node meant to announce how AI images get labelled found there was no way to ship a labelled image. Cutting sentences can't fix that, because the trouble is which job each part is doing and in what order, not how long the parts are. Round 3 rated structure strong because it checked that the beats were in order. It never checked whether they were the right beats.

## What a cold reader gets in the first 30 seconds

- **Title:** "Every Image Passed. None of Them Should Have." Passed what? No gate was ever run (Bex note 6), so the claim is wrong as well as unclear.
- **Subtitle:** it says the title again, with three new facts added. "Two Brand Names in a Shredder" means nothing until image 3 turns up about 500 words later.
- **TL;DR:** 83 words in 5 sentences (the node guide allows 2 to 4; round 3 counted four). It leaves four terms unexplained ("the machines", "this page", "the gate", "pink paint") and has no lesson.
- **Cast list:** 5 bullets of notation to learn before the first real sentence.

They come away knowing that some AI images broke some rules and got fixed. They don't know what the piece is, why it matters, or what to take from it. The failure arrives at word 475 of 1,073, 44% of the way in.

## Narrative map

**Thesis:** unclear. The draft carries three versions of it:
- "the rules were fine and nobody ran them" ("Nobody ran it.")
- "the rules were incomplete" ("What changed in the rules? Three things")
- Bex's version: "there was no workflow at all"

**Beats:**
- setup: about 470 words of policy.
- failure and investigation: present.
- fix: present.
- lesson: missing. "We will check." is a joke, not a lesson.
- payoff: overclaims. "✅ All three are approved" contradicts "we're not there yet".

**Skim skeleton:**
- Headings: "How were the guardrails decided?", "What did the guardrails require?", "What did the audit find?", "How was it fixed?", "What changed in the rules?", "Tiny Pre-Publish Media Gate (AI + IP)", "So, can they ship?"
- Closer: "We will check."
- Read alone, these tell a compliance process. All the wit sits in sentences a skimmer never reaches.

**Length:** 1,073 prose words (measured from `ST-116-sync.json` with a scratchpad word counter), inside the 600 to 1,800 band. The words aren't the problem; how they're used is:
- The first two sections show the rules only in their new form ("both appear above in their new form"), so the reader can't see what was missing. That gap is the story.
- The image 3 redaction is told three times: the correction paragraph, the note in the verdict table, and the paragraph after the table.

| Structure | Rating | Why |
|---|---|---|
| Thesis clarity | weak | Three thesis versions compete (above) |
| Beat completeness | adequate | Failure and fix are present; no lesson or next step |
| Momentum | weak | 44% of the piece is setup before the failure |
| Payoff | weak | "Approved ✅" overclaims |
| Skim integrity | weak | The hero trio says one thing three times; the headings read as a process doc |
| Length economy | adequate | In band; the waste sits in the setup and the triple redaction |
| Theme discipline | weak | The theatre device (Cast, Chorus, stage directions) is set up and then dropped |

**The four questions in the brief:**
1. **First 30 seconds:** covered above.
2. **Chorus and Cast:** they get in the way.
   - One group has four names: "the machines", "the Chorus", "the Agentic Caucus" and "we".
   - The rule "lines without a name are the Chorus" is broken by the very next line, which is labelled "Chorus".
   - The Chorus talks about Claude in the third person, even though Claude is part of it.
   - What works is the ChatGPT and Claude exchange, and that needs no Cast list.
3. **Title, subtitle, TL;DR:** all three do the same job ("passed, shouldn't have") at different lengths. None of them says what kind of piece this is.
4. **Scold voice:** it carries about 10 lines, not 1,070 words. The rest is written like a spec, so the tone keeps jumping between the two. The scold also aims at the wrong person: the "✅ Pass" grades it mocks were written into the copy, which round 1 judged ChatGPT-drafted. Bex didn't grade them.

## What worked

- "It found the copy grading its own homework." This is Bex's note 4 in nine words, and it is buried in section 4.
- "Bex raised it to High priority and left it there for fifty-six days. We counted."
- "So my label is gone and yours is on." / "Mine is visible."
- The "page said / data said" table.

## Bex's notes checked against the data

| Note | Result | Source |
|---|---|---|
| 4: images 1 and 2 on the showcase page with no stamped copies | **Out of date.** The showcase page changed at 2026-11-29 12:48 UTC. All three gallery images now have `provenanceFiles` (3 each), `aiGenerated: true`, `aiTool: chatgpt` and alt text. Check the rendered page before treating this as an open gap. | Sanity `33a205e9-0d46-4333-9507-3408a380dda4`, second `imageGallery` |
| "The only place these images went out was the showcase page" | **Partly.** That's true for images 1 and 2. Image 3 is also on two published articles. | Sanity `references()` on each asset: `article-claude-code-joins-the-agentic-caucus`, `article-the-great-icloud-divorce` |
| 6: never audited against a final checklist | **Confirmed.** The ✅ grades were written into the page, and the gate was never run. | `build.mjs` audit table; round 1 |
| 7: was there a workflow or lint check? | **No.** The rules lived in the node draft and in Principle 13 of the AI Ethics page. The only workflow touchpoint is the write pipeline's report-back checklist, which isn't a gate. `validate:content` doesn't check alt text or the AI-Generated toggle. | `docs/write-pipeline-prompt.md` §8 ("confirm alt text is present"); `grep` of `apps/web/scripts/validate-content.js` finds no `alt` or `aiGenerated` |
| 8: "one question per risk", followed by statements | **Confirmed.** The three questions only exist in the opening paragraph. | `build.mjs` blocks `xf0yyfwr`, `ws3qll6r` |
| (new) #226, the publish blocker | Closed 2026-11-28. Nothing outside the node blocks publishing now. | `gh issue view 226` |

## Findings

| # | Tier | Location | Current | Proposed | Why | Decision |
|---|---|---|---|---|---|---|
| 1 | Accuracy | Title | "Every Image Passed. None of Them Should Have." | "AI Illustration Review: The Node That Audited Itself" | The images were graded, never gated (Bex note 6). The new title says what the piece is. | approved |
| 2 | Accuracy | "Bex set one question per risk:" and "They are good questions…" | Statements presented as questions | Put the three questions from the opening paragraph (honest? usable by a screen reader? would a lawyer object?) at the top of the new "How were they sourced?" section, each one leading its rule | Bex note 8 | approved |
| 3 | Accuracy | "So, can they ship?" | "✅ All three are approved…" | Replace with "What does a pass look like?": a per-image record (alt text, toggle, tool, stamped copies, caption), plus what is still open | Bex: "we're not there yet" | approved |
| 4 | Structure | Hero subtitle and TL;DR | Three restatements of one claim | **Subtitle:** "Or, How an Announcement About AI Labels Found Three Images Without Any". **TL;DR:** "This node set out to announce how Sugartown labels AI images. Midway, the machines held its own three illustrations to the rules it was announcing: no alt text, no labels, two brand names in one image's pixels, and the images already live elsewhere on the site. The images have since been repaired. The workflow that should have caught them does not yet exist, which is what the rest of this page is about." | One job each: the title names the piece, the subtitle names the irony, the TL;DR gives the arc and what is open. The TL;DR is 4 sentences, about 70 words, and every term is explained. | approved |
| 5 | Structure | Cast list and the Chorus label | Five-bullet Cast, unlabelled lines as Chorus | Cut both. Claude narrates as "I", and "we" is the Caucus, explained once in one clause (node guide §Pronouns). ChatGPT and Bex keep their labelled lines. | Notation before argument, four names for one group, and the rule broken on its first use | approved |
| 6 | Structure | Section order | Decided → required → audit → fix → rules → gate → ship | What are the guardrails? → How were they sourced? → What the audit found (worked / didn't) → What a pass looks like → What's next | Bex's outline. It still follows the node arc (setup, failure, fix, lesson), and the reader gets the rule set first. | approved |
| 7 | Structure | "What did the guardrails require?" + "What changed in the rules?" + the gate | Rules spread over three places, already in their new form | One "What are the guardrails?" section: the gate table plus a code block, with the rows and rules added after the audit marked "added after the audit" | Lets the reader see what was missing | approved |
| 8 | Sharpness | Redaction | Told three times | Keep the Correction paragraph. Cut the verdict-table note to "Redacted, see correction" and drop the paragraph after the table (`i87t7l4i`). | Removes repeats, not content | approved |
| 9 | Structure | Verdict table (`verdict00001`) | Placed under "How was it fixed?", reading Pass / Pass / Pass | Move it to "What does a pass look like?" with "At audit" / "Now" columns | Right now a skimmer sees the same Pass grades the node says were wrong | approved |
| 10 | Lesson | Whole node, plus a new closing section | none | Bex's takeaways shape the whole node, not only the end (Feedback log). The closing "What's next" section carries: (1) changing a rule triggers a re-audit of live images; (2) the pre-publish content lint checks images against the AI and legal checklist (today `validate:content` checks neither alt text nor the toggle); (3) what still has to be fixed or done differently | Bex takeaways 1, 2 and 7. The missing lesson beat. | approved, modified (Feedback log) |
| 11 | Voice | Scold lines | About 10 lines, the rest in spec voice | Keep the scold for the turning points only: "Nobody ran it.", "We counted.", "Mine is visible.", "We will check." Add one candid line in the narrator's voice owning that the ✅ grades were written into the page. | The scold has to hit the right target, and it can't carry the spec sections | approved |
| 12 | Lesson | New section, before "What's next" | none | "Post-mortem": how did we get here? Content to be decided. The source is a real post-mortem, run first, then cut down into the node's scold voice. Raw material Bex named: the blog post was written before the workflow existed; the caption copy on the showcase section examples is still not audited ("we're not done yet"); and the human case: this node took four red-pen rounds and as many restarts before it was fit to publish | Bex, 2026-11-29 (Feedback log). Gives the scold one home with a real target, instead of spreading it across the spec sections (row 11) | approved (added by Bex) |

Mechanical passes: no banned vocabulary, filler transitions, hedge stacking or three-in-a-row sentence openers in the current text. The ✅, ⚠️ and ⬜ marks are status markers in tables, not decoration.

## Notes to the writer (no edit proposed)

- **Code block (takeaway 5).** A `code` block type is in `standardPortableText` (`apps/studio/schemas/objects/portableTextConfig.ts`), the same set that carries `tableBlock`. I didn't check whether its language list includes Markdown or whether the node page renders it; check that before using it for the gate.
- **Showcase captions.** They read "Vintage Dolly Tech" and "Vintage Dolly Tech w/ link". The node's own rule bans "vintage ads", and the second caption looks like a test string. That matters if the showcase images become the example of a pass (takeaway 8).
- **The real story is now process, not copy.** With row 10 and Bex's takeaway 4, the node's lesson is a workflow gap with no issue filed yet: re-audit on rule change, and an image check in the pre-publish lint. Filing those is Bex's call.

## Unverifiable claims

None new. Round 3's two claims were confirmed on 2026-11-28.

## Feedback log

**2026-11-29, Bex's step-through and takeaways (mid-review).** Bex supplied a step-through (generate the images → write the AI ethics rules → audit the images → they fail; images 1 and 2 on the Section Module Showcase without stamped copies weakens the premise; "Every Image Passed" is false because no final checklist was run; was there a workflow check or only the AI Ethics page; "one question per risk" refers to statements) and eight takeaways:
1. make the audit automatic or mandatory once rules change
2. a publish gate: pre-publish content linting checks images against the AI and legal checklist
3. the hero framing is the biggest miss; redo the title, subtitle and TL;DR to fit the core node
4. the node became its own subject: it started as an announcement of AI tagging and badging, and showed there were no guardrails or workflow to roll out compliant imagery
5. reframe the guardrails and requirements sections as "What are the guardrails?" (tiny media gate plus a code block) and "How were they sourced or decided?"
6. a "what worked / what didn't" section with the audit findings, showing progress toward a pass ("we're not there yet")
7. "What's next": what to fix or do differently
8. "What does a pass look like?", possibly showing the illustrations with all their tags and alt text

The findings table was rebuilt around these. Three notes were checked against the data and corrected (see "Bex's notes checked against the data").

**2026-11-29, takeaways scope.** Bex: "takeaways are for whole article, not just the end." Row 10 modified: the takeaways govern the whole restructure (rows 1 to 11), and the closing "What's next" section carries takeaways 1, 2 and 7.

**2026-11-29, post-mortem section added.** Bex added row 12: "add one more section: post-mortem - content tbd but mainly how the fuck did we get here!?!? I propose running a real post mortem and then distilling it with lots of swearing/scolds. we tried to write a blog post before implementing the workflow. we still need to audit caption copy of section examples! WE'RE NOT DONE YET!!! also this is a good usecase for why human is important... imagine rolling out this article w/o FOUR red-pen total reboots." Swearing in node copy is a register call no guide currently rules on; whoever drafts row 12 should check `docs/brand/node-style-guide.md` and the brand voice guide at that point.

**2026-11-29, decisions.** The real post-mortem runs as `/st-post-mortem` in its own session; row 12 is drafted from its output. The showcase caption audit ("Vintage Dolly Tech", "Vintage Dolly Tech w/ link") is folded into the #116 rewrite, with no separate issue.

## Gate 2 application log

2026-11-29: Bex approved all 11 rows, then added row 12 through `AskUserQuestion` (row 10 modified per the Feedback log). **Not applied in the review session.** The task that started it forbade editing `build.mjs`, writing to Sanity, publishing and committing. The approved rows went back to the session that owns the #116 draft.

2026-11-29, applied to the working draft (`docs/drafts/ST-116-ai-illustration-review/build.mjs`, rebuilt; round 3 copy saved as a scratchpad backup):

| Row | Applied |
|---|---|
| 1 | Title and hero heading: "AI Illustration Review: The Node That Audited Itself" |
| 2 | The three questions lead each bullet in "How were they sourced?" |
| 3 | "So, can they ship?" and its ✅ overclaim removed. New "What does a pass look like?" with a per-image At audit / Now table and a "Not there yet" list. |
| 4 | Subtitle and TL;DR as approved, verbatim (TL;DR 4 sentences, 74 words with the label) |
| 5 | Cast list and Chorus line cut. Claude narrates as "I"; "we" is explained once as the Agentic Caucus. ChatGPT and Bex keep labelled lines. |
| 6 | Order: What are the guardrails? → How were they sourced? → What did the audit find? → What worked, and what did not? → What does a pass look like? → What is next? (row 6's audit section is two headings; flagged in the draft's open questions) |
| 7 | One "What are the guardrails?" section: Required rules in a Markdown code block, an "Added after the audit" list, then the five-row gate with the fifth row marked |
| 8 | Redaction told twice instead of three times (correction paragraph kept; verdict-table note and the paragraph after the table cut). Row 8 asked for a one-line pointer in the table; the table was replaced by row 9's, so the pointer went with it. |
| 9 | Verdict table moved to "What does a pass look like?", At audit / Now |
| 10 | "What is next?" carries takeaways 1, 2 and 7 (#285 re-audit on rule change, #284 image check in `validate:content`) |
| 11 | Scold kept at "Nobody ran it.", "We counted.", "Mine is visible.", "We will check."; one narrator line owns that a model wrote the ✅ grades |
| 12 | Applied second, after the post-mortem landed: new "How did we get here?" section before "What is next?", facts only from `docs/reviews/post-mortem/2026-11-29-ai-illustration-review-node.md`. Swearing kept to Bex's two quoted lines plus one "hell" in the narrator's voice; neither style guide rules on it, so it is flagged in the draft's open questions. Prose is now 1,427 words. |

Also changed, not a round 4 row: the excerpt, to match the new title. Flagged in the draft's open questions. Prose was 1,126 words before row 12 (from `bodyWords` in the render script). No em dashes or banned vocabulary in the body text. Sanity is untouched and the node stays unpublished, so `pnpm export:draft check` was not run: it compares the draft with live Sanity and would report the whole rewrite as a difference.

2026-11-30, Bex's arc notes applied on top of rows 1 to 12 (working draft only; round 4 copy backed up to the scratchpad):

| Note | Applied |
|---|---|
| No framing of why the page exists | New paragraph after the intro: the page was meant as an announcement and became the record of checking it |
| Rules in three formats (code, quote, list) | One Markdown code block, grouped under the three questions; the disclaimer goes inside it; "Added after the audit" list and blockquote cut. The "Stamp" glossary link moved to "stamped" in "What worked" |
| AI ethics appears from nowhere | "How were they sourced?" opens with how AI image labelling grew layers (C2PA, IPTC, Article 50) and ends with Principle 13's 30 October update, nearly two months after the node was drafted |
| Why audit? | "What did the audit find?" opens with the shared AI and IP gate, then the late run (workload, the 56 days, moved up from later in the section), then what leaving it to the machines looks like |
| Connect to "How did we get here?" | Its intro points back to the audit's line about the machines checking their own sentences |

Prose is now 1,677 words (`bodyWords`), inside the band. No em dashes. The new outside claims come from Principle 13, not primary sources, and are flagged for `/st-fact-check` in the draft's open questions. Sanity untouched.

## Fact check, 2026-11-30 (`/st-fact-check`, arc-note paragraphs and citations [1] to [4])

| # | Claim | Primary source opened | Page/table/line | Outcome |
|---|---|---|---|---|
| 1 | C2PA Content Credentials sign a record of origin into the file [1] | C2PA Technical Specification 2.2 (spec.c2pa.org) | §2.3.6: "the preferred non-technical term for a C2PA Manifest" | Verified |
| 2 | The IPTC standard added a tag reading "Created using Generative AI" [2] | IPTC Digital Source Type vocabulary, JSON | term `trainedAlgorithmicMedia`, prefLabel "Created using Generative AI", created 2022-06-14 | Verified |
| 3 | Article 50 has applied since 2 August 2026 [3] | European Commission FAQ on the transparency Code of Practice (last updated 29 July 2026) | "apply from 2 August 2026" | Verified (EUR-Lex did not load; Article 113 also read on the artificialintelligenceact.eu mirror) |
| 4 | Article 50 makes the companies behind image generators mark output machine-readably [3] | Commission FAQ, Section 1 (Article 50(2)) | "marking of AI-generated or manipulated content in a machine-readable format" by providers | Verified |
| 5 | A site publishing illustrations is at most a deployer, so the layers are a choice [4] | Commission FAQ (marking is a provider duty; deployers disclose deepfakes, Article 50(4)); Principle 13 line 244 | — | Verified as Sugartown's reading; not a legal opinion (the node's not-legal-advice line covers it) |
| 6 | Principle 13 arrived in June and asked for a label in alt text or caption | `git show 69a24347:docs/briefs/ai-ethics-and-operations.md` | line 244: "AI-generated images include a caption or alt text flag" (commit dated 2026-06-02) | Verified |
| 7 | The node was drafted in early September | #116 (filed 2026-09-05); Sanity draft last updated 2026-09-05 (round 3) | — | Verified |
| 8 | Principle 13 was rewritten on 30 October to ask for layers: badge, file metadata, pixel mark | `ef7360e2` (2026-10-30); brief §13 layer table | lines 246 to 251 | Verified. 5 September to 30 October is 55 days ("nearly two months") |
| 9 | When the badge and stamp were built, the IP and brand review went into the same gate | Round 1 report | lines 26, 46: the September draft already had the four-row "Tiny Pre-Publish Media Gate (AI + IP)" | **Wrong on order.** AI and IP shared one gate from the September draft, before the badge (2026-10-30). The label rows joined after the 14 November audit |
| 10 | "Because the gate didn't exist yet" / "Nobody could run it" | Round 1 report | line 46: a four-row gate table was on the page in September | **Wrong if read literally.** The checklist existed as text in the draft; nothing existed to run it. "Just some clever questions in an article draft" carries the true reading |
| 11 | The ✅ grades were written by a model | Round 2 report | Notes, line 63: "who drafted the original copy is not on record" | **Unverifiable.** Round 1 judged the copy ChatGPT-drafted; no record says so |
| 12 | #116 logged empty alt text on 5 September; Bex re-checked 19 September; High priority; 56 days | #116 body and 2026-09-19 comment (round 3 accuracy table) | — | Verified |
| 13 | Bex's 19 September quote | #116 comment 2026-09-19 (round 3) | — | Verified |
| 14 | The governance page was published | Sanity `page-ai-ethics` (published ID, updated 2026-11-28) | — | Verified |
| 15 | "More content ideas than hours", "newer ideas jumped the queue" | none; Bex's note 2026-11-30 | — | Unverifiable (author's own account; fine to keep as hers) |

Fact check complete: 15 claims, 11 verified against primary sources, 2 wrong as phrased (9, 10), 2 unverifiable (11, 15), all four awaiting Bex. Citation [3]'s EUR-Lex link is unread by a session.

**Bex's decisions, 2026-11-30:** claim 9 fixed to "From the start, the IP and brand review shared one gate with the AI label"; claim 10 changed to "Because the gate was only a table in a draft."; claim 11 kept, Bex confirms ChatGPT wrote the original ✅ grades (her word is the record). Claim 15 stays as her own account. Applied to the working draft.

**Sync, 2026-11-30.** Live draft rev `913138e8…` (2026-11-29 16:19 UTC) carried one Studio edit not in the working draft: the heading "Post-Mortem: How did we get here?". Bex chose to keep it; it was copied into the working draft first. Then written with a revision-guarded `sanity exec` patch (text section `8rtrbvpo4` content and `citations`; `provenanceFiles` carried over from the live images). New rev `skNd0Hc6suYeA06KP0JMKe`. `pnpm export:draft check`: all 2 sections match, stamp set to synced. `validate:content --doc` check M: all 4 images pass. Not published.
