# Post-mortem: PR-to-issue linkage, closing issues, and when to ship (2026-12-22)

Scope: 2026-12-19 (PR-only `main`, #376) to 2026-12-22. 20 PRs merged to `main` or to feature
branches; issues #148, #376, #403, #411, #417, #424 to #428, #430, #432 to #437, #445. Trigger: a
session closed #432 while its close-out commit `72a185dc` sat on `chore/432-closeout`, then told
Bex the checkout had moved from `docs/148-guardrails-audit`. Version: Minimal + Surgical.
Deliverable: the ship and close-out guide, drafted locally at `docs/drafts/455-ship-and-close-out.md` (fix 1, #455).

## 1. Expected

- Each PR names the issue it serves, and a finished issue closes when its PR merges.
- An issue's record (CHANGELOG line, epic or PRD close-out) reaches `main` with its code.
- A written rule says when a merge to `main` happens, given that each merge is a deploy.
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
- Every PR merged to `main` was a production deploy: root `netlify.toml` has no `ignore` rule.
  On 2026-12-21 and 2026-12-22, #441, #451, #449 and #322 each deployed; none went through
  `/st-ship`.
- The session moved Bex from `docs/148-guardrails-audit` to `chore/432-closeout` and stashed the
  stats files (`stash@{0}`) on the way.

## 3. Gaps

| # | Gap | Evidence | Category |
|---|---|---|---|
| L1 | No rule says how a PR names its issue | `grep -rn "Closes #\|gh pr create" CLAUDE.md .claude docs/workflows docs/conventions` finds only `docs/ship-prompt.md:261` (the ship PR, no issue). No `.github/pull_request_template.md` | Process gap |
| L2 | Stacked PRs are allowed by nothing and forbidden by nothing | #442, #444, #446 base branches (`gh pr list --json baseRefName`) | Process gap |
| L3 | `Done` = "committed locally" predates PR-only `main` | `CLAUDE.md` §Done vs Shipped (SUG-100, 2026-08-19); #376 on 2026-12-19. #432 and #148 are `Done` with commits on no PR | Tooling / config drift (rule outlived its context) |
| L4 | The close-out commit is written after the last code PR merges | `72a185dc` (#432) and `83dbbbe1` (#148) both committed on new branches after their code merged | Process gap |
| L5 | No rule for when to merge, now that every merge is a deploy | `docs/ship-prompt.md` assumes work collects on local `main` and ships once; sessions merged 4 PRs straight to `main` in two days | Process gap |
| L6 | `/st-ship` Phase 1 measures against stale local `main` and never fetches | `docs/ship-prompt.md` lines 72-82 use `main..$b`; measured counts above | Tooling / config drift |
| L7 | No end-of-session branch hand-off | Branch switch plus stash reported after the fact; `CLAUDE.md` §Mid-epic checkpoints covers commits, not which branch is checked out | Process gap |

## 4. Root causes

- L1, L2, L4, L5, L7: **the PR-only change (#376) changed how work reaches `main`, and only the
  ship prompt was rewritten for it.** Feature work started going through its own PRs the same
  day, and nothing describes that path.
- L3, L6: **two rules still assume local `main` is where work collects.**

## 5. System improvements

| # | Fix | Where it lives | Priority | Status |
|---|---|---|---|---|
| 1 | Write the ship and close-out guide: one PR per issue to `main`, `Closes`/`Part of` line, no stacked PRs, close-out in the last PR, when to merge, multi-PR workstreams, end-of-session branches; edit `CLAUDE.md` §Done vs Shipped to point at it | new `docs/workflows/ship-and-close-out.md`; `CLAUDE.md` §Done vs Shipped | must-have | filed #455 (Backlog, Bex 2026-12-22) |
| 2 | PR template with the issue line and a close-out checklist | new `.github/pull_request_template.md` | must-have | open |
| 3 | `/st-ship` Phase 1 fetches, fast-forwards local `main`, compares branches to `origin/main`, and lists closed issues whose commits are not on `origin/main` | `docs/ship-prompt.md` Phase 1 | must-have | open |
| 4 | CI check: a PR to `main` from a non-bot author names an issue (`Closes #N` or `Part of #N`) | `.github/workflows/ci.yml`, new step | nice-to-have | open |
| 5 | Merge `chore/432-closeout` and `docs/148-guardrails-audit` | `/st-ship` | must-have | declined: Bex chose on 2026-12-22 to leave them for the next `/st-ship` |

## 6. Closing questions

**How should it have happened?**

1. Issue at `In Progress` → branch from `origin/main`.
2. Code, review trailer, CHANGELOG line, doc moves, all on that branch.
3. PR to `main`, body `Closes #N` (or `Part of #N` for a phase).
4. Required checks green, Visual QA and Chromatic gates cleared → merge (1 deploy).
5. Keyword closes the issue → `Done`; `/st-ship` sweep sees CI green → `Shipped`, runs post-ship
   checks.
6. Session ends naming the checked-out branch and any branch still waiting.

**What will each new check find today?** Fix 3, run by hand now: 2 closed issues (#432, #148)
with commits not on `origin/main`; owner is the next `/st-ship` (fix 5). Fix 4 against the last 20
PRs: 15 non-bot PRs to `main` or feature branches, 2 with a closing line; it applies only to new
PRs, so nothing needs clearing.

**Is each hand-off in scope?** No fix routes to an existing issue. #408 ("ship a subset") is
related to fix 3 but does not cover it.

**Where does each rule live?**

| Rule | Source | Copies or quotes |
|---|---|---|
| `main` takes only a PR | `.github/rulesets/main.json` | `CLAUDE.md` §Mid-epic checkpoints, `docs/ship-prompt.md` |
| Done / Shipped meaning | `CLAUDE.md` §Done vs Shipped | `docs/ship-prompt.md` Phase 3 step 6, the new guide §4 |
| PR names its issue | the new guide §1 (fix 1) | the PR template (fix 2), the CI check (fix 4) |
| When to merge | the new guide §3 (fix 1) | `docs/ship-prompt.md` "When to use" |

## Friction line

The PR-only switch changed how work reaches `main`, and only the ship prompt was rewritten,
so issues closed with their close-out still on a branch.
