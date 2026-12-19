# Post-mortem: the post-mortem process (2026-12-19)

Scope: how `/st-post-mortem` hands its fixes to the epic and release processes. Evidence: the 2026-12-19 ship-pipeline post-mortem, executed in one session (PRs 404 to 410, issues #403 and #408).

## 1. Expected

A post-mortem ends with fixes that are filed, executed through the same gates as any other work, proven, closed, and tracked, with Bex answering questions in popups so the run does not stall.

## 2. What we got

The analysis stage worked. The follow-up stage was improvised:

- The command ended with a prose "reply with a numbered list" and "I will wait". Bex had to ask for a question matrix and popups before the nine items were decided.
- "Now" has no procedure. The session invented one: branch from `origin/main`, PR, rule-file diff gate, followability walkthrough, `Shipped` status, CHANGELOG line.
- The session stopped three times with approved work left (after the PRs opened, after the stats PR merged, after the `st-handback` finding). Bex asked why it paused.
- Assumptions were proven late: the Actions bypass (rejected 422), the dashboard `NODE_VERSION` as the Storybook cause (wrong, `.nvmrc` was), and the `skip-netlify` marker (half-true: the PR preview still built).

## 3. Gaps

| # | Gap | Evidence | Category |
|---|---|---|---|
| P1 | The command asks decisions in prose and waits | `.claude/commands/st-post-mortem.md` ends "reply with a numbered list"; `docs/post-mortem-prompt.md` has 0 mentions of `AskUserQuestion`; CLAUDE.md §Decisions go in a popup | Process gap |
| P2 | No execute stage: "Now" means "implement it in this session" with nothing about issue, branch, status, gates, close-out | `grep -n "Now" docs/post-mortem-prompt.md` finds no procedure; the 2026-12-19 session assembled it from CLAUDE.md §Issue status and the ship prompt | Process gap |
| P3 | Nothing tells a post-mortem fix whether it is an epic, a bare issue or a doc edit | `st-new-epic`, `st-new-tool` and the bare-issue rule each cover one; the prompt names none | Prompt / spec gap |
| P4 | Assumptions are not a section | The three wrong or half-right assumptions in §2 each surfaced mid-execution. `docs/epic-template.md` line 144 has "Existing-system claims verified"; the prompt has no equivalent | Assumption |
| P5 | `$ARGUMENTS` is wedged into "last X hours" | This command's own header reads "last the post-mortem process, once its analysis ... hours". Happened on 2026-12-19 twice (ship pipeline, this run). A free-text scope is the normal use | Tooling / config drift |
| P6 | Status column is not enforced | `grep -c "| Status |"` on `docs/reviews/post-mortem/2026-1*.md`: 2 of 4 docs have it (the two before the 2026-12-01 rule have none) | Process gap |
| P7 | The doc sat uncommitted for about an hour while its fixes shipped | `2026-12-19-ship-pipeline.md` created 05:05, committed in PR 409 at 06:09 | Process gap |
| P8 | No stop condition between "approved" and "done" | The session ended turns with approved items open; the harness has no per-item state | Process gap |

## 4. Root cause, one line each

The prompt ends at "ask the human", and everything after it is whatever the session remembers from CLAUDE.md. P1 and P5 are the command file; P2 to P4 and P6 to P8 are the prompt.

## 5. System improvements

| # | Fix | Where it lives | Priority | Status |
|---|---|---|---|---|
| 1 | Replace the prose ask with one `AskUserQuestion` matrix: one question per recommendation (Now / Backlog / Skip, recommendation first with its cost), up to 4 per call, batched | `.claude/commands/st-post-mortem.md`, `docs/post-mortem-prompt.md` | must-have | done: this PR, #411 |
| 2 | Add an **Execute** stage: after answers, file one issue per Now/Backlog item (existing labels, `Relates to` the source issue), set `In Progress`, run each through its route, comment evidence, set `Done`, then `Shipped` after CI on `main` | `docs/post-mortem-prompt.md` (new section), reusing CLAUDE.md §Issue status | must-have | done: this PR, #411 |
| 3 | Route table in the prompt: doc or workflow edit, rule-file edit (diff gate + walkthrough), tool, UI change (epic via `st-new-epic`), config change | `docs/post-mortem-prompt.md` | must-have | done: this PR, #411 |
| 4 | Add an **Assumptions** step before the fix table: each claim a fix rests on, with the command that proved it, or "unproven: test X first" | `docs/post-mortem-prompt.md`; same wording as `docs/epic-template.md` line 144 | must-have | done: this PR, #411 |
| 5 | Command takes free text: header reads "Scope: $ARGUMENTS", default last 24 hours | `.claude/commands/st-post-mortem.md` | must-have | done: this PR, #411 |
| 6 | A run does not end while an approved item is unfinished: the Execute stage lists items as an `update_plan` and ends only when every row is `done`, `filed #N` or `declined` | `docs/post-mortem-prompt.md` | must-have | done: this PR, #411 |
| 7 | The post-mortem doc is committed with the first fix PR, not after | `docs/post-mortem-prompt.md` | nice-to-have | done: this PR, #411 |
| 8 | A check that fails the doc if a fix table has no Status column or an `open` must-have older than the run | `scripts/` validator, only if 1 to 7 are not enough after three more post-mortems | nice-to-have | done: `scripts/validate-postmortem-status.js`, CI step, liveness probe; Bex chose Now over my Backlog recommendation |

## 6. The four closing questions

**How should it have happened?**

| Step | Artifact |
|---|---|
| 1. Analyse (sections 1 to 5) | post-mortem doc, uncommitted draft |
| 2. Prove assumptions | Assumptions table, each with its command |
| 3. Decide | one popup matrix, answers recorded in the Status column |
| 4. File | one issue per Now/Backlog item, `Relates to` the source |
| 5. Execute | per item: `In Progress`, the route in step 3, evidence comment, `Done` |
| 6. Ship | `/st-ship` PR path, CI success on `main`, `Shipped` |
| 7. Close | doc committed with Status filled, CHANGELOG lines, friction line |

**What will each new check find today?** Fix 8 is the only check. Run today: 2 of 4 post-mortem docs lack a Status column (`grep -c "| Status |" docs/reviews/post-mortem/*.md`), and the two older ones predate the rule, so a validator would report 2 findings with no owner. Owner to name before building it: a new issue. Fix 8 stays Backlog.

**Is each hand-off in scope?** No fix routes to an existing issue. #297 (write pipeline reads the Status column) is closed and unrelated to these fixes.

**Where does each rule live?**

| Rule | One source | Copies |
|---|---|---|
| Decisions go in a popup | `conventions/human-gate-conventions.md` §Open decisions | CLAUDE.md header, `docs/conventions/human-gate-conventions.md` |
| Issue status stages | CLAUDE.md §Issue status = workflow stage | `docs/ship-prompt.md` step 6 |
| Existing-system claims verified | `docs/epic-template.md` line 144 | none yet; fix 4 would add a copy, so link to it |
| Post-mortem procedure | `docs/post-mortem-prompt.md` | `.claude/commands/st-post-mortem.md` restates the end of it, which is P1 and P5 |

## Friction line

A post-mortem that decides in prose and has no execute stage makes the session improvise the route, and the human ask why it paused.
