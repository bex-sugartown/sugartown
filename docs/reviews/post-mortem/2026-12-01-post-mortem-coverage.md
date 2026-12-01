# Post-Mortem — why the 2026-11-29 #116 post-mortem missed the 2026-12-01 edits (Minimal + Surgical)

**Date:** 2026-12-01
**Subject:** `docs/reviews/post-mortem/2026-11-29-ai-illustration-review-node.md` (the "first post-mortem") and what it did not produce
**Question (Bex):** why didn't the last post-mortem contain these edits? What happened, how should it have happened, how do we keep it from happening again, how do we do it better next time?
**Method:** every figure is read from a named source in this session: the first post-mortem, `gh issue view 284|285|286|287 --comments`, the board, `docs/reviews/red-pen/2026-11-30-ai-illustration-review-round-5.md`, `apps/web/scripts/lib/image-rules.cjs`, `apps/web/src/components/PageSections.jsx`, and `pnpm validate:content` run 2026-12-01.

---

## 1. What was expected

The first post-mortem would find why #116 took four rounds and file fixes that stop the same failure. Its fixes would then land, and a later round of #116 would not need another set of system changes.

## 2. What we got

On 2026-12-01, six pieces of work the first post-mortem did not produce:

| Edit, 2026-12-01 | Where | Did the first post-mortem cover it? |
|---|---|---|
| 109 image warnings and 6 blocking errors on live content; requirements matrix | #295 | No. It filed the check (#284), not the cleanup of what the check would find |
| #116 checklist claimed `[script]` on three lines no script runs | node, `6331e1cb`, rev `sSa0189a3` | Partly. Its G3 fix (#287, status claims cite the check) is still Backlog, not done |
| Image gate moved into `docs/ai/ai-generated-images.md` as the one source | `6331e1cb` | No. It never asked where each rule lives |
| "What should it have looked like?" section, step table, diagram | node, round 6 | No. Its prompt has no "how should it have happened?" question |
| Mermaid styles stripped by the site renderer; caption was false | `43c685f3` | No. New work, found by a browser check today |
| Mini brief for a rule rollout | #296 | No. Same cause as the "how should it have happened" row |

## 3. Gaps

**G1. A new check shipped with no owner for what it found.** #284's close-out (2026-11-30 11:59 UTC) records "141 images, 6 errors (missing alt), 109 warnings" and routes "the 66 legacy warnings" to #285. #285 is a session-run re-audit script: its body has no cleanup scope. The count in the hand-off (66) disagrees with the count above it (109). The 6 errors were left in place although step 2b of the next ship blocks on them, and it did, today.

**G2. The fix for the root cause was filed and not done.** The first post-mortem's G3 ("Pass grades never gated") became #287. #287 sits in Backlog with no priority. Round 5 (2026-11-30) wrote the checklist without it and tagged lines `[script]` with no check named.

**G3. A coverage claim was verified by the rule's existence, not by what it detects.** Round 5 finding 4 marked "the toggle, tool, stamps-attached and no-stamps-unflagged lines run too" as verified. `image-rules.cjs`: `ai-no-tool` runs only when the flag is already on; `ai-named-unflagged` fires only when the alt or caption names a tool; `flagged-no-stamps` checks that files are attached, not what they contain. Round 5 did catch two overclaims (brand names, stamp matching).

