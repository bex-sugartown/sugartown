# PROMPT — Sugartown Morning Housekeeping
**Version:** v5 (2026-12-28)
**Run with:** Claude Code (project context required)
**When to use:** First thing in the morning, before starting new work

---

## What this prompt does

Runs a complete git health check on the Sugartown monorepo, then delivers a plain-English briefing: what state everything is in, what's unfinished, what needs action before starting new work, and what the recommended first moves are.

It reads, does the safe tidying in Phase 3 without asking, then asks at most once, for real decisions (#553).

---

## The Prompt (copy and paste into Claude Code)

---

Good morning. Please run the Sugartown morning housekeeping check. Here is what I need you to do:

### PHASE 1 — READ EVERYTHING (no changes yet)

Run the following and collect all output before doing anything else:

First, check the runtime environment:
```bash
pwd
```
- If `pwd` returns a path under `/Users/` (macOS home) → running locally ✅
- If `pwd` returns `/home/user/...` or any other path → **STOP and warn the user**: "This session is running in a cloud VM, not on your local machine. Files written here won't appear on your local filesystem. You may want to use the Claude CLI (`claude`) from your terminal instead."

Check the latest release is complete (advisory, #191):
```bash
pnpm check:release
```
- Exit 0: nothing to report. Exit 1: list the outstanding steps first in the briefing, before
  anything else. Exit 2: say the check could not run. This never blocks the briefing.

Then collect git state:
```bash
git status
git branch -a
git log --oneline -10
git stash list
git diff --stat HEAD
```

Then for every local branch that is NOT `main` or `next`, run (against `origin/next`, where
finished work collects; local `main` never holds unshipped work, #461):
```bash
git log origin/next..<branch> --oneline
git log <branch>..origin/next --oneline
```

Then check for **local-only branches** (committed but never pushed):
```bash
git branch -vv --no-merged origin/next | grep -v '\[origin/'
```
Any branches listed here have commits that exist ONLY on this machine — flag them in the briefing as **critical unfinished business** and recommend pushing immediately.

Then check whether the last **wip mirror** succeeded. The `post-commit` hook mirrors every
commit to `wip/<date>-<branch>` on `origin` (one ref per branch per day, ST-115) and records the outcome, but its only other reader is the
next commit — so a mirror that fails at the end of a session surfaces nowhere until you commit
again (observed 2026-09-01: a failure went unnoticed for 18 hours):
```bash
cat .git/st-mirror.log 2>/dev/null || echo "no mirror log yet"
```
- Line starts `OK` → the last commit reached `origin` ✅
- Line starts `FAIL` → **commits since that timestamp may exist only on this machine.** Flag as
  critical unfinished business, same severity as a local-only branch, and recover by rerunning
  the hook in the foreground. It holds the only copy of the mirror logic, including the forced
  fetch that keeps `--force-with-lease` current when another machine moved the ref (#215):
  ```bash
  ST_MIRROR_SYNC=1 sh .husky/post-commit; tail -1 .git/st-mirror.log
  ```
  The last line must start `OK`. If it reads `FAIL` again, check connectivity and report it.
- No file → the hook has never completed a run here. Note it; do not report it as a failure.

Then check remote-only branches:
```bash
git fetch --dry-run
```

Then check whether this machine is **behind origin** (the cross-machine signal — work pushed from your other machine that you don't have yet):
```bash
git fetch origin --prune
git rev-list --count main..origin/main 2>/dev/null || echo 0   # commits on origin/main not on local main
git branch -r --list 'origin/handoff/*'                          # mid-day handoff branches waiting to be picked up
```
- If the behind-count is greater than 0, or any `origin/handoff/*` branch exists, this machine is almost certainly one you've **switched to** — the other machine pushed work you haven't pulled. Flag it prominently and recommend running `/st-switch` **before** starting any new work. Do not pull here; `/st-switch` handles the pull safely (it checks for divergence and uncommitted changes first).

Then check the health of active local services:

**Web app (Vite)** — is the dev server running?
```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/
```
- `200` → running ✅
- anything else → not running. **Start it automatically** using `preview_start` with the `web` launch config. Report that it was down and has been restarted.

**Sanity Studio** — is the dev server running?
```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:3333/
```
- `200` → running ✅
- anything else → not running. **Start it automatically** using `preview_start` with the `studio` launch config. Report that it was down and has been restarted.

**Storybook** — is the dev server running?
```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:6006/
```
- `200` → running ✅
- anything else → not running. **Start it automatically** using `preview_start` with the `storybook` launch config. Report that it was down and has been restarted.

**Contentful POC (Next.js)** — is the dev server running?
```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/
```
- `200` → running ✅
- anything else → not running. **Start it automatically** using `preview_start` with the `contentful-poc` launch config. Report that it was down and has been restarted.

All four dev servers are defined in `.claude/launch.json`. Use `preview_start` (not Bash) to start them — this ensures they are tracked and reusable across the session.

**Running processes** — how old is each dev server, and is it serving this checkout?
```bash
for p in 5173 5174 3333 6006 3000 4173; do
  for pid in $(lsof -nP -tiTCP:$p -sTCP:LISTEN 2>/dev/null | sort -u); do
    echo "$p pid=$pid age=$(ps -o etime= -p $pid | tr -d ' ') cwd=$(lsof -a -p $pid -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')"
  done
done
# any Vite, Sanity, Storybook or Next process not on a port above
ps -axo pid=,etime=,command= | grep -E 'vite\.js|sanity/bin|storybook|next-server|next dev' | grep -v grep | cut -c1-140
```
- One line per process, not per port: a second process can hold the same port on IPv6 while the first holds it on IPv4 (found 2026-11-13, a 7-day-old Vite behind :5173).
- `age` is `[[dd-]hh:]mm:ss`. A leading `dd-` means the server is more than a day old.
- Flag any server whose age has a `dd-` part, or whose `cwd` is not under this checkout's path (`pwd`).
- A port that answered 200 above but is not listed here is served by something this check cannot see. Say so.
- Any process in the second list that is not one of the four servers above is an orphan (found 2026-11-13: Vite on :5174, 7 days old). List it and offer to stop it.
- Report only. Do not kill anything. The restart offer is in Phase 3.

**Schema drift** — does the deployed Sanity schema match `main`? (#138)
```bash
git branch --show-current   # run the check below only when this prints main
pnpm validate:schema-parity
```
- Exit 0: no drift, say nothing. Exit 1: report it under Unfinished Business. A schema deployed from an unmerged branch is the usual cause; the next push to `main` fails CI until that branch merges or `npx sanity schema deploy` is re-run from `main`.
- On any other branch the result compares that branch, not `main`. Skip the check there and say so.

**Open pull requests and the orphan list** (#552, #553)
```bash
gh pr list --state open --json number,title,author,baseRefName,headRefName,mergeStateStatus,statusCheckRollup
pnpm -s validate:links
```
- A `⚠️` line from `validate:links` names an entry to delete from
  `apps/web/scripts/graph-orphans-allowlist.json`. Report it under Unfinished Business. This is the
  only place that warning is read.

**Lighthouse drafts** (#326)
```bash
pnpm -s perf:audits
```
- Lists audits that newly fail, or have failed 3 or more daily runs with no issue open or closed in the last 14 days. It reads
  `origin/main`, fetched above. "No Lighthouse audit record yet" means the daily run has not
  written one to `main`: say so and move on.
- Report the count under Unfinished Business, and offer the drafts in Phase 3. `(PAST DUE)` on the
  last line means the 90-day check is due: count issues whose body starts `Lighthouse audit:`, and if
  there are none, recommend retiring the tool.

**Sanity Studio** — are there available package updates?
Check the installed `sanity` version in `apps/studio/package.json` and note it in the briefing. A full upgrade check can be done manually if needed.

**Oldest `Done` item, not yet `Shipped`** (SUG-100 S4/G16 — the signal that replaced "does `Done`
empty every morning", which stopped being true at a 1–14 day ship interval):
```bash
gh api graphql --paginate --slurp -f query='
query($endCursor: String) {
  user(login: "bex-sugartown") {
    projectV2(number: 1) {
      items(first: 100, after: $endCursor) {
        pageInfo { hasNextPage endCursor }
        nodes {
          fieldValueByName(name: "Status") {
            ... on ProjectV2ItemFieldSingleSelectValue { name updatedAt }
          }
          content { ... on Issue { number title } }
        }
      }
    }
  }
}' | python3 -c "
import json, sys
from datetime import datetime, timezone
pages = json.load(sys.stdin)
nodes = [n for p in pages for n in p['data']['user']['projectV2']['items']['nodes']]
done = [n for n in nodes if (n.get('fieldValueByName') or {}).get('name') == 'Done']
if not done:
    print('none — nothing waiting to ship')
else:
    done.sort(key=lambda n: n['fieldValueByName']['updatedAt'])
    oldest = done[0]
    age = datetime.now(timezone.utc) - datetime.fromisoformat(oldest['fieldValueByName']['updatedAt'].replace('Z', '+00:00'))
    print(f\"#{oldest['content']['number']} — {oldest['content']['title'][:50]} — {age.days}d {age.seconds//3600}h old ({len(done)} total in Done)\")
"
```
- `updatedAt` on the Status field value is the last time that field changed — for an item sitting
  in `Done`, that is the moment it entered `Done`, unless something else touched Status since
  (rare; Done → Shipped is the only expected exit). One number, unambiguous: it should rise across
  a gap and reset to near-zero right after `/st-ship` runs. If it is rising for more than ~14 days,
  the observed ship interval, something is stuck rather than just waiting its turn.

**Vite caches** — are any stale?
```bash
# Check Storybook Vite dep cache age (stale caches cause "Failed to fetch dynamically imported module" errors)
if [ -d "node_modules/.cache/sb-vite" ]; then
  echo "storybook-cache: exists, last modified $(stat -f '%Sm' -t '%Y-%m-%d %H:%M' node_modules/.cache/sb-vite)"
else
  echo "storybook-cache: none"
fi

# Check web app Vite dep cache age
if [ -d "apps/web/node_modules/.vite" ]; then
  echo "web-cache: exists, last modified $(stat -f '%Sm' -t '%Y-%m-%d %H:%M' apps/web/node_modules/.vite)"
else
  echo "web-cache: none"
fi
```
- If a cache exists and is more than 24 hours old, flag it in the briefing and recommend clearing it.
- Stale Vite caches cause "Failed to fetch dynamically imported module" errors across multiple pages.
- Clear commands: `rm -rf node_modules/.cache/sb-vite` (Storybook), `rm -rf apps/web/node_modules/.vite` (web).

**Code sweep: is one due?** (#315) One package is swept every two weeks with `/simplify` then
`/security-review`, and the fix commit carries a `Sweep: <package>; ...` trailer. The rotation
and history come from git, not from a list kept by hand.
```bash
python3 - <<'EOF'
import subprocess
from datetime import date
ROTATION = ['apps/web/src/lib', 'apps/web/src/components', 'apps/web/src/pages',
            'packages/design-system', 'apps/studio/schemas', 'scripts/', 'packages/mcp-server']
log = subprocess.run(['git', 'log', 'main', '--grep=^Sweep:', '--format=%ad%x09%B%x00', '--date=short'],
                     capture_output=True, text=True).stdout
last = {}
for entry in filter(None, (e.strip() for e in log.split('\0'))):
    day, body = entry.split('\t', 1)
    for line in body.splitlines():
        if line.startswith('Sweep: '):
            pkg = line[len('Sweep: '):].split(';')[0].strip()
            last[pkg] = max(last.get(pkg, day), day)
due = next((p for p in ROTATION if p not in last), None) or min(ROTATION, key=lambda p: last[p])
if not last:
    print(f'sweep: none on record; due: {due}')
else:
    newest = max(last.values())
    age = (date.today() - date.fromisoformat(newest)).days
    state = 'STALLED' if age > 28 else 'due' if age >= 14 else 'not due'
    print(f'sweep: last {newest} ({age}d ago); {state}; next package: {due}')
EOF
```
- `due` (14 days or more): add "Sweep due: `<package>`" to Unfinished Business.
- `STALLED` (more than 28 days): say the sweep has stalled, not just that it is due.
- `not due`: say nothing about it.

Do not take any action yet. Collect everything first.

---

### PHASE 2 — BUILD THE BRIEFING

Write a plain-English morning briefing using exactly this structure. Use plain language throughout — assume I am not reading git output directly.

---

#### 🗓 Morning Briefing — [today's date]

---

#### 🖥 Service Health

- **Web app** — running on :5173? If not, it was auto-started. Report the status.
- **Sanity Studio** — running on :3333? If not, it was auto-started. Report the status.
- **Storybook** — running on :6006? If not, it was auto-started. Report the status.
- **Contentful POC** — running on :3000? If not, it was auto-started. Report the status.
- **Running processes** — one line per dev server: port, age, folder. Flag any older than a day, or serving another folder, with the plain-English cost (it may be running old code).
- **Sanity packages** — note the installed version from package.json.
- **Vite caches** — any stale caches? If a cache is >24h old, flag it and recommend clearing before starting work.

---

#### 🔀 Machine Switch Check

- Is local `main` **behind** `origin/main`? If yes, say so plainly: "It looks like you switched machines — your other machine pushed [N] commits you don't have yet." Recommend running `/st-switch` **first**, before any other recommended action, and note that `/st-switch` will pull safely.
- Are there any `origin/handoff/*` branches waiting? If yes, name them — these are mid-day handoffs from the other machine; `/st-switch` will merge them onto `main`.
- If local `main` is current with origin and there are no handoff branches, say "No switch needed — this machine is current."

---

#### 📍 Where you are right now

- **Active branch:** what branch I'm on
- **Sync status:** is this branch up to date with its remote? Behind? Ahead?
- **Uncommitted changes:** list any modified or untracked files by name, one line each, with a plain description of what kind of file it is (e.g. "CHANGELOG.md — the project changelog, modified but not saved to git")

---

#### 🌿 Branch Map

For each branch (local and remote), one line:
- Branch name
- Whether it has been merged into `main` or not
- How many commits ahead of `main` it is (if any)
- One-sentence plain description of what the branch appears to be for, based on its name and commit messages
- Status tag: one of `✅ merged` / `⚠️ unmerged work` / `🔍 remote only` / `🗑 can probably be deleted` / `🚨 local only — never pushed`

---

#### ⚠️ Unfinished Business

List anything that needs attention before starting new work. Be specific. Use plain language.

Examples of things to flag:
- **Local-only branches with no upstream** — these exist only on this machine and will be lost if the machine has issues. Flag as critical and recommend immediate push.
- **A `FAIL` line in `.git/st-mirror.log`** — the wip mirror did not reach `origin`, so recent commits may exist only on this machine. Same severity as a local-only branch.
- Files modified but not committed
- Untracked files that look like they belong in the repo (docs, scripts, config)
- Branches with commits that haven't reached `main`
- A branch I'm on that is behind `main` (I might be working on stale code)
- Stashed changes I may have forgotten about
- Remote branches with no local counterpart that have unmerged work
- A code sweep that is due or stalled (Phase 1, Code sweep). Name the package. A sweep is advisory: it never blocks other work
- **Schema drift** (Phase 1, Schema drift): name the branch the schema was deployed from, if the epic doc or `git log` shows one

Do not flag things that are fine. Only flag things that need a decision or action.

If nothing needs attention, say so clearly.

---

#### ✅ Recommended Actions (in order)

List the specific actions recommended before starting new work today. Number them. For each:

1. **What to do** — one plain sentence
2. **Why** — one plain sentence
3. **The exact command or instruction** — ready to copy/paste or confirm

Use this priority order:
1. If behind origin or a handoff branch is waiting (see Machine Switch Check), run `/st-switch` first — it pulls the other machine's work safely before anything else
2. Commit or discard any uncommitted changes
3. Merge or close any branches that are ready
4. Get onto the right branch for today's work
5. Pull any remaining remote updates (only if `/st-switch` wasn't needed)

Leave out anything Phase 3 does without asking. A judgment call goes in Phase 3's one popup.

---

#### 📋 Board Status

Check project 1 for the Sugartown repo:
```bash
gh project item-list 1 --owner bex-sugartown --limit 1000 --format json
```
- **In Progress issues** — list any issues currently in progress (should match the branch you're on)
- **High-priority Todo/Backlog items** — list the top 3 highest-priority issues not yet started
- **Blocked issues** — flag any issue whose body states a "blocked on #N" dependency that is now resolvable
- **Stale issues** — flag any issues marked In Progress that have no recent git activity
- **Cloud hand-backs waiting** — `gh issue list --label handback-ready --state open`. For each,
  name the issue and say: run `/st-handback {n}`. An In Progress issue labelled `cloud` with no
  `handback-ready` label is a cloud run still going, not a stale issue (#144).
- **On Hold sweep** — for every `On Hold` issue, read the hold reason (issue body, last comment, or the epic doc's Status line) and check whether it still holds: a date that has passed, a blocking issue now closed, an event that has since happened. Also list every kill-criterion or check date that is past due (`grep -rn -i "check date" docs/backlog docs/shipped`). Name each issue that can move. (2026-10-31: ST-101 sat blocked ten weeks after its condition was met, and the ST-95 verdict was 11 days overdue.)

If the board is unreachable, skip this section and note it was skipped.

---

#### 🔮 What I think today's starting point should be

Based on the branch map, board status, and the MEMORY.md context you have about this project:
- What branch should I be on when I start new work?
- Is there anything obviously next in the project's progression that I should pick up?
- Are there any blockers that would prevent starting new work cleanly?
- Does the board suggest a different priority than what the git state shows?

Keep this section short — 3–5 sentences max. Do not invent work. Only suggest what is visible from the git state, board status, and project memory.

---

#### 💰 Deploy Budget Check

Check how many commits are ahead of origin:
```bash
git rev-list --count origin/main..main 2>/dev/null || echo 0
```

If commits are ahead, note them but **do not push**. Pushing triggers a Netlify deploy (costs credits). Pushes should be batched and done via `/st-ship`, whenever that next runs — not on a daily schedule.

If the tree has unpushed commits from a previous session, flag it as unfinished business — the previous session didn't run `/st-ship`.

---

### PHASE 3 — TIDY, THEN ASK ONCE

**First, do these without asking, and report each in one line (#553):**

| Action | Only when | How |
|---|---|---|
| Update local `main` and `next` | no `origin/handoff/*` branch is waiting and the tree has no changes beyond the generated stats files | checked-out branch: `git pull --ff-only`; the other: `git fetch origin next:next` (or `main:main`). Refused: leave it and report |
| Delete merged local branches | every commit is in `origin/next`, and it is not `main`, `next`, the current branch or open in a worktree | list with `git branch --merged origin/next`; print each name and commit ID; `git branch -d <name>`. Refused: leave it and report. Never `-D` |
| Refresh a stats PR | it is open, behind `main`, and its failure is already fixed on `main` | `gh pr update-branch <n>`; its auto-merge lands it |
| Merge a Dependabot PR into `next` | base is `next`, the `CI` run on its newest commit concluded `success` (a missing or unfinished run does not count), and no one has asked for changes | `gh pr merge <n> --merge --match-head-commit <sha>` |

If a condition does not hold, do not do it: report it, or ask in the popup below.

**Then ask once.** Put what is left in one `AskUserQuestion` call, up to 4 questions, recommended
option first with its cost. Say in each question what the action does, in plain English. With
nothing left to decide, open no popup.

**Stale dev servers and orphans** are one question: "Restart the N servers that are more than a day
old?" Name each with its port and age. On yes, stop each with `preview_stop` if `preview_list` knows
it, otherwise `kill <pid>`, then start it again with `preview_start`.

**Lighthouse drafts** are one question with `multiSelect: true`: "File issues for these Lighthouse
failures?" Offer the first 3 in the list (it is ordered with accessibility first and performance
last), each with its plain-English meaning and page count, plus "File none, stop offering these". Say how
many more are waiting. For each one chosen, with labels picked by `CLAUDE.md` §Issue status:
```bash
pnpm -s perf:audits --body <id> | gh issue create --title "$(pnpm -s perf:audits --title <id>)" --label <labels> --body-file -
gh project item-add 1 --owner bex-sugartown --url <issue url>
```
For each one offered and not chosen, run `pnpm perf:audits --accept <id> --reason "Not filed"` (with
her reason if she gave one), so the next morning offers the next three. Commit the file it names on
a branch into `next`. A dismissed popup files and accepts nothing.

**Hard rules for execution:**
- Never `git push --force` under any circumstances
- `git reset --hard`, deleting a remote branch or a local one with unmerged commits, and merges into `main` each require their own confirmation — show the specific detail (last commit for a deletion, the branch name for a merge, an explicit destructive-action warning for `reset --hard`), then ask via `AskUserQuestion`:
  ```
  Question: "[specific destructive action, e.g. 'Delete branch feat/foo — last commit: abc123 fix something'] — confirm?"
  Options:
    - "Yes — proceed"
    - "Stop — let me review again"
  ```
- Stash operations: always name the stash before creating it
- If anything looks ambiguous or risky, leave it and put it in the popup

---

### PHASE 4 — CLOSING CONFIRMATION

After all actions are complete (or skipped), output a short closing status:

```
Morning housekeeping complete.

Branch: [current branch]
Uncommitted changes: [none / list]
Unmerged branches: [none / list]
Tidied without asking: [list or "none"]
Actions approved and done: [list or "none"]
Actions skipped: [list or "none"]

Ready to work. ✓
```

---

## Reference: Sugartown Branch Conventions

For context when interpreting branch names and states:

- `main` — stable, releasable. All completed work should land here.
- `integration/*` — staging branches for multi-stage feature work before merging to main
- `feat/*` / `fix/*` / `chore/*` / `docs/*` — conventional commit-style feature branches
- Auto-named branches (e.g. `distracted-hoover`, `upbeat-galileo`) — created by tools or AI agents; treat as temporary unless they have meaningful unmerged commits
- `migrate/*` — one-time migration branches; should be fully merged and deletable
- Remote-only branches with no local copy — check if they have unmerged work before ignoring

## Reference: Known Active Surfaces

- `apps/web` — React + Vite frontend
- `apps/studio` — Sanity Studio CMS
- `apps/storybook` — component library (active — dev server on :6006)
- `packages/design-system` — shared design tokens and components
- `CHANGELOG.md` and `RELEASE_NOTES.md` — release documentation at repo root
- `docs/` — internal project documentation (prompt files, strategy docs)
