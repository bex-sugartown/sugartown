# Post-mortem: ship, release and prioritizing (2026-12-22 to 2026-12-27)

Scope: CI runs and pull requests from 2026-12-22 12:30 UTC, and popups in the session logs from
2026-12-24 17:00 UTC (after the last process post-mortem, `2026-12-24-pr-process-time.md`), to
2026-12-27 11:05 UTC. Trigger: Bex asked for a smoother ship, release and prioritizing flow, popups for every
human input, and fewer gates where a gate is not needed. Version: Minimal + Surgical.

## 1. Expected

- A ship is one run, with one round of approval, and leaves nothing half done.
- A red check means the pull request has a fault.
- A session stops only for a decision that is Bex's to make.

## 2. What we got

**Shipping works and `main` never went red. The friction is in three places:** releases that stay
unfinished, checks that go red over things the pull request did not touch, and popups that were
always answered yes.

| Measure | Result | Source |
|---|---|---|
| CI runs | 84 green, 8 red, none of the red on `main` | `gh run list --created '>=2026-12-22'` |
| Red runs caused by the pull request's own code | 3 of 8 (#492, #512, #524) | `gh run view --log-failed` on each |
| Red runs caused by live Sanity state | 4 of 8 | same |
| Red runs caused by a half-updated Storybook | 1 of 8 (#549) | same |
| Popups | 46, holding 72 answers | session logs |
| Popups where every answer was the recommended one | 39 of 46 | session logs |
| Time popups were open | 613 min, of which two reviews took 455 | session logs |

Limit: open time includes real review and time away, so it is not all waste.

## 3. Gaps and root causes

| # | Gap | Evidence | Root cause |
|---|---|---|---|
| G1 | **The release commit has no route to `main`.** `/st-release` commits to local `main`, but the ship branch is cut from `origin/next`, so the next ship would leave v0.45.0 out, and its `git pull --ff-only` would then fail | `git merge-base --is-ancestor 3286c5de origin/next` is false; ship prompt step 0 and step 3. v0.44.0 reached `main` only inside a feature PR, #446 | Process gap: the `next` model (#455) did not update the release step |
| G2 | A release is always reported incomplete until the next ship | `pnpm check:release` on 2026-12-27: 3 steps outstanding | Process gap: the release is cut after the merge, a rule from before `main` required green checks (#376) |
| G3 | One ship takes many approvals | 2026-12-26 ship and release: 6 popups and 3 typed messages. 2026-12-25 ship: Chromatic, Visual QA and merge in one popup, answered in 0.3 min | Process gap: the prompt says to wait for confirmation before each step |
| G4 | A schema deployed ahead of its branch turns unrelated pull requests red | Schema drift failed the stats PRs #487 (22 h to merge) and #529 (71 min), and Dependabot PR #466 | Tooling: the check compares one deployed schema with whichever branch is running |
| G5 | Deleting a tag in Sanity fails every pull request | #549, 2026-12-27: `monorepo` no longer exists but is still on the orphan list. The next daily stats PR would fail too | Tooling: an out-of-date list entry counts as an error |
| G6 | "PR names an issue" fails when a person pushes to a Dependabot PR | Its only 2 failures in 81 runs, both on Dependabot PRs. Its own kill criterion (two false failures in 90 days) is met | Tooling: it tests who pushed, not who opened the PR |
| G7 | `/st-morning` asks about safe tidying | 11 popups over three mornings, all answered with the recommended option. | Process gap: "do not batch, ask before each" covers actions with nothing to lose |
| G8 | Dependabot moves the Storybook add-ons but not Storybook | #466 (fixed in `40c6a299`) and #549 (fixed in `1b45630a`): the only two npm PRs in the window | Tooling: core is pinned exactly in three files. Cause: Dependabot never checks `storybook` for updates, the only one of 74 direct dependencies it skips and the only one sharing a name with a workspace package (`apps/storybook`) |
| G9 | Each piece of queued work waits for a typed "execute" | 13 "execute" or "start with" messages from 2026-12-25 to 2026-12-26, several pasting queue rows back in | Process gap: `/st-p0` ends without offering to start |

The three real code failures need no new fix. #492 and #512 were tests tied to live components, and
both now use fixed examples. #524 was a generated file missing on a clean machine, fixed in `1679468b`.

**Gates that earned their place, keep:**

| Gate | Why |
|---|---|
| Chromatic review | On 2026-12-26 it led to two real Ledger faults being fixed before they went live |
| Visual spec approval | Bex chose the look in #514, #486 and #73 |
| Publishing in Sanity | Public, and the rule is Bex's |
| Rule-file diffs | Four small ones were checked for a "factual fix" exemption. Only one was purely factual, so it would save little |

## 4. What each fix rests on

| Claim | Proof |
|---|---|
| A release can be cut before the merge and still be verified | `.github/rulesets/main.json` requires green checks before anything reaches `main`; merge commits keep the release commit's ID (ship prompt step 3) |
| Opening the ship PR early adds no deploy | Ship guide: only a merge to `main` is a production deploy. The PR's previews are already built on every ship |
| Stats PRs cannot change the schema | #487 and #529 each change two stats JSON files |
| `git branch -d` cannot lose merged work | It refuses an unmerged branch; each printed ID can restore one |
| Storybook 11.1.0 fixes #549 | Its Storybook check passed on `1b45630a`; the one CI job still failing is G5 |

## 5. System improvements

| # | Fix | Where it lives | Priority | Status |
|---|---|---|---|---|
| 1 | Cut the release on the ship branch, so code, release commit, tag, GitHub Release and milestone finish in one run. Carry the stranded v0.45.0 commit into the next ship | `docs/ship-prompt.md`, `docs/workflows/release-assistant-prompt.md`, `.claude/commands/st-ship.md` | must-have | done (#550) |
| 2 | One approval per ship: open the PR first so CI and Chromatic run, then ask once for Chromatic, Visual QA, release text and merge | `docs/ship-prompt.md`, `docs/workflows/ship-and-close-out.md` | must-have | done (#551) |
| 3 | Checks fail only for the pull request's own faults: skip the schema check on stats-only changes, make an out-of-date orphan entry a warning, delete the `monorepo` entry | `.github/workflows/ci.yml`, `apps/web/scripts/`, `scripts/validate-liveness-probes.js` | must-have | done (#552) |
| 4 | `/st-morning` does safe tidying itself and reports it: update local branches, delete merged local branches, refresh a stats PR, merge a green Dependabot PR into `next`. At most one popup, for real decisions | `docs/workflows/morning-housekeeping-prompt.md`, `docs/conventions/human-gate-conventions.md` | must-have | done (#553) |
| 5 | `/st-p0` applies a re-order without asking when it promotes and closes nothing, then offers to start the first item or run the whole queue | `.claude/skills/st-p0/SKILL.md` | nice-to-have | done (#554) |
| 6 | Retire the "PR names an issue" check, as its own rule says | `.github/workflows/pr-issue-link.yml` | nice-to-have | done (#555) |
| 7 | Find out why Dependabot leaves Storybook behind, and move core and add-ons together | `.github/dependabot.yml`, three `package.json` files | nice-to-have | done (#556) |

## 6. Closing questions

**How should it have happened?**

1. `/st-ship --release` cuts the ship branch, checks content and reviews the code → a reviewed branch.
2. It drafts and commits the release on that branch → one release commit.
3. It opens the pull request → CI and Chromatic run while Bex reviews.
4. One popup: Chromatic, Visual QA, release text, merge → one approval.
5. Merge, tag, GitHub Release, milestone, board → `pnpm check:release` has only the Sanity note left,
   which Bex publishes.

**What will each new check find today?** No fix adds a check. Fix 3 loosens one: `pnpm validate:links`
reports 1 finding today (`monorepo`), which fix 3 clears. Fix 6 removes one.

**Is each hand-off in scope?** `monorepo` is one of the 12 entries #384 lists. The other 11 stay there.

**Where does each rule live?** Ship order: `docs/ship-prompt.md`, summarised in
`docs/workflows/ship-and-close-out.md`. Release text: `docs/workflows/release-assistant-prompt.md`.
Which actions need a click: `docs/conventions/human-gate-conventions.md`.

**Friction line:** the `next` model changed where work collects, and the release step was never moved with it.
