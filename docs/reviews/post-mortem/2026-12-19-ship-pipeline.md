# Post-mortem: ship and release pipeline, 2026-12-14 to 2026-12-19

**Scope:** the ship and release work of the last five days (#358, #366, #367, #369, #324, #377, #382, #375, release v0.43.0 on 2026-12-16, the ship of 2026-12-17, and #376 on 2026-12-19) and the open report "the `stdpinkmoon` Netlify preview fails on every PR". Version: Minimal + Surgical. Measured 2026-12-19.

## 1. Expected

A commit reaches `main` only after CI passed on it (#376), a ship is one PR and one deploy, and every red signal on a PR means something.

## 2. What we got

- `main` takes only a merged PR with the `Lint · Typecheck · Validate · Build` check (ruleset live, probe rejected: `main` stayed at f79b5376).
- Four red checks on every PR from a second Netlify site, `stdpinkmoon`, that nothing in the repo refers to (`grep -rn stdpinkmoon` outside `.git` and `node_modules`: 0 hits).
- Statements in six files that the new rule makes false, and three costs the change added without a decision.

## 3. Gaps (each listed separately)

| # | Gap | Evidence | Category |
|---|---|---|---|
| G1 | `stdpinkmoon` preview fails on every PR, has no owner and no trace in the repo | PRs 401 and 402 each show `Header rules`, `Pages changed`, `Redirect rules` and `netlify/stdpinkmoon/deploy-preview` red. Cause **unverified**: the Netlify tools were not signed in. | Tooling/config drift |
| G2 | The ruleset requires 1 of the 4 jobs in `ci.yml` | `gh api repos/bex-sugartown/sugartown/rules/branches/main` lists one required context; `ci.yml` has `ci`, `storybook-a11y`, `chromatic`, `studio-functions`. #376's objective says `ci.yml` success. A red Storybook a11y or Studio Function job can still merge. | Scope misread |
| G3 | Netlify cost doubled for ships and returned for stats | PR 401: `netlify/sugartown/deploy-preview` "Deploy Preview ready" (a build) before the production deploy on merge. The stats commit carried `[skip ci]`, which Netlify honours; the stats PR's merge commit does not, so a daily production deploy starts. **Credits not measured.** | Assumption |
| G4 | Six statements now false or incomplete | `ci-failure-alert.yml` lines 7-14 ("no protection rule… notify, don't block"); `docs/ship-prompt.md` "triggering 1 Netlify deploy" and "~5 min" CI (PR 402's run took 14 m 3 s); `CLAUDE.md` §Mid-epic checkpoints ("pushing `origin/main`… separate, deliberate act") and no mention of the ruleset anywhere in `CLAUDE.md`; `docs/workflows/cloud-execution.md` step 3 and 6 and `.claude/skills/st-handback/SKILL.md` ("merge the branch into `main`", then ship) never mention a PR | Process gap |
| G5 | No break-glass and no kill-criterion counter | The ruleset has no bypass (GitHub refused an Actions bypass, 422). If `ci.yml` is broken, nothing merges and the only route is editing the ruleset in Settings. #376 retires itself "if it blocks a legitimate ship twice in 90 days"; nothing records a block. | Missing guardrail |
| G6 | A merge can deploy an untested combination | `strict_required_status_checks_policy` is false and Netlify deploys on the push whatever CI says (ship-prompt step 5 says so). The PR head was tested, the merge result was not. | Assumption |
| G7 | `git pull --ff-only origin main` in ship step 3 can fail on the tracked stats files | `stats.json` and `stats.last-good.json` are modified locally by design; the stats PR now changes them upstream. The prompt has no handling. **Not reproduced**: untested until the first stats PR merges. | Process gap |
| G8 | No path for shipping a subset | The local batch held four #361 commits with Chromatic deferred; shipping #376 alone needed a cherry-pick and later a rebase. The prompt describes only "ship everything". | Process gap |
| G9 | A mechanism was proposed on an unchecked claim | "Bypass for the Actions app" was offered, accepted and then rejected by GitHub (422), costing a round trip. The rule exists (`human-instruction-style.md` §Claims about a user interface). | Assumption |
| G10 | `STATS_PR_TOKEN` is a personal token with an expiry and no owner of the renewal | Created 2026-12-19; expiry set by Bex at creation. Nothing reminds anyone. | Process gap |

## 4. Root cause, in one line each

G1 and G3: a second system (Netlify) sits outside the repo and no file lists what it does on a PR. G2 and G6: the objective was stated as "CI passed" and built as "one named check". G4: the change touched a rule and only the files the author remembered. G5 and G10: a guard with no operator procedure. G7 and G8: the ship prompt assumes one clean linear batch. G9: a platform capability was assumed.

## 5. System improvements

| # | Fix | Where it lives | Priority | Status |
|---|---|---|---|---|
| 1 | Find why `stdpinkmoon` fails, then either fix it or unlink the site from this repo in Netlify; record the answer | Netlify dashboard; one line in `docs/` hosting notes | must-have | done: .nvmrc 22.12.0 (PR 404) and 4 GB heap (PR 406), #403; site published 2026-12-19 |
| 2 | Add `Storybook a11y` and `Studio Function tests` to the required checks (leave `Chromatic VRT` out: it never blocks, #88) | `.github/rulesets/main.json`, then re-apply | must-have | done: PR 405, ruleset re-applied, 3 required contexts |
| 3 | Stop a deploy preview for PRs and a production deploy for stats-only merges; measure credits before and after | `netlify.toml` `ignore` rules; ship-prompt "1 deploy" wording | must-have | done, partly measured: `skip-netlify` on stats commits (PR 405). PR 407 merge showed no sugartown.io production deploy; its PR preview still built. Credits not measured. Repeat test: 2026-12-20 06:00 UTC run |
| 4 | Rewrite the six stale statements (G4) and add one CLAUDE.md rule: `main` takes only PRs, the break-glass is Settings, Rulesets | `ci-failure-alert.yml` header, `docs/ship-prompt.md`, `CLAUDE.md`, `cloud-execution.md`, `st-handback` skill (rule-file gate applies) | must-have | done: PR 405 (CLAUDE.md, ship prompt, cloud-execution, ci-failure-alert header). `.claude/skills/st-handback/SKILL.md` not edited: its wording still says merge the branch, open item |
| 5 | Write the break-glass procedure and a block log: one line in #376's issue each time the rule blocks a ship | `docs/ship-prompt.md` hard rules; #376 | must-have | done: PR 405 (ship prompt hard rules). Break-glass click path unverified in the GitHub UI |
| 6 | Walk the stats PR end to end once (manual `workflow_dispatch`), then fix `pull` for dirty stats files in step 3 | `stats.yml` run, `docs/ship-prompt.md` | must-have | done: run 50492446979 opened PR 407, auto-merged after required checks. The `git pull --ff-only` with dirty stats files is not reproduced, open |
| 7 | Add a "ship a subset" path (branch from `origin/main`, cherry-pick, rebase local `main` afterwards) | `docs/ship-prompt.md` | nice-to-have | filed #408 |
| 8 | Turn on "require branches up to date" only if a post-merge red appears; until then log post-merge conclusions in the ship summary | `docs/ship-prompt.md` step 5 | nice-to-have | declined: ship step 5 already reads the post-merge run (CI on af55128, 4434597, 2fbc48e, e74e4b3 all success) |
| 9 | Put a renewal date for `STATS_PR_TOKEN` in a calendar and in `stats.yml`'s comment | `stats.yml` | nice-to-have | done: expiry 2027-12-18 recorded in `stats.yml`. Calendar entry is Bex's |

## 6. The four closing questions

**1. How should it have happened?**
1. State the objective as an observable: "every `ci.yml` job green before merge". (issue body)
2. List every actor that pushes to or builds from `main`: sessions, stats bot, Dependabot, Netlify, `stdpinkmoon`. (audit count in the issue)
3. Check each platform capability before offering it (Actions bypass). (issue comment)
4. Grep every file that states the old rule, rewrite in the same PR. (walkthrough table in the commit)
5. Apply the ruleset, probe, record the cost change. (evidence comment)
6. Friction line, post-ship checks.

**2. What will each new check find today?** Fix 2 adds required contexts: `gh api repos/bex-sugartown/sugartown/rules/branches/main --jq '[.[]|select(.type=="required_status_checks")|.parameters.required_status_checks[].context]'` returns 1 of 4 job names today. No finding is owed by other issues; the owner of clearing G1 is fix 1.

**3. Is each hand-off in scope?** No fix is routed to an existing issue yet. #88 (Chromatic gating status) is open and is the home for "Chromatic never blocks"; its scope has **not been opened** in this post-mortem, so that hand-off is unconfirmed until filing.

**4. Where does each rule live?**

| Rule | Source file | Copies or quotes |
|---|---|---|
| `main` takes only a PR with a green check | `.github/rulesets/main.json` | `docs/ship-prompt.md` step 3 and hard rules, `docs/switch-prompt.md` line 13, `docs/workflows/release-assistant-prompt.md` tag text; **missing** from `CLAUDE.md` |
| Ship is one deploy | none stated as a rule | `docs/ship-prompt.md` step 3 text, memory file `feedback_git_push.md` |
| Stats data lands daily without a deploy | `stats.yml` (formerly `[skip ci]`) | `CLAUDE.md` §Generated stats files |
| CI failure alerts go to `main` only | `.github/workflows/ci-failure-alert.yml` | its header comment contradicts the ruleset |


## 7. Added after the fixes (2026-12-19)

- **G11: the Storybook site was stale for 3 days unnoticed.** Its Netlify check was not required and nothing alerted. Cause was `.nvmrc` pinning Node 20.19.0 against Storybook 11 (needs 22.12+), then a 2 GB heap out-of-memory on Node 22. Fixed by #403. Whether to make a Storybook Netlify check required is open: it would block ships on a Netlify outage.
- **Friction line:** a mechanism (Actions bypass) was offered before checking GitHub allows it on a personal repo; the check cost a round trip.
