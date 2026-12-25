# Post-mortem: time cost of the PR process (2026-12-24)

Scope: 2026-12-24, 10:29 to 16:49 UTC (02:29 to 08:49 Pacific), 380 minutes. Eight issues closed
(#443, #472, #476, #479, #482 to #485) through seven PRs into `next` (#480, #481, #488 to #492).
Trigger: Bex asked whether each PR really takes 15 to 30 minutes, or whether steps are overkill.
Version: Minimal + Surgical.

## 1. Expected

- Small issues run back to back, with the PR adding little time to each.
- A session stops for Bex only where a gate needs it.

## 2. What we got

**The PR step takes 9 to 14 minutes when nothing goes wrong, nearly all of it CI.** Most of the
day was the session waiting for an answer.

| Where the 380 minutes went | Minutes | Share |
|---|---|---|
| A popup was open and no session was working | 156 | 41% |
| At least one session was working | 112 | 29% |
| No popup, no CI, no session working: waiting for the next typed message | 86 | 23% |
| CI was running and nothing else was happening | 25 | 7% |

Method: tool-call timestamps in the four session logs, merged second by second, plus CI run times
from `gh run list`. Limit: the logs cannot tell reading a spec from being away, so the first and
third rows include real review work.

| PR | Issue | Open to merged | CI runs | Note |
|---|---|---|---|---|
| #480 | #479 | 13 min | 1 | 4 added lines |
| #481 | #476 | 14 min | 2 | second push after opening |
| #488 | #482 | 9 min | 1 | |
| #489 | #483 | 10 min | 1 | |
| #490 | #484 | 11 min | 2 | second push after opening |
| #491 | #485 | 22 min | 2 | CHANGELOG conflict with #490, so CI ran again |
| #492 | #472, #443 | 46 min | 2 | one CI failure, then 27 min between green and merge |

27 popups carried 47 questions.

## 3. Gaps

| # | Gap | Evidence | Category |
|---|---|---|---|
| G1 | Sessions ask permission to merge into `next`, though the guide says to merge when checks pass | `ship-and-close-out.md` §2 step 5. Asked for #480, #481, #488, #489. #492 was green at 16:21 and merged at 16:48, after Bex typed "CI is green, merge 492" | Process gap |
| G2 | One PR per issue, even for small related ones | #483, #484 and #485 used three PRs and five CI runs; #491 hit a CHANGELOG conflict caused by #490 | Process gap |
| G3 | Rule-file diffs were asked for after the build, not at the spec sign-off | `CLAUDE.md` §Phase 0 already says sign-off covers them. #476 asked at 11:09, #482 at 13:08, 13:19 and 13:38, #472 at 15:14 (47 min open) | Process gap (rule exists, not followed) |
| G4 | Component registry rows go through the rule-file gate, though a validator already checks part of them | Separate popups at 13:08 and 13:56; the pre-commit hook blocks the commit until they are approved | Process gap |
| G5 | Finished or small work waited behind a large review | The 14:07 popup joined the #472 spec to the #484 and #485 decisions. It was open 31 min, and #484 was committed one minute after the answer | Process gap |
| G6 | CI runs its slow steps one after another and builds the site twice | #492's main job: 655 s, of which page tests 245 s, probes 88 s, build 81 s, MCP tests 63 s. The page-test step rebuilds the site first (about 70 s) | Tooling |
| G7 | Page tests run locally and again in CI for every issue, including docs-only ones | #485 changed comments and docs; its page tests ran locally and in both CI runs | Process gap |

| G8 | Bex steps away while a session runs and does not learn that it needs an answer | Bex, 2026-12-24: "I wander off when I don't know that you are done". The app's banner, sound and Dock settings are all on (`get_settings`), so they are not enough | Process gap |

**Not overkill, keep:** the code review (about 3 min each; it found real faults in #476 and #484),
the Storybook accessibility job (runs beside the main job), and banking Visual QA and Chromatic.

**Not shown:** that the PR model lowered output. Issues closed per day were 4, 7, 17, 13, 1 before it
(2026-12-14 to 18) and 11, 11, 6, 7, 3, 8 since, and issue sizes differ too much to compare.

## 4. Root causes

- G1, G3, G4, G5: **the session treats each step as a new question.** Popups block the session, so
  an unneeded or badly timed one stops everything.
- G8: **a popup is only as good as the alert that announces it.** This is the likeliest reason the two
  waiting rows are so large, and faster checks would not have changed it.
- G2, G7: **the guide has one size of process.** A comment-only issue takes the same route as #472.
- G6: **steps were added to one CI job over time** and nobody timed the whole job.

## 5. System improvements

| # | Fix | Where it lives | Priority | Status |
|---|---|---|---|---|
| 1 | Merge into `next` when required checks pass, without asking. Turn on Auto-fix when the PR opens, without asking | `docs/workflows/ship-and-close-out.md` §2, `CLAUDE.md` §Mid-epic commit checkpoints | must-have | done: #493, PR #498 |
| 2 | Small related issues may share one branch and one PR: one commit per issue, one `Refs #N` line each. A visual or schema change keeps its own PR | `docs/workflows/ship-and-close-out.md` §2, `CLAUDE.md`, ship prompt step 2e (revert the commit, not the merge) | must-have | done: #494, PR #498 |
| 3 | One approval round per issue: rule-file diffs go in the spec sign-off popup. Registry rows that only record what the code now does need no approval | `CLAUDE.md` §Instruction & Rule File Write Gate and §Phase 0, `docs/conventions/human-gate-conventions.md` | must-have | done: #495, PR #498 |
| 4 | Ask small decisions first and finish that work before opening a large review. Never join unrelated issues in one popup | `docs/conventions/human-gate-conventions.md` | must-have | done: #495, PR #498 |
| 5 | Split the main CI job in two that run side by side, and stop the second site build | `.github/workflows/ci.yml`, `playwright.config.ts` | nice-to-have | done: #496, PR #498 |
| 6 | Skip the local page tests when a diff touches no web or design-system code; CI's run is the evidence | `CLAUDE.md` close-out step 1b | nice-to-have | done: #497, PR #498 |
| 7 | Send a push notification when a popup or a finished piece of work follows more than about five minutes of work | `docs/conventions/human-gate-conventions.md` | must-have | done: #495, PR #498 |

### Assumptions behind the fixes

| Claim | Proof |
|---|---|
| Nothing on GitHub forces a merge approval on `next` | `.github/rulesets/next.json` holds only no-force-push and no-deletion |
| The page-test step builds again | `playwright.config.ts` `webServer.command`; run 51621932842 shows the gap before "Running 103 tests" |
| Two CI jobs take about 6 minutes instead of 11 | measured on PR #498, commit `f124c47f`: whole run 350 s, both jobs 332 s, 103 page tests passed; #492 took 663 s |
| The `main` ruleset needs no change | the required check's name is kept by a job that joins the two (`ci.yml`, #496) |
| `gh pr merge --auto` is unsafe on `next` | `next.json` has no required checks for it to wait on |

## 6. Closing questions

**How should it have happened?**

1. Spec, class names and rule-file diffs approved in one popup → one sign-off.
2. Build, review and local tests with no stops → one commit per issue.
3. PR into `next`, Auto-fix on, next issue starts while CI runs → a green PR.
4. Merge on green, issue closed with evidence → `Done`.
5. #483, #484 and #485 as one PR → one CI run, no CHANGELOG conflict.

**What will each new check find today?** No fix adds a check.

**Is each hand-off in scope?** No fix is routed to an existing issue.

**Where does each rule live?** Merging and PR shape: `docs/workflows/ship-and-close-out.md`, quoted in
`CLAUDE.md`. Approval gates: `CLAUDE.md` and `docs/conventions/human-gate-conventions.md`.

**Friction line:** sessions stopped to ask for things the rules had already answered.