**G4. One rule, two places.** Round 5 (Bex's choice) merged the rules and the gate into the node's code block. The rule doc did not get the checklist, so the node became the only copy of the rule. Neither the first post-mortem nor round 5 asked where each rule's source of truth lives.

**G5. The post-mortem asked what went wrong, never what right looks like.** The prompt's five sections are expected, got, gaps, root cause, fixes. Fixes are per gap. Nothing asks for the end-to-end order of work and its artifacts, so the target process (check before claim, audit before announce, one source) was never written down until Bex asked today.

**G6. Nothing re-checks a post-mortem's fixes.** Of the five filed fixes: #284 and #288 shipped, #285 is Todo, #286 and #287 are Backlog. The post-mortem doc has no status column and no re-check date, so recurrence of G3 there was not caught by the post-mortem itself.

**G7. The diagram gate checks claims, not rendering.** `docs/diagrams/README.md` asks for a committed source and a claim table. `PageSections.jsx` lines 700 to 707 strip `style`, `classDef` and `class` lines before render, so the committed source's dashed box and colours never appeared and the caption was false. Found only because the session opened the page.

## 4. Root cause

| Gap | Category |
|---|---|
| G1 | Process gap: a new check's day-one findings had no owning issue; the hand-off was not verified against the target's scope |
| G2 | Process gap: post-mortem fixes are filed, not tracked to done |
| G3 | Assumption: a rule id existing was taken to mean the claim is checked |
| G4 | Process gap: no "where does this rule live?" question at authoring or post-mortem |
| G5 | Prompt / spec gap in `docs/post-mortem-prompt.md` |
| G6 | Process gap: no re-check of post-mortem fixes |
| G7 | Tooling / config drift: source and render differ by design, and the gate reads the source |

## What happened, how it should have happened

**What happened.** The first post-mortem diagnosed the #116 failure well and filed five fixes. It treated each gap on its own. The fixes were issues, so they waited on the board like any issue. The one that shipped (#284) found a site-wide backlog and passed it to an issue that does not fix things. The one that would have prevented today's overclaim (#287) did not run. Round 5 then rebuilt the rule inside the node. Today, Bex's questions surfaced it all at once.

**How it should have happened.** The post-mortem should have ended with the target order of work, not only a fix list: frame, rule in one file, check, audit everything live, then write. Each fix that adds a check names the issue that clears its day-one findings. The fix for the root cause (#287) runs before the next round of the same piece. The post-mortem doc carries a status column, re-read when the next round starts.

## 5. System improvements

| # | Fix | Where it lives | Priority | Status |
|---|---|---|---|---|
| 1 | Add "How should it have happened?" to every version: the target order of work and the artifact each step produces | `docs/post-mortem-prompt.md` (update) | Must-have | done, this commit |
| 2 | For each fix that adds a check: run it on everything live now, record the count and the command, and name the issue that owns clearing the findings | `docs/post-mortem-prompt.md` (update) | Must-have | done, this commit |
| 3 | Every fix routed to an existing issue: open that issue and confirm the fix is in its scope, with matching counts (close-out step 5b, applied to post-mortems) | `docs/post-mortem-prompt.md` (update) | Must-have | done, this commit |
| 4 | Fix table carries a Status column; any later round of the same work re-reads it and blocks on an unfinished must-have that covers the same gap | `docs/post-mortem-prompt.md` (update); `docs/write-pipeline-prompt.md` §0 (update) | Must-have | prompt half done, this commit; write-pipeline half open |
| 5 | Ask, per rule touched: where is its one source, and which pages copy it? | `docs/post-mortem-prompt.md` (update) | Nice-to-have | done, this commit |
| 6 | A claim that a check covers something is verified by reading what the rule detects, not by finding a rule id | `.claude/skills/st-fact-check/` and red-pen claim checks (update) | Must-have | diff drafted, awaiting approval |
| 7 | Diagram gate: view the diagram rendered by the site, not only the source; the source omits what the renderer strips | `docs/diagrams/README.md` (update) | Must-have | diff drafted, awaiting approval |
| 8 | Do #287 before the next round of any piece with status claims | board: #287 priority | Must-have | done: #287 High, Todo |

Fixes 1 to 5 are one diff to `docs/post-mortem-prompt.md`; 6 and 7 edit rule files and go through the Instruction & Rule File Write Gate.

## Friction line

A post-mortem that files fixes but does not track them, or say what right looks like, gets its lessons relearned one round later.
