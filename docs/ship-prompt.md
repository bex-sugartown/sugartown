# PROMPT — Sugartown Ship
**Version:** v9 (2026-12-22)
**Supersedes:** v8 (2026-12-19); v7 (2026-12-15); v6 (2026-12-13); v5 (2026-11-06); v5 superseded v4 (2026-11-06); v4 superseded v3 (2026-09-05); v3 superseded v2 (2026-08-19), consolidated from `/eod` and `/mini-release` under SUG-100 Phase 3b

> **v8 → v9 changes (issue #455):**
> - Feature PRs merge into `next`; the ship takes `next` to `main` in one PR, one deploy. Phase 1
>   fetches and measures against `origin/next` and `origin/main`, never local `main`.
> - Step 0 cuts `ship/<date>` from `origin/next`; steps 2b to 2d commit there.
> - New step 2e: the banked Visual QA for every `Done` issue marked `Visual QA: pending ship`.
> - New step 3b: `next` is brought level with `main` after the merge.

> **v7 → v8 changes (issue #376):**
> - Step 3 ships through a pull request, because `main` now requires one and a passing
>   `Lint · Typecheck · Validate · Build` check. Release tags are pushed after the merge.
> - Step 5 reads the post-merge run on `main`; the gate itself ran on the PR in step 3.

> **v6 → v7 changes (issue #366):**
> - The Chromatic pre-flight moves from step 2 to step 2d, after the content check and the code
>   review. Step 2c always adds a commit, so a build made before it was never on the pushed
>   commit, and CI's Chromatic job built the whole batch a second time.
> - Step 3 confirms HEAD is still the commit step 2d built. Step 5 reads CI's Chromatic job to
>   confirm it skipped the rebuild.

> **v5 → v6 changes (issue #358):**
> - Step 7: `/st-release` now has one gate, its RELEASE REVIEW, not five.
> - Step 8: the GitHub Release publishes without asking once CI concludes `success`. Its body is
>   the CHANGELOG section approved at the release review, extracted verbatim (Bex, 2026-12-13).
>   Chromatic (step 2, now 2d) and push (step 3) are unchanged and stay Tier 1.

> **v4 → v5 changes (issue #191):**
> - New PHASE 3 step 9 and a Phase 4 line run `pnpm check:release`. A run whose check exits 1 is
>   reported "Ship incomplete: N steps outstanding", never "Ship complete".

> **v3 → v4 changes (issue #192, found on the v0.38.0 and v0.39.0 runs):**
> - Step 8 picks the newest release tag on origin, not the newest local tag, so it no longer finds
>   the unpushed tag step 7 just created and pushes it.
> - Phase 2 and the hard rules stop only when nothing is `Done`, no commits are unpushed, and no
>   release tag on origin lacks a GitHub Release. The run that lands an earlier release commit has
>   nothing `Done` by design.
> - Step 8's milestone window is bounded at the release tag's own date.
> - Step 6b is advisory: it lists the deletable refs and does not delete them, because the
>   permission classifier refuses remote branch deletion.

> **v2 → v3 changes (issue #107):**
> - Step 3's push now uses `--follow-tags`, so an annotated release tag `/st-release` created rides
>   along with the commit it points at, with no separate push step.
> - New PHASE 3 step 8: once a release commit just landed on origin and CI succeeded, create the
>   GitHub milestone, assign issues shipped since the previous tag, and gate on publishing the
>   GitHub Release. This is where milestone/release work happens — not in `/st-release` itself, which
>   ends at a local, unpushed commit and tag.
> - PHASE 4 closing status gained a Release publish line.

**Run with:** Claude Code (project context required)
**When to use:** At the end of a working day when two or more issues are `Done` on `next`, or
right after a visitor-facing fix that should not wait. Only docs or rule changes on `next`: wait
for the next code ship. Full table: `docs/workflows/ship-and-close-out.md` §4.

---

## What this prompt does

Takes everything currently `Done` on `next` — one issue or two weeks of them — and takes it live
in one `next` → `main` pull request: one Netlify deploy, CI verified to a conclusion, every shipped issue transitioned from `Done` to
`Shipped` on the board. With `--release`, also cuts a version by invoking `/st-release` afterward.

It reads first, then executes with confirmation at each step. Nothing here is on a clock;
everything here operates on the full accumulated backlog of `Done` work, never just "today's".

---

## The Prompt

---

### PHASE 1 — ASSESS STATE

Run the following and collect all output before doing anything else:

```bash
git fetch origin --prune
git status
git log --oneline -10
# What this ship takes live: on next, not on main
git rev-list --count origin/main..origin/next
git log --oneline origin/main..origin/next
git stash list
# Feature branches not yet merged into next (stranded work). Always origin/next, never local main:
for b in $(git for-each-ref --format='%(refname:short)' refs/heads/ | grep -vE '^(main|next)$'); do
  ahead=$(git rev-list --count origin/next..$b 2>/dev/null || echo 0)
  if [ "$ahead" != "0" ]; then echo "$b: $ahead commits ahead of origin/next"; git log --oneline origin/next..$b | head -5; fi
done
```

**Then enumerate everything currently `Done` on the board — not just today's commits:**

```bash
gh project item-list 1 --owner bex-sugartown --limit 1000 --format json \
  | jq -r '.items[] | select(.status=="Done") | "\(.content.number) \(.id) \(.title)"'
```

Cross-check this list against the `origin/main..origin/next` commits above. They should roughly agree —
every `Done` issue implies work merged into `next`, and CLAUDE.md's close-out sequence forbids carrying
uncommitted changes across epic boundaries. Flag, don't silently resolve, either mismatch:

- A `Done` issue with no commits in `origin/main..origin/next` (its work may be on a feature
  branch with no PR, or already live from an earlier ship — check before assuming either)
- Commits on `next` with no `Done` issue behind them (a session may have broken close-out
  discipline — commits without a completed epic record)
- A `Done` issue whose `Done` comment or shipped doc says `Visual QA: pending ship` or
  `Chromatic: pending ship`: list it for step 2e or 2d

Do not take any action yet. Collect everything first.

---

### PHASE 2 — SHIP BRIEFING

Write a short briefing using this structure:

---

#### Ship Briefing — [date]

---

#### Shipping

- List every issue enumerated as `Done` in Phase 1: number, title, one-line CHANGELOG summary
- **For each, confirm its summary actually appears in `CHANGELOG.md`'s `[Unreleased]` section.**
  A `Done` issue with no `[Unreleased]` line is incompletely closed (CLAUDE.md close-out step 7) —
  flag it, don't ship silently around it. Fixing it is a small edit, not a reason to stop.
- If nothing is `Done`, **and** no commits are unpushed, **and** the newest release tag on origin
  already has a GitHub Release (step 8 detection), say so plainly and stop here — nothing to ship.
  If only a release tag is unpublished, continue: step 8 is the whole run.

---

#### Uncommitted Work

- List any modified or untracked files that should be committed
- If there are uncommitted changes, recommend a commit message based on the changes
- If the tree is clean, say so

---

#### Commits on next, not on main

- How many commits are in `origin/main..origin/next`?
- List them (oneline format)
- Note: merging the PR triggers a Netlify production deploy (~15 credits — SUG-100 S9b)
- Review coverage: paste the summary line of `pnpm check:reviewed origin/main..origin/next`, and list the
  commits it says are not reviewed. Step 2c reviews the whole batch either way (#313).

---

#### Stashed Work

- List any stashes that exist
- Flag any that look like they might be forgotten WIP

---

#### Branches Ahead of next (stranded work)

- List any feature branch with commits not on `origin/next`
- For each: issue number, commit count, last commit date, last commit subject
- For each, ask via `AskUserQuestion`:
  ```
  Question: "Branch [name] (#N, M commits, last: [date] [subject]) — what should happen to it?"
  Options:
    - "Open a PR into next now" (it rides this ship once its checks pass and it merges)
    - "Hold" (human states why; AI notes the reason)
    - "Abandon"
  ```
- A branch pushed to `origin/<branch>` but never merged into `next` is NOT shipped. Do not close
  with stranded branches unaccounted for.

---

### PHASE 3 — EXECUTE (with confirmation)

After delivering the briefing, propose actions in this order:

0. **Cut the ship branch** from `origin/next`. Steps 2b to 2d and a `/st-release` commit land here:
   ```bash
   BR="ship/$(date +%F)"
   git switch -c "$BR" origin/next
   ```

1. **Commit** any uncommitted changes (if any) on their own feature branch, with a PR into
   `next`, never on the ship branch
   - Draft a commit message and show it
   - Ask via `AskUserQuestion`:
     ```
     Question: "Review the commit message above — commit it?"
     Options:
       - "Commit it — use this message"
       - "Needs edits"
     ```

2b. **Content check** (always, before the push; #284)
   - Run `pnpm validate:content` and read the output.
   - Exit 0: triage the warnings, then proceed to push. Group them by check (the headings in the
     output, A to M). For each check, in order:
     - **5 or fewer warnings, all content:** fix them in this session. Each Sanity edit goes through
       the Content Write Gate; a publish still needs Bex's standalone instruction.
     - **More than 5, or any warning that is a validator bug:** list open validate:content issues
       (`gh issue list --search "validate:content in:title" --state open`) and pick the one whose
       Scope covers that check (#333 holds the content clean-up as of 2026-12-09). Add the new
       instances to it as a comment, or file one with the output lines (check, document,
       field) and set it Relates to #332.
     - Report one line per check with warnings: `fixed N`, `#N`, or `declined: <reason>`.
     Triage never blocks the push: a check left unfixed still gets its issue line. (#332)
   - Exit 1: do not push. List each `❌` line: the page, and which image (its alt text, or its path in
     the document). A missing alt on a published image is an error sitewide (check M); every other
     image rule warns here and blocks only at publish (`docs/write-pipeline-prompt.md` §9 step 4).
     Ask via `AskUserQuestion`:
     ```
     Question: "validate:content found N errors on live content. Fixed in Studio?"
     Options:
       - "Fixed in Studio — re-run the check"
       - "Stop — I'll fix them later"
     ```
     Re-run after "Fixed". On "Stop", end the ship with nothing pushed and say so in Phase 4.
   - Content is live in Sanity whether or not the code is pushed. The check runs here because the
     ship is the one routine step that happens every few days (Bex, 2026-11-29).

2c. **Code review of the ship batch** (always, before the push; #313)
   - Run `/code-review high origin/main..HEAD`. It catches problems between issues that each
     issue's own review (close-out step 1c) could not see.
   - Fix each finding or decline it with a reason. Commit the fixes with the trailer
     `Reviewed: code-review high <origin/main sha>..HEAD; found N, fixed N, declined N`. With
     nothing to fix, make an empty commit carrying the trailer. The second `-m` is the body:
     `git commit --allow-empty -m "chore(ship): review origin/main..HEAD" -m "Reviewed: code-review high <origin/main sha>..HEAD; found N, fixed 0, declined N"`
   - Report the counts and any declined findings in Phase 4.
   - Then run `pnpm check:reviewed origin/main..HEAD`. It must exit 0 before the push.

2d. **Chromatic VRT pre-flight** (if any unpushed commit changes what a story renders)
   - **Runs last before the push**, after 2b and 2c, because both can add commits. Chromatic
     skips a build of a commit it has already built, so a build on the exact commit that is pushed
     makes CI's Chromatic job skip instead of building the batch again (#366).
   - Detect: `CHROMATIC_DRY_RUN=1 pnpm --filter storybook chromatic`. It runs the same skip gate as CI (`apps/storybook/scripts/chromatic.sh`) against `origin/main` and calls nothing. "All changed files are non-visual" means skip this step and record `skipped — no visual surfaces`; "would run VRT" means run Chromatic. A changed script file counts only if a story imports it, so a page-only change skips (#353).
   - Run: `pnpm --filter storybook chromatic --exit-zero-on-changes`. Record the commit it built:
     `git rev-parse --short HEAD`.
   - If Chromatic reports **no changes**: proceed to push.
   - If Chromatic reports **visual changes**: print the Chromatic review URL, then ask via `AskUserQuestion`:
     ```
     Question: "Chromatic detected visual diffs — approved?"
     Options:
       - "Approved — continue to push"
       - "Skip Chromatic — push anyway"
       - "Stop — let me review the diffs first"
     ```
     Do NOT push until "Approved — continue to push" or "Skip Chromatic — push anyway" is selected.
   - If Chromatic fails or is misconfigured: note it, then ask via `AskUserQuestion` (options: "Push anyway" / "Stop — let me investigate").
   - This catches drift accumulated across everything `Done` since the last ship, regardless of
     how many epics that covers (CLAUDE.md §Epic close-out sequence step 4, SUG-100 S3). This is
     the one Chromatic check — there is no separate mid-epic path anymore; `/mini-release` retired.

2e. **Banked Visual QA (Tier 1 — stop and ask)** — for every `Done` issue Phase 1 listed as
   `Visual QA: pending ship` (CLAUDE.md close-out step 3)
   - Show each issue with what its comment says to look at, and where: the Chromatic build from
     step 2d, or the ship PR's deploy preview (step 3 opens the PR and waits for this answer before merging).
   - An issue with a vspec gets its comparison table from the design-reviewer subagent first.
   - Ask via `AskUserQuestion`, `multiSelect: true`, one option per issue: selected means
     "Visual QA approved" for that issue. An issue left unselected does not deploy (#461):
     ```bash
     # every PR into next for that issue, and each one's merge commit
     gh pr list --base next --state merged --search "#<N> in:body" --json number,body,mergeCommit
     git revert -m 1 --no-edit <mergeCommit-sha>   # on $BR, once per PR, before step 3 merges
     ```
     Keep only PRs whose body says `Refs #<N>` or `Part of #<N>` (the search also returns PRs
     that only mention the number), and revert every one of them: an issue split across PRs has
     a merge for each.
     A PR that lists several issues (ship guide §2b) is not reverted whole: revert only the
     commits whose subject names `#<N>`, newest first, with `git revert --no-edit <sha>`.
     It stays `Done` and is removed from this ship's `Shipped` list in step 6. Step 3b carries
     the revert onto `next`, so its fix PR into `next` starts with `git revert <revert-sha>`.
     If the ship PR is already open, push the revert to `$BR` and wait for its checks again.

3. **Ship through a pull request** (one PR for all accumulated commits)
   - If step 2d ran Chromatic, confirm `git rev-parse --short HEAD` still matches the commit it
     recorded. If anything was committed since, rerun step 2d first: CI would otherwise build the
     batch again.
   - Show: "This will open a PR from `$BR` (everything on `next`, N commits) and merge it to origin/main, triggering 1 Netlify production deploy"
   - List the commits that will be pushed. If any is a `docs: release vX.Y.0` commit from a prior
     `/st-release` run, say so explicitly — its annotated tag rides along with this push too.
   - Ask via `AskUserQuestion`:
     ```
     Question: "Open a PR for N commits and merge it to main once CI passes? The merge triggers 1 Netlify deploy."
     Options:
       - "Open the PR, merge when CI passes, trigger the deploy"
       - "Stop — let me review again"
     ```
   - **`main` accepts only a merged pull request whose `Lint · Typecheck · Validate · Build` check
     passed (#376; ruleset `.github/rulesets/main.json`).** A direct `git push origin main` is
     rejected. Ship through a branch:
     ```bash
     git push origin "$BR"
     gh pr create --base main --head "$BR" --title "ship: $(date +%F)" --body "Ship of everything Done on next. Commits: <N>. Refs #a, #b, ..."
     RUN=$(gh run list --workflow CI --commit "$(git rev-parse HEAD)" --event pull_request --limit 1 --json databaseId --jq '.[0].databaseId')
     gh run watch "$RUN" --exit-status   # the whole run: the required check appears only at its end (#496)
     ```
     If the required check fails, stop: nothing reaches `main`. Read the failure with
     `gh run view <id> --log-failed`, fix it on `$BR`, re-push to the same branch.
   - Do not merge until step 2e is answered. If 2e is waiting on the deploy preview, ask it now.
   - When the required check passes, merge with a merge commit (the only method the ruleset
     allows, which keeps each commit's SHA so `pnpm check:reviewed` trailers and release tags stay valid):
     ```bash
     gh pr merge "$BR" --merge
     git switch main && git pull --ff-only origin main
     git push origin --delete "$BR"
     ```

3b. **Bring `next` level with `main`** (after the merge)
   - `main` now holds the ship merge commit and any stats commits that `next` lacks:
     ```bash
     git fetch origin
     git push origin origin/main:refs/heads/next   # fast-forward only; no --force
     ```
   - If the push is rejected because a PR merged into `next` during the ship, open a PR from
     `main` into `next` instead, and report it in Phase 4. Never force-push `next`.
   - If a `/st-release` tag is pending, push it after the merge: `git push origin <tag>`. It
     points at a commit that is now on `main`. (`--follow-tags` no longer applies: the push that
     carries the commits goes to the branch, not `main`.)
   - The stats bot follows the same path: `stats.yml` opens a PR with `STATS_PR_TOKEN`, CI runs on
     it, and auto-merge lands it. No actor bypasses the ruleset (GitHub does not allow an Actions
     bypass on a personal repo).

4. **Verify deploy** (after push)
   - Wait 30 seconds, then check if the site is responding:
   ```bash
   curl -sI https://sugartown.io | head -5
   ```
   - Report the result

5. **Verify the CI run the merge just triggered** (after merge)
   - The required check already passed on the PR in step 3. The merge starts a second run on
     `main`; confirm it too. Watch it to a conclusion — do not stop at "the deploy responded":
   ```bash
   gh run list --branch main --workflow CI --limit 1 --json databaseId,status,conclusion,headSha
   ```
   - If still `in_progress`, wait and re-check (a full run took 14 minutes on 2026-12-19; the PR run and the post-merge run each take that long). If waiting isn't practical, say so explicitly and record the run ID as unresolved — never report it as green.
   - If it concludes `failure`, get the actual failing step before closing:
   ```bash
   gh run view <databaseId> --log-failed
   ```
   - Report the run ID and its conclusion in Phase 4.
   - If step 2d ran Chromatic, read the Chromatic job of the ship PR's CI run (the push to
     `main` runs no Chromatic job, #461) and report which line it shows:
   ```bash
   gh run list --branch "$BR" --workflow CI --event pull_request --limit 1 --json databaseId
   gh run view <prDatabaseId> --log | grep 'Chromatic VRT' | grep -iE 'rebuild|already|Build [0-9]+ initialized'
   ```
     A skip means one build for this ship. `Build N initialized` means CI built again: report it
     in Phase 4 as a second build, and comment the log line on #366.
   - **This is CLAUDE.md close-out step 1b's CI half** (SUG-100 S1) — the local `pnpm test:smoke`
     half, or CI's run where 1b allows it, already ran when each epic reached `Done`; this is what
     confirms it on the real pipeline.

   *Why this step exists:* until 2026-07-28, this check confirmed the Netlify deploy responded and never looked at the CI run the same push had triggered. Netlify deploys from a build that does not run the test suite, so a green site and a red pipeline coexist comfortably — and did, for 212 consecutive runs between 2026-05-10 and 2026-07-28, across six releases. The deploy check answers "is the site up". This one answers "did anything verify it". They are not the same question, and only one of them was being asked.

5b. **Post-ship checks** (after step 5 concludes `success`)
   - For each issue enumerated as `Done`, read its post-ship checks: the `## Post-ship checks`
     section of its doc in `docs/shipped/`, or, for a tool or bare issue, the post-ship checks in
     its `Done` evidence comment. `none` means nothing to do.
   - Run every check a session can run (a `curl`, a page read, a query). Tick it in the doc with
     the date, or record the result in a comment on the issue.
   - A check that needs a person (for example GA Realtime) is **owed**: list it in Phase 4 under
     the issue, and it does not block `Shipped`.
   - A check that runs and **fails** keeps that issue at `Done` in step 6. Report the failure in
     Phase 4. The other issues still transition.

6. **Transition `Done` → `Shipped`** — only if step 5 concluded `success`
   - **If CI did not conclude `success`** (failed, or still unresolved): skip this step entirely.
     Every issue enumerated in Phase 1 **stays `Done`**. No un-`Done`, no ceremony — a red CI run
     is not a reason to touch the board (SUG-100 acceptance criterion, kill criterion §Kill
     criterion). Report this plainly in Phase 4 and stop here.
   - **If CI concluded `success`:** for every issue enumerated as `Done` in Phase 1 — not just the
     one that prompted this run — except any issue step 5b kept at `Done`, in this exact order:
     ```bash
     gh issue close {n}   # no-op if already closed
     gh project item-edit --id {item_id} \
       --project-id PVT_kwHODqg2Fc4BP7M2 \
       --field-id PVTSSF_lAHODqg2Fc4BP7M2zg-MUFI \
       --single-select-option-id 18ed7799   # Shipped
     ```
   - **Close before setting `Shipped`, never the other order.** The `Item closed` project
     automation sets `Status: Done` on close, so setting `Shipped` first is silently overwritten
     (SUG-100 G2). Proven live on #98, 2026-08-18: set, persisted 20s with no automation
     re-stamping it, reverted.
   - Report which issues transitioned in Phase 4.

6b. **List merged cloud refs (advisory, does not delete)** — only if step 5 concluded `success` (#144)
   - Cloud runs and desktop worktree sessions both leave `claude/*` branches and, through the
     post-commit mirror, `wip/<date>-claude-*` copies. List each one whose tip is already in
     `origin/main`, where its work is safe to delete; list any that is not, since it may be
     unmerged work. The permission classifier refuses remote branch deletion, so this step reads
     and reports only (#192).
     ```bash
     git fetch -q origin --prune
     git ls-remote --heads origin 'claude/*' 'wip/*-claude-*' | while read -r sha ref; do
       b=${ref#refs/heads/}
       if git merge-base --is-ancestor "$sha" origin/main; then
         echo "deletable $b"
       else
         echo "kept $b: not in main"
       fi
     done
     ```
   - Never list `wip/<date>-main` (the Mac's mirror of `main`) or any other branch as deletable.
   - Report the deletable and kept refs in Phase 4. To delete them, Bex opens
     `https://github.com/bex-sugartown/sugartown/branches` and clicks the bin icon beside each
     deletable branch.

7. **`--release`, if passed** — invoke `/st-release`, do not reimplement it
   - Only if **both** are true: this run was invoked with the `--release` flag (see
     `.claude/commands/ship.md`), **and** step 5's CI run concluded `success`. A red CI run skips
     this step exactly as it skips step 6 — do not cut a release on code CI hasn't verified. Report
     "`--release` passed but CI blocked it" in Phase 4 rather than proceeding anyway.
   - Read and follow `docs/workflows/release-assistant-prompt.md` in full — its one gate, the
     RELEASE REVIEW, applies unchanged (#358). This promotes the **entire** `[Unreleased]` buffer into one versioned entry,
     covering every epic accumulated since the last release, not just what this ship pushed
     (SUG-100 S9, acceptance criterion: proven by cutting a release after 2+ epics accumulate).
   - Without `--release`: skip this step. Code is live; no version is cut. `[Unreleased]` keeps
     accumulating for the next release, whenever that runs.
   - **Do not push `/st-release`'s commit or tag.** Both end local by design
     (`docs/workflows/release-assistant-prompt.md`, STEP 3C / STEP 3D) and ship with the next
     `/st-ship`. Report them as unpushed in Phase 4; that is a complete `--release` run.

8. **Publish pending release** (milestone + GitHub Release) — only if step 5 concluded `success`
   - This step is independent of whether `--release` was passed *this* run — it reacts to a
     release commit reaching origin, which may have been created by an earlier `/st-release` run and
     only now gets pushed as part of today's accumulated commits.
   - Find a release tag with no GitHub Release: the newest `v*.0` tag **on origin**
     (`git ls-remote --tags --refs origin 'v*.0' | sed 's#.*refs/tags/##' | sort -V | tail -1`),
     then `gh release view vX.Y.0`. It succeeds: nothing to publish, skip the rest of this step.
     It fails: `vX.Y.0` is pending. Choosing from origin, not from local tags, means the
     unpushed tag step 7 just created is never picked (#192). Detection by tag, not by this
     push's commit list, so a release blocked by an earlier red CI run is still found. (v0.36.0
     was published by hand on 2026-09-24 because the old check missed it, #144.)
   - Fetch the tag so it exists locally (`git fetch -q origin --tags`), then confirm its commit is
     an ancestor of `origin/main`
     (`git merge-base --is-ancestor "$(git rev-list -n1 vX.Y.0)" origin/main`). If it is not,
     stop and report: the tag is on origin without its commit.
   - **Create the milestone and assign issues shipped since the previous release.** The window runs
     from the previous tag's date to this tag's own date, not "every unmilestoned issue" and not
     open-ended (an open end swept #166 and #186 into v0.38.0, #192) — sweeping all history would
     backfill milestones onto issues shipped before this mechanism existed, which issue #107 puts
     out of scope:
     ```bash
     gh api repos/bex-sugartown/sugartown/milestones -f title=vX.Y.0 -f state=open

     prev_tag=$(git describe --tags --abbrev=0 vX.Y.0^)
     prev_date=$(git log -1 --format=%ad --date=short "$prev_tag")
     tag_date=$(git log -1 --format=%ad --date=short vX.Y.0)

     # closed from the previous release to this release's own date, with no milestone yet
     gh issue list --state closed --search "closed:$prev_date..$tag_date" --json number,milestone \
       | jq -r '.[] | select(.milestone == null) | .number' > /tmp/release-candidates

     # confirm each is actually Shipped on the board, not Canceled or closed for another reason
     gh project item-list 1 --owner bex-sugartown --limit 1000 --format json \
       | jq -r '.items[] | select(.status=="Shipped") | .content.number' > /tmp/release-shipped
     comm -12 <(sort /tmp/release-candidates) <(sort /tmp/release-shipped) > /tmp/release-final
     ```
     Assign each number in `/tmp/release-final`:
     ```bash
     gh issue edit {n} --milestone vX.Y.0
     ```
     Then close the milestone:
     ```bash
     ms_number=$(gh api repos/bex-sugartown/sugartown/milestones --jq '.[] | select(.title=="vX.Y.0") | .number')
     gh api repos/bex-sugartown/sugartown/milestones/$ms_number -X PATCH -f state=closed
     ```
   - **Publish the GitHub Release (no gate, #358).** This step only runs after step 5's CI run
     concluded `success` (above). Extract that version's own section from `CHANGELOG.md` — the
     Release is a rendering of the ledger, never a rewrite of it:
     ```bash
     awk '/^## \[X\.Y\.0\]/{flag=1; print; next} /^## \[/{flag=0} flag' CHANGELOG.md
     ```
     Save it to a temp file and run `gh release create vX.Y.0 --title vX.Y.0 --notes-file <that file>`.
     The tag already exists on the remote (checked above), so this attaches the release to it
     rather than creating a new one. No question: the text is the CHANGELOG entry approved at
     `/st-release`'s RELEASE REVIEW, verbatim (Bex, 2026-12-13).
     **Stop instead of publishing** if the extract is empty, or if it differs from the same
     section in the release commit itself: something edited the ledger after the review.
     Compare the two sections only, never the whole file (later releases add sections above):
     ```bash
     git show vX.Y.0:CHANGELOG.md | awk '/^## \[X\.Y\.0\]/{flag=1; print; next} /^## \[/{flag=0} flag' > /tmp/tagged-section
     diff /tmp/tagged-section <that file> && echo same
     ```
     On a difference, report it in Phase 4 and ask what to do.
   - Report milestone state, assigned issue numbers, and release publish state in Phase 4.

9. **Release completeness check** — always, after steps 1 to 8 (#191)
   - Run `pnpm check:release`. It checks the newest local release tag: CHANGELOG entry, release
     notes file, tag on origin, GitHub Release, closed milestone, published Sanity `releaseNote`.
   - Exit 0: print the line `Release completeness: complete`.
   - Exit 1: print every unmet step, and the Phase 4 heading becomes "Ship incomplete: N steps
     outstanding". Clear a step by completing it or running `/st-ship` again. After a `--release`
     run the tag, GitHub Release, milestone and Sanity steps are unmet by design until the next
     `/st-ship`: list them as outstanding, do not treat them as a failure.
   - Exit 2: the check could not run (GitHub, git or Sanity unreachable). Say so. Never report
     exit 2 as complete.

Execute **one action at a time**. Wait for confirmation before each step.

**Hard rules:**
- Never `git push --force`
- Never push to `main` directly or merge a PR whose required check is red or pending (#376)
- **Break-glass (a legitimate ship is blocked, for example `ci.yml` itself is broken):** first fix
  the check in the same PR. If that is not possible, Bex edits the ruleset by hand: GitHub, the
  repo, Settings, Rules, Rulesets, `main: pull request and green CI…`, set Enforcement to
  Disabled, ship, then set it back to Active and confirm with
  `gh api repos/bex-sugartown/sugartown/rules/branches/main --jq '[.[].type]'`.
  A session never changes the ruleset itself.
- **Block log (#376 kill criterion: retire the rule if it blocks a legitimate ship twice in 90
  days):** each time the ruleset blocks a ship that was right to go, comment on #376 with the
  date, what was blocked and why it was legitimate.
- Never skip the confirmation step before pushing
- If there are no commits to push, nothing is `Done`, and no release tag on origin lacks a GitHub Release, say so and exit — nothing to do
- If the tree is already clean, up to date, nothing is `Done`, and no release tag on origin lacks a GitHub Release, report "Nothing to do" and exit

---

### PHASE 4 — CLOSING STATUS

Print `Ship complete.` only when step 9 exited 0. On exit 1 print `Ship incomplete: N steps
outstanding.` in its place; on exit 2 print `Ship finished, release completeness not checked.`

```
Ship complete.

Branch: [current branch]
Commits pushed: [count or "none"]
Visual QA (step 2e): [approved: list / held at Done: list / none pending]
next synced (step 3b): [fast-forwarded / PR #N opened / not run]
Chromatic (step 2d): [no changes / N changes (approved | overridden) / skipped — no visual surfaces / not run]; CI: [skipped the rebuild / built again, build N / skipped — no visual surfaces]
Code review (step 2c): [found N, fixed N, declined N: each declined finding with its reason]
Content check (step 2b): [N errors, N warnings; per check: fixed N / #N / declined: reason]
Netlify deploy: [triggered / not needed]
CI run: [run ID] — [success / failure (failing step) / still running at close]
Issues shipped (Done → Shipped): [list, or "none — CI did not conclude success" / "none — nothing was Done"]
Post-ship checks: [passed: list / owed to Bex: list per issue / failed, kept at Done: list / none]
Release: [--release not passed / version vX.Y.0 cut — commit + tag local, ship with next /st-ship / --release passed but CI blocked it]
Release completeness (step 9): [complete / N steps outstanding: list / not checked, exit 2]
Cloud refs (step 6b): [deletable, not deleted: list / kept, not in main: list / none]
Release publish (step 8): [no unpublished release tag / milestone vX.Y.0 — N issues assigned, GitHub Release published / milestone done, release not published: reason]
Uncommitted changes: [none / list]
Stashes: [none / list]
```

---

## Why this exists

Netlify charges 15 credits per production deploy against a 1,000/month allowance — deploys are
96% of all credit consumption (SUG-100 S9b, measured 2026-08-18). Pushing after every commit
wastes them. This command batches all accumulated work into one push.

**Consolidated under SUG-100 Phase 3b** from two commands that had drifted apart: `/eod` (this
file's origin — push, deploy, CI verification) and `/mini-release` (version bump, backlog
cleanup, tracker update — retired, its logic absorbed here and gated behind `--release`). Twelve
close-out steps had two commands between them before this; SUG-100 §A10 has the full accounting.

**The workflow:**
- `/st-morning` — open the day, check status, DO NOT push
- Work session — commit freely; a `post-commit` hook mirrors every commit to `origin` for free,
  so disk safety no longer depends on remembering to push (SUG-100 S13)
- `/st-ship` — whenever you want to ship, not on a schedule — push, verify, transition `Done` →
  `Shipped`
- `/st-ship --release` — the same, then cut a version covering everything since the last one;
  the version commit and its tag stay local and ride the next `/st-ship`, so a ship is always one
  deploy
- The `/st-ship` after that one is the run whose push actually lands the release commit and tag on
  origin — that is the run whose step 8 creates the milestone and offers to publish the GitHub
  Release (issue #107)
