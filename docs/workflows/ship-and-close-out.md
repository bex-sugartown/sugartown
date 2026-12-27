# Ship and close-out guide

How work moves from an issue to sugartown.io: feature PRs collect on `next`, and one ship PR
takes `next` to `main`. **n issues, up to n PRs into `next`, 1 ship PR, 1 deploy.** The issues in a
ship are usually unrelated, with no parent issue. Tests pass per PR; Visual QA and Chromatic are
banked and run once, at the ship. Written 2026-12-22 (#455)
from the post-mortem `docs/reviews/post-mortem/2026-12-22-pr-linkage-and-ship.md`, model chosen
by Bex the same day. `CLAUDE.md` §Done vs Shipped stays the source for the board statuses.

## The facts this guide rests on

| Fact | Proved by |
|---|---|
| Every merge to `main` is one sugartown.io production deploy, unless the commit carries the `skip-netlify` marker | root `netlify.toml` has no `ignore` rule |
| A PR into `main` builds two Netlify deploy previews (sugartown, stdpinkmoon) | commit statuses on PRs #441 and #451 |
| A PR into any other branch builds nothing on Netlify | commit statuses on PRs #442, #444, #446 (no `netlify/*` status). Holds while `next` is not added as a branch deploy in Netlify |
| `main` takes only a merged PR with green required checks | `.github/rulesets/main.json` (#376) |
| A closing keyword (`Closes #N`) fires only on a merge into the default branch | GitHub docs, "Linking a pull request to an issue" (not tested here) |

## 1. The branches

| Branch | Holds | Deploys |
|---|---|---|
| `main` | what is live | yes, on every merge |
| `next` | everything `Done` and waiting for the next ship | no |
| `<type>/<issue>-<slug>` | one issue's work in progress | no |

Bots: the stats PR keeps targeting `main` (it carries `skip-netlify`). Dependabot version updates
target `next` (`target-branch: next` in `.github/dependabot.yml`). Dependabot security updates
always open against `main`, whatever that setting says: retarget one with
`gh pr edit <n> --base next` before merging it (#461).

## 2. One issue: branch, PR into `next`, close

1. Set the issue `In Progress`.
2. Branch from `origin/next`.
3. Commit the work **and its close-out** on that branch: `Reviewed:` trailer, CHANGELOG
   `[Unreleased]` line, epic doc move, PRD status lines.
4. Open the PR with `--base next`. First line of the body: `Refs #N`. Set **Relates to** for any
   other issue it touches.
5. **Turn on Auto-fix, start the next piece of work, and merge into `next` when CI passes. Do not
   ask about either** (Bex, 2026-12-24, #493). Start this in the background right after opening
   the PR, so the session is told when CI ends:
   ```bash
   SHA=$(git rev-parse HEAD); sleep 15   # the run takes a few seconds to appear
   RUN=$(gh run list --workflow CI --commit "$SHA" --limit 1 --json databaseId --jq '.[0].databaseId')
   gh run watch "$RUN" --exit-status >/dev/null && gh pr merge <pr> --merge --match-head-commit "$SHA"
   ```
   Watch the CI run, not `gh pr checks`: the required `Lint · Typecheck · Validate · Build` check
   is created only after the two jobs it joins, so a watcher can finish before it exists. Never use
   `gh pr merge --auto` here: `next` has no required checks, so it merges at once. A red run is
   fixed and pushed again. Chromatic is skipped on PRs into `next`; Visual QA and Chromatic do not
   gate this merge, they are banked for the ship (§4). The ship PR into `main` still asks.
6. Close the issue with `gh issue close N` and the `Done` evidence comment naming the PR. If the
   issue changes anything visible, the comment says `Visual QA: pending ship` and lists what to
   look at. The board reads `Done`.

A day's work on five unrelated issues is this section five times: five branches, five PRs into
`next`, five closes, no parent issue.

### 2b. Small related issues may share one PR

Use one branch and one PR when all of these hold (#494):

| Condition | Why |
|---|---|
| The issues touch the same files or came from the same review | they would conflict in `CHANGELOG.md` or wait on each other |
| None changes what a visitor sees, and none changes `apps/studio/schemas/` | Visual QA and schema deploys are judged one issue at a time |
| Each issue has its own commits, naming its number in the subject | one issue can be reverted without the others |

The PR body has one `Refs #N` line per issue. Every issue still gets its own CHANGELOG line, `Done`
comment and close.

**Never open a feature PR into `main`.** **Never base a PR on another feature branch.** If the
work needs an unmerged PR, wait for it to merge into `next`, or put both on one branch.

## 3. One issue split across several PRs (rare: a PRD or an epic with phases)

Only when a single issue is too big for one PR, as #432 was. Unrelated issues never need this.

1. The parent issue stays `In Progress` while any phase PR is open.
2. Each phase is its own branch from `origin/next` and its own PR into `next`, body `Part of #N`.
3. The last phase PR carries the close-out (§2 step 3).
4. Close the parent when that PR merges into `next`.

## 4. When to ship

`/st-ship` opens one PR from `next` into `main`: 1 deploy for everything `Done`.

| Situation | Ship |
|---|---|
| Two or more issues `Done` on `next` | yes |
| A visitor-facing bug fix that should not wait | yes, right after its PR merges into `next` |
| Only docs, rules or close-out commits on `next` | wait for the next code ship |
| Nothing `Done` | no |

**The banked gates run at the ship, before the ship PR merges:**

| Gate | How it runs |
|---|---|
| Chromatic | one run for the whole batch, by CI on the ship PR (#461) |
| Visual QA | Bex reviews every issue whose `Done` comment says `Visual QA: pending ship`: in Chromatic, in the deploy preview of the ship PR, or by hand. A vspec issue still gets its comparison table |

**Bex is asked once, in one popup:** Chromatic, Visual QA, the release text (with `--release`) and
the merge (`docs/ship-prompt.md` step 3a, #551).

An issue that fails either gate: fix it with a new PR into `next` before shipping, or revert
its merge on the ship branch and ship the rest. The reverted issue stays `Done`, does not
deploy, and does not move to `Shipped` (`docs/ship-prompt.md` step 2e).

The ship PR body lists every `Done` issue as `Refs #N`. After CI on `main` concludes `success`,
`/st-ship` sets each to `Shipped`, runs the post-ship checks, then brings `next` level with
`main` (merge `origin/main` into `next`) so the stats commits and the ship merge are on both.

## 5. Before a session ends or switches branch

1. `git status`: commit, or stash with a message naming the issue.
2. Every local branch ahead of `origin/next` has an open PR into `next`, or a line in its issue
   saying why it waits.
3. Tell Bex which branch the checkout is on now.

## Where the pieces live

| Piece | File |
|---|---|
| `next` branch rules: no force-push, no deletion | `.github/rulesets/next.json` (applied 2026-12-22) |
| `main` branch rules: PR and green checks only | `.github/rulesets/main.json` |
| CI on PRs into `next`; Chromatic only on the ship PR | `.github/workflows/ci.yml` |
| Dependabot version updates target `next`; security updates open against `main` | `.github/dependabot.yml` |
| The ship procedure | `docs/ship-prompt.md` |
| `Done` and `Shipped` | `CLAUDE.md` §Done vs Shipped |
| The PR body prompt | `.github/pull_request_template.md` |
