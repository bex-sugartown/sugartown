# Post-Mortem — #116 AI Illustration Review node: four red-pen rounds and a restructure (Minimal + Surgical, extended)

**Date:** 2026-11-29
**Period analysed:** 2026-04-11 (the `aiGenerated` field lands) → 2026-11-29 (round 4)
**Subject:** Sanity `drafts.node-ai-illustration-review-ethics-accessibility-ip`, issue #116 (On Hold, unpublished)
**Question:** how did a node meant to announce how AI images get labelled turn into four red-pen rounds and a restructure?
**Bex's framing (2026-11-29):** "we tried to write a blog post before implementing the workflow."
**Method:** every figure below was read from a named source in this session: the four red-pen reports in `docs/reviews/red-pen/`, `gh issue view 116 --comments`, `gh issue view 225|226|239`, `git log`, and `grep` of the files named. Nothing was written to Sanity, `build.mjs`, the round 4 file, or any rule file. Proposed fixes are proposals; none is applied.

---

## 1. What was expected

A short node that announced Sugartown's guardrails for AI illustrations (label it, describe it, keep brands out), with three example images that met them. #116 (filed 2026-09-05) scoped it as a content job: a `/red-pen` pass, alt text, captions, a hero choice, `aiDisclosure`, excerpt, tags, then publish. Acceptance ended at "Published … after Bex's standalone publish instruction".

## 2. What we got

