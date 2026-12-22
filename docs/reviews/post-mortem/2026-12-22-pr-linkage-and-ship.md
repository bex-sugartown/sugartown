# Post-mortem: PR-to-issue linkage, closing issues, and when to ship (2026-12-22)

Scope: 2026-12-19 (PR-only `main`, #376) to 2026-12-22. 20 PRs merged to `main` or to feature
branches; issues #148, #376, #403, #411, #417, #424 to #428, #430, #432 to #437, #445. Trigger: a
session closed #432 while its close-out commit `72a185dc` sat on `chore/432-closeout`, then told
Bex the checkout had moved from `docs/148-guardrails-audit`. Version: Minimal + Surgical.
Deliverable: the ship and close-out guide, drafted locally at `docs/drafts/455-ship-and-close-out.md` (fix 1, #455).

## 1. Expected

- Each PR names the issue it serves, and a finished issue closes when its PR merges.
- An issue's record (CHANGELOG line, epic or PRD close-out) reaches `main` with its code.
- Several issues reach `main` in one ship, so 15-credit deploys happen once per ship, not once per issue (the design since SUG-100).
- `/st-ship` sees exactly what is not on `main` yet.
- A session ends with every branch merged, in an open PR, or explained.

## 2. What we got

- 2 of 20 PRs since 2026-12-19 carry a closing keyword (#404 → #403, #412 → #411). Every other
  issue was closed by hand with `gh issue close`.
- #432's workstream ran as 5 PRs. Three were stacked: #442 into #441's branch, #444 into #442's,
  #446 into #444's. A keyword would not have closed anything on those merges.
- #432 (closed 2026-12-22 13:09) and #148 (closed 12:59) both read `Done` on the board while
  their close-out commits are on unmerged branches: `chore/432-closeout` 1 commit ahead of
  `origin/main`, `docs/148-guardrails-audit` 2 ahead, including #148's research doc itself.
- Local `main` is 7 commits behind `origin/main`. `/st-ship` Phase 1 compares branches to local
  `main`, so today it would report `chore/432-closeout` as 8 ahead (really 1) and `fix/322-actions`
  and `fix/449-deps` as stranded (both merged).
- **The one-ship-one-deploy design was bypassed.** Every PR merged to `main` was a production
  deploy (root `netlify.toml` has no `ignore` rule). On 2026-12-21 and 2026-12-22, #441, #451, #449
  and #322 each deployed, none through `/st-ship`: four deploys where the design allows one or two.
  Each PR into `main` also built two deploy previews (commit statuses on #441, #451).
- The session moved Bex from `docs/148-guardrails-audit` to `chore/432-closeout` and stashed the
  stats files (`stash@{0}`) on the way.

## 3. Gaps

| # | Gap | Evidence | Category |
|---|---|---|---|
| L1 | No rule says how a PR names its issue | `grep -rn "Closes #\|gh pr create" CLAUDE.md .claude docs/workflows docs/conventions` finds only `docs/ship-prompt.md:261` (the ship PR, no issue). No `.github/pull_request_template.md` | Process gap |
| L2 | Stacked PRs are allowed by nothing and forbidden by nothing | #442, #444, #446 base branches (`gh pr list --json baseRefName`) | Process gap |
| L3 | `Done` = "committed locally" predates PR-only `main` | `CLAUDE.md` §Done vs Shipped (SUG-100, 2026-08-19); #376 on 2026-12-19. #432 and #148 are `Done` with commits on no PR | Tooling / config drift (rule outlived its context) |
| L4 | The close-out commit is written after the last code PR merges | `72a185dc` (#432) and `83dbbbe1` (#148) both committed on new branches after their code merged | Process gap |
| L5 | PR-only `main` gave feature work no place to collect before a ship, so sessions opened feature PRs straight into `main` and each merge deployed | `docs/ship-prompt.md` assumes work collects on local `main`; 4 feature and bot PRs merged into `main` in two days. PRs into other branches build nothing on Netlify (statuses on #442, #444, #446) | Process gap |
| L6 | `/st-ship` Phase 1 measures against stale local `main` and never fetches | `docs/ship-prompt.md` lines 72-82 use `main..$b`; measured counts above | Tooling / config drift |
| L7 | No end-of-session branch hand-off | Branch switch plus stash reported after the fact; `CLAUDE.md` §Mid-epic checkpoints covers commits, not which branch is checked out | Process gap |

## 4. Root causes

- L1, L2, L4, L5, L7: **the PR-only change (#376) changed how work reaches `main`, and only the
  ship prompt was rewritten for it.** Feature work started going through its own PRs the same
  day, with nowhere to collect except `main`, so each merge became its own deploy.
- L3, L6: **two rules still assume local `main` is where work collects.**

## 5. System improvements

| # | Fix | Where it lives | Priority | Status |
|---|---|---|---|---|
| 1 | Ship and close-out guide on the `next` model (Bex chose 2026-12-22): feature PRs into `next` with `Refs #N`, no stacked PRs, close-out in the last PR, `/st-ship` opens one `next` → `main` PR, then merges `main` back into `next`; Dependabot targets `next`; `CLAUDE.md` §Done vs Shipped reads `Done` = merged into `next` | new `docs/workflows/ship-and-close-out.md`; `CLAUDE.md`; `docs/ship-prompt.md`; `.github/dependabot.yml`; a ruleset on `next` | must-have | done: #455, `fb340765` (`next` created, ruleset applied, guide, CLAUDE.md, ship prompt v9, CI, Dependabot) |
| 2 | PR template with the issue line and a close-out checklist | new `.github/pull_request_template.md` | must-have | done: #455, `fb340765` |
| 3 | `/st-ship` Phase 1 fetches, compares branches to `origin/next`, and lists closed issues whose commits are not on `origin/next` | `docs/ship-prompt.md` Phase 1 | must-have | done: #455, `fb340765` (ship prompt v9 Phase 1) |
| 4 | CI check: a non-bot PR into `next` names an issue (`Refs #N` or `Part of #N`) | `.github/workflows/ci.yml`, new step | nice-to-have | done: #457, `0f09a54e` (`.github/workflows/pr-issue-link.yml`) |
| 5 | Merge `chore/432-closeout` and `docs/148-guardrails-audit` | `/st-ship` | must-have | declined: Bex chose on 2026-12-22 to leave them for the next `/st-ship` |
| 6 | Seven consumer files still sent work to `main` or asked Visual QA at close-out (found by #455's walkthrough) | `docs/epic-template.md`, `docs/conventions/vqa-workflow.md`, `.claude/rules/epics.md`, `docs/workflows/cloud-execution.md`, `.claude/agents/cloud-handback-reviewer.md`, `docs/switch-prompt.md`, `docs/workflows/morning-housekeeping-prompt.md` | must-have | done: #456, `09c3a577` |

## 6. Closing questions

**How should it have happened?**

1. Issue at `In Progress` → branch from `origin/next`.
2. Code, review trailer, CHANGELOG line, doc moves, all on that branch.
3. PR into `next`, body `Refs #N` (or `Part of #N` for a phase). No Netlify build.
4. Required checks green → merge into `next` → close the issue with evidence → `Done`. Unrelated
   issues each repeat steps 1 to 4; no parent issue.
5. Two or more issues `Done` → `/st-ship` runs the banked Chromatic and Visual QA for the batch →
   one `next` → `main` PR → 1 deploy → CI green →
   `Shipped`, post-ship checks, `main` merged back into `next`.
6. Session ends naming the checked-out branch and any branch still waiting.

**What will each new check find today?** Fix 3, run by hand now: 2 closed issues (#432, #148)
with commits not on `origin/main`; owner is the next `/st-ship` (fix 5). Fix 4 against the last 20
PRs: 15 non-bot PRs to `main` or feature branches, 2 with a closing line; it applies only to new
PRs, so nothing needs clearing.

**Is each hand-off in scope?** Fixes route to #455, #456 and #457, each filed from this post-mortem with the scope above. #408 ("ship a subset") is
related to fix 3 but does not cover it.

**Where does each rule live?**

| Rule | Source | Copies or quotes |
|---|---|---|
| `main` takes only a PR | `.github/rulesets/main.json` | `CLAUDE.md` §Mid-epic checkpoints, `docs/ship-prompt.md` |
| Done / Shipped meaning | `CLAUDE.md` §Done vs Shipped | `docs/ship-prompt.md` Phase 3 step 6, the new guide §4 |
| PR names its issue | the new guide §2 (fix 1) | the PR template (fix 2), the CI check (fix 4) |
| When to ship | the new guide §4 (fix 1) | `docs/ship-prompt.md` "When to use" |

## Friction line

The PR-only switch gave feature work no branch to collect on, so sessions merged straight to
`main`, each merge deployed, and issues closed with their close-out still on a branch. The first
draft of the fix repeated the mistake (one PR per issue into `main`); Bex caught it.