| Date | Event | Source |
|---|---|---|
| 2026-04-11 | `aiGenerated` toggle added to the image schema | `git log -S aiGenerated -- apps/studio/schemas` → `c5208d62` (SUG-55) |
| 2026-06-02 | Principle 13 (AI content requires labelling) in the ethics brief | `git log -S "Principle 13"` → `69a24347` |
| by 2026-09-05 | Node exists in Sanity, ChatGPT-drafted, grading all three images "✅ Pass"; alt `null` and `aiGenerated: false` on all three | #116 body; round 1 findings 1, 2 |
| 2026-09-05 | #116 filed | `gh issue view 116` |
| 2026-09-19 | Re-verified unchanged; Priority High; then no work for 56 days | #116 comment |
| 2026-10-30 | Stamping tool, site label (SUG-178/ST-178) and a Studio warning ship | `git log` → `fac4e522`, `8cc391eb` |
| 2026-11-14 | Round 1 (16 findings) finds the node contradicts its own data; Bex reframes it as a failure node and a scold. Round 2 (14 findings) the same day. Image 3 redacted and fixed on its five uses (#225) | red-pen rounds 1, 2; #225 closed 16:56 UTC |
| 2026-11-26 | Round 3 (4 findings) rates every structure row strong except skim integrity | round 3 report |
| 2026-11-28 | Synced, published, unpublished within about 16 minutes (13:47 to 14:03) | #116 timeline comment |
| 2026-11-29 | Showcase images 1 and 2 labelled and stamped for the first time. Round 4 (12 rows) finds two stories under one hero and approves a restructure | #116 audit comment; round 4 report |

Totals: 4 rounds, 46 findings (16 + 14 + 4 + 12, counted from each report's findings table), 85 days from filing to round 4. The node is still unpublished and the approved restructure is not yet drafted.

## 3. Gaps / misalignment

Each theme from the brief is tested here, with a verdict.

### G1. The piece was written before the workflow it announces. **Confirmed, with a correction.**

The *rules* existed before the node: the `aiGenerated` toggle since 2026-04-11, Principle 13 since 2026-06-02. What did not exist was any *way to ship a compliant image*:

| Workflow piece | Existed when the node was drafted? | When it arrived |
|---|---|---|
| Labelling rule (Principle 13) | yes | 2026-06-02 |
| `aiGenerated` toggle | yes | 2026-04-11 |
| Stamped copies, on-site label, Studio warning | no | 2026-10-30 (ST-178, SUG-178) |
| A check that runs before publish | no | still none (G2) |
| A re-audit of live images when a rule changes | no | still none |

So the node described a workflow that was half rule and half aspiration, and its example images were the first things to go through it. They failed, and that failure became the subject. Every round after round 1 was reviewing a different piece: a memo (round 1), a scold (rounds 2 and 3), an announcement that audited itself (round 4).

### G2. No validator checks alt text or `aiGenerated`. **Confirmed.**

- `grep -niE "alt|aiGenerated" apps/web/scripts/validate-content.js` returns nothing.
- The write pipeline lists the image rules (`docs/write-pipeline-prompt.md` §5, line 394: "the `alt` or `caption` must name the generation tool") and asks the session to "confirm alt text is present" in its report-back (line 455). That is a reminder in a report, not a gate.
- The Studio warning added by ST-178 fires only when `aiGenerated` is already **true** and stamped copies are missing (`apps/studio/schemas/objects/aiImageFields.ts`, `if (value && !parent?.provenanceFiles?.length)`). An unflagged AI image, which is what all three were, passes silently. The guard catches the second mistake, not the first.
- **Correction, 2026-12-01 (#116 round 6):** not silently. `richImage.ts` and `galleryImage.ts` carry `Rule.required().max(125).warning('Alt text should be concise…')` (since `1ab5ee19`, 2026-03-28), so an empty alt raised a Studio warning, with a message about length rather than absence. The AI warning still fires only on flagged images.

### G3. The "Pass" grades were written into the copy and never gated. **Confirmed.**

- The original copy graded every image "✅ Pass" with no alt text on any of them (round 1, finding 1). Round 1 judged the copy ChatGPT-drafted; who drafted it is not on record (round 2, Notes).
- The fix kept the same shape. Round 1 finding 5 rewrote the outcome to "✅ All three are approved … with alt text, the AI label …", true only once a sync happened. Round 2's notes say so: "The verdict table and 'Governance outcome' become true at sync."
- Nobody ran the node's own five-row gate against the images as a checklist in any round. Round 4 confirms: "The ✅ grades were written into the page, and the gate was never run."
- The pattern: a claim about the system's state was authored as prose, then edited until it read true, rather than produced by a check.

### G4. Round 3 rated structure strong and missed the flow problem. **Confirmed; the cause is the rubric, not the reviewer.**

- The `/st-red-pen` structure score has seven rows: thesis clarity, beat completeness, momentum, payoff, skim integrity, length economy, theme discipline (`.claude/skills/st-red-pen/SKILL.md` line 102). Beat completeness checks that the beats are present and in order.
- No row asks what a cold reader gets from the title, subtitle and TL;DR, or whether those three do different jobs (`grep -niE "first 30|cold reader" .claude/skills/st-red-pen/SKILL.md` returns nothing).
- Rounds 2 and 3 both rated thesis clarity strong because the title, TL;DR and "Nobody ran it." agreed with each other. Round 4 rated it weak because they were the *wrong* thesis for what the body had become. A rubric that tests agreement cannot catch that.
- Round 4 found it only because Bex's 2026-11-28 brief on #116 handed it four new questions (first 30 seconds, Cast, hero trio, scold carry).

### G5. Four rounds before the piece was fit to publish. **Confirmed. The human caught what the agents did not.**

- Agent reviews: three rounds, 34 findings, each round run by a fresh-context reviewer or a fresh session. All three said the piece was close to or ready for publishing ("Close to publishable", round 2; "Publishable once one dependency clears", round 3).
- Bex caught the flow problem on the published page, within about 16 minutes of the first publish (#116 timeline comment).
- **Inferred, not confirmed:** approvals went through row-level popups ("Approve all 14" in round 2, "approved all 4" in round 3). Row approval is the right gate for edits, but nothing in the pipeline asks Bex to read the whole piece as a reader before publish. The first full read in context happened on the live page.

### G6. A scope gap left images 1 and 2 unlabelled for 15 more days. **New; not in the brief.**

- Round 1 (2026-11-14) recorded that all three images were also used on the Section Module Showcase page (finding 16: "all three on `ds-section-showcase`").
- #225 was filed for image 3 only, because its trigger was the brand names. The labelling failure, which applied to all three, had no issue of its own.
- Images 1 and 2 stayed unflagged and unstamped on a published page, with alt text describing "photos of a woman", until 2026-11-29 (#116 audit comment). 2026-11-14 to 2026-11-29 is 15 days.

### G7. Still open. **Confirmed.**

- The showcase gallery captions ("Vintage Dolly Tech", "Vintage Dolly Tech w/ link") are not audited. The node's own rule bans "vintage ads", and the second looks like a test string (round 4, Notes). Decided 2026-11-29: folded into the #116 rewrite, no separate issue.
- The showcase page's live render was not checked in a browser after the 2026-11-29 fix (#116 audit comment, "Not checked").
- The 12 round 4 rows are approved and not applied.
- No issue exists yet for either missing mechanism in G1 (pre-publish image check, re-audit on rule change).

## 4. Root cause, by gap

| Gap | Category |
|---|---|
| G1 Content before workflow | Scope misread: #116 was filed as a content job when the subject was an unbuilt workflow |
| G2 No validator | Process gap (no pre-publish image check) and a guard that fires only on already-flagged images |
| G3 Pass grades never gated | Assumption: prose status claims were treated as true once edited |
| G4 Round 3 missed flow | Prompt / spec gap in the red-pen rubric |
| G5 Four rounds | Process gap: no whole-piece reader pass before publish (inferred) |
| G6 Images 1 and 2 | Scope misread: the fix issue was scoped to the finding that triggered it, not the failure |
| G7 Still open | Data / content pipeline issue: captions outside any check |

## 5. System improvements (proposed, not applied)

| # | Fix | Where it lives | Priority |
|---|---|---|---|
| 1 | `validate:content` fails on a published image with null `alt`, and warns on an image whose `alt`/`caption` names an AI tool while `aiGenerated` is false | `apps/web/scripts/validate-content.js` (new check) | Must-have |
| 2 | Before a piece that announces a process is drafted, its start review asks: does the workflow it describes exist and run? If not, file the workflow first or reframe the piece | `docs/write-pipeline-prompt.md` §0 Tracking issue (update to existing process) | Must-have |
| 3 | Any status claim in copy (a ✅, a "Pass", "approved") cites the check that produced it; with no check, it is not written | `docs/write-pipeline-prompt.md` §5 or the node style guide (update) | Must-have |
| 4 | Add an eighth structure row to `/st-red-pen`: "Cold open: what does a reader who knows nothing get from title, subtitle and TL;DR, and does each do a different job?" | `.claude/skills/st-red-pen/SKILL.md` structure score (update) | Must-have |
| 5 | When a finding shows one asset breaks a rule, the fix issue lists every rule it breaks and every asset that shares the breach, not only the triggering one | `.claude/skills/st-red-pen/SKILL.md` Notes guidance (update) | Nice-to-have |
| 6 | Before the publish popup, offer a whole-piece read of the working draft as one option, separate from row approvals | `docs/write-pipeline-prompt.md` publish step (update) | Nice-to-have |
| 7 | When a rule in Principle 13 or `docs/ai/ai-generated-images.md` changes, re-audit live images that the rule covers | new process; owner to decide (could be a `/st-morning` line or a query script) | Nice-to-have |

Fixes 2, 3, 4, 5 and 6 edit rule-defining files and need the Instruction & Rule File Write Gate (diff first). Fixes 1 and 7 are new mechanisms; per CLAUDE.md §Building a mechanism, each names its reader and where it runs before it is built. Fix 1 extends an existing validator, but `validate:content` is not wired to pre-commit or CI today: `.husky/pre-commit` line 3 says it runs "manually pre-PR" because it needs the Sanity API, and `grep validate-content .github/workflows/*.yml` finds nothing. A check that runs only when someone remembers would not have caught #116, so where it runs is part of the fix.

### Decisions, 2026-11-29

| Fix | Bex's answer |
|---|---|
| 1 | Filed as #284 (tool). Runs blocking at publish (write pipeline) and at ship (`/st-ship`). High, Todo |
| 7 | Filed as #285 (tool). A query script the session runs when it changes an image rule. High, Todo |
| 2 | Filed as #286. Backlog, no priority |
| 3 | Filed as #287. Backlog, no priority |
| 4 | Filed as #288. Backlog, no priority |
| 5, 6 | Declined for now; kept here as notes |

All five are set **Relates to** #116 (read back with `relatesTo(first:50)`: 284 to 288 listed). Fixes 2, 3 and 4 are rule-file edits; their diffs go through the Instruction & Rule File Write Gate when executed.

## Friction line

The node announced a workflow that did not exist yet, and three agent reviews graded the copy against itself rather than against the system.

---

## Raw material for round 4 row 12 ("Post-mortem" section)

Facts for a later round to cut down into the node's scold voice. Each is sourced above; none is copy.

- We wrote the announcement before the thing it announced. The rules existed (the toggle since April, Principle 13 since June). The way to ship an image that met them did not, until 30 October, and the pre-publish check still doesn't.
- The node's three example images were the first images ever put through the rules. All three failed.
- The "✅ Pass" grades were typed into the page. Nobody ran the gate. When we fixed them, we fixed the sentences, not the check.
- The only Studio warning fires when an image is already flagged AI-generated. Ours weren't flagged. It said nothing.
- `validate:content` checks slugs and taxonomy. It does not check alt text or the AI toggle. It still doesn't.
- 85 days from the issue to round 4. 56 of them at High priority with no work.
- Four red-pen rounds, 46 findings. Three agent rounds said "close to publishable" or "publishable". Bex published it, read it, and pulled it 16 minutes later.
- Round 3 rated the structure strong on every row that mattered. It checked that the beats were in order, not that they were the right beats.
- When image 3 got fixed for the brand names, images 1 and 2 sat unlabelled on a published page for another 15 days, because the fix was scoped to the brand names, not to the labels.
- Still not done: the showcase captions ("Vintage Dolly Tech", and one that looks like a test string) have never been audited. WE'RE NOT DONE YET.
- The human case: every agent round passed it. The human read it once, as a reader, and saw two stories under one hero.
- Register note for whoever drafts row 12: swearing in node copy is not ruled on by `docs/brand/node-style-guide.md` or the brand voice guide (round 4, Feedback log). Check before drafting.
