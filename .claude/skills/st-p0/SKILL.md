---
name: st-p0
description: Prioritize the Sugartown board. Builds an ordered Todo queue of 10 issues (or 20, "/st-p0 20"), starting from what is already Todo or High, grouped by dependency, then ranked by urgency, and says which issues get their own PR and which share a batched PR. Asks before promoting or closing an issue, applies a plain re-order itself, then offers to start. Use when Bex says "prioritize the backlog", "what's next", "re-order Todo", "which issues can be batched", or "/st-p0".
---

# /st-p0: prioritize the queue

Produce one ordered queue and its PR plan, ask once, update the board, then start what Bex picked.
Never start work Bex did not pick.

## Arguments

| Argument | Meaning | Default |
|---|---|---|
| a number, `10` or `20` | size of the finished Todo queue, issues already in Todo included | 10 |
| `content` | build the queue from issues whose `Track` is `Content` | `Track` is `System` |
| any other words | a filter, such as "no chromatic" or "storybook only" | none |

## Step 1: Read the board

Read only. `$S` is this session's scratchpad directory; write the path out in each command.

```bash
gh project item-list 1 --owner bex-sugartown --limit 1000 --format json > $S/board.json
gh api graphql --paginate -f query='query($endCursor:String){repository(owner:"bex-sugartown",name:"sugartown"){issues(states:OPEN,first:50,after:$endCursor){pageInfo{hasNextPage endCursor} nodes{number title body createdAt labels(first:15){nodes{name}} blockedBy(first:10){nodes{number state}} blocking(first:10){nodes{number state}} relatesTo(first:20){nodes{number state}} parent{number state}}}}}' \
  | jq -s '[.[].data.repository.issues.nodes[]]' > $S/open.json
gh pr list --state open --json number,title,body,baseRefName > $S/prs.json
git fetch -q origin
```

`board.json` lists items in board order, so it also gives the current Todo order. Each item's
`track` is `System`, `Content` or missing.

## Step 2: Choose the issues

0. **Work on one Track only**, the one Arguments gives, in every step below. Give an open issue with no
   `Track` the right one first (`CLAUDE.md` §Issue status = workflow stage) and name it in the plan.
1. **Start with every open issue that is `Todo`, or `High` or `Urgent` at any status except
   `On Hold`, `In Progress` and `Done`.** Read each body and its comments in full.
2. **Check each one is still needed.** Compare it with `origin/next`, the `[Unreleased]` section
   of `CHANGELOG.md` and the open PRs. List any that are finished, duplicated or out of date.
3. **Fill the free places from `Backlog`:** first issues related to one already chosen, then the
   most urgent of the rest. Read the body of each issue before choosing it, not only its title.
4. **Leave out an issue with no objective or acceptance criteria**, in its body or in the
   `docs/backlog/` doc the body links to. Name it and what is missing.
   An issue gets no Priority and does not leave `Backlog` until its scope is complete.

If the starting set is already larger than the number asked for, promote nothing. Show the extra
issues below a line in the queue. Do not demote them without asking.

`In Progress` and `On Hold` issues are not counted and not moved. Name any that a queued issue
waits for.

## Step 3: Order them

**Group first, then rank the groups.** Two issues are in one group when one blocks the other,
they are linked as related, or they change the same files. Find links in `blockedBy`, `blocking`,
`relatesTo` and `parent`, and in body text: most dependencies are written only as prose ("after
#N", "blocked on #N", "depends on #N"). Confirm shared files with `git grep`.

Inside a group, the issue that others wait for goes first. This beats urgency.

Rank the groups by their most urgent issue:

| Rank | Urgency |
|---|---|
| 1 | a dated deadline, a security problem, or something blocking every PR |
| 2 | a bug visitors see on the live site, accessibility included |
| 3 | a wrong public number or claim |
| 4 | a check that is switched off or passes wrongly |
| 5 | a fault only editors or sessions see |
| 6 | cleanup, stories and docs |
| 7 | large work that needs a design decision from Bex first |

On a tie, the smaller issue goes first. A batch sits together in the queue.

## Step 4: Plan the PRs

Apply `docs/workflows/ship-and-close-out.md` §2b to every group. A group that passes all of its
conditions is a batch, one PR. Everything else is one PR per issue. Being related is not enough:
two visitor-facing fixes stay in separate PRs, even in the same component.

- Name batches A, B, C in queue order, and give each issue's order inside the batch.
- If a batch depends on a choice Bex has not made, say which choice splits it.
- If one issue has a deadline, say when to split the batch rather than wait.

## Step 5: Show the plan in chat

Link every issue. Keep "Why here" to one short sentence. Leave out a section that is empty.

1. **One line:** how many issues, how many PRs, how many are newly promoted.
2. **Queue:** `# | Issue | Why here | PR`. The PR column says `own` or `Batch A`. Mark promoted
   issues **new**.
3. **Batches:** one entry each, always printed: its issues in order, why they can share a PR, and
   the words to start it ("execute batch A in a single PR").
4. **Order that matters:** only real dependencies, one line each ("#486 after #525: both change
   the Drawer").
5. **Needs you:** decisions, vspec sign-offs and rule-file diffs, by issue.
6. **Left out:** issues that were close, with the reason, and any that look finished or duplicated.

## Step 6: Ask once

One `AskUserQuestion` call. Put the ordered list and batches in the recommended option's `preview`,
because the popup can cover the chat.

- **Board:** only when the plan changes an issue's Status or Priority. The Step 7 script sets both to
  `Todo` and `High` on every issue it lists, so any listed issue without them counts as promoted. "Apply this order and promote N issues
  (Recommended)" / "Re-order only, promote nothing" / "Change nothing, I have edits". With nothing
  to promote, do not ask: run Step 7 first and report the old and new order (#554).
- **Finished or duplicate issues:** a second question, only when Step 2 found some. Closing an
  issue and commenting on it are public.
- **Start:** always. "Start #N now (Recommended)", or "Start batch A now" when a batch is first /
  "Work through the whole queue" / "Not now". "Change nothing" on the board cancels this answer.

With no popup tool (a scheduled run), stop after Step 5 and change nothing, order included.

## Step 7: Update the board

Run only what was approved, or the re-order that needs no approval. List the issue numbers in queue order:

```bash
cat > $S/apply.sh <<'SH'
S=$1; shift
P=PVT_kwHODqg2Fc4BP7M2; STATUS=PVTSSF_lAHODqg2Fc4BP7M2zg-MUFI; PRIORITY=PVTSSF_lAHODqg2Fc4BP7M2zhdTuD8
TODO=9daaa907; HIGH=87e13e6c
prev=""
for n in "$@"; do
  read -r id st pr < <(jq -r --argjson n "$n" '.items[]|select(.content.number==$n)|"\(.id) \(.status//"none"|gsub(" ";"_")) \(.priority//"none")"' "$S/board.json")
  [ -n "$id" ] || { echo "NOT ON BOARD $n"; continue; }
  [ "$st" = Todo ] || gh project item-edit --id "$id" --project-id $P --field-id $STATUS --single-select-option-id $TODO >/dev/null || echo "FAILED status $n"
  case "$pr" in High|Urgent) ;; *) gh project item-edit --id "$id" --project-id $P --field-id $PRIORITY --single-select-option-id $HIGH >/dev/null || echo "FAILED priority $n";; esac
  if [ -z "$prev" ]; then
    gh api graphql -f query='mutation($p:ID!,$i:ID!){updateProjectV2ItemPosition(input:{projectId:$p,itemId:$i}){clientMutationId}}' -f p=$P -f i="$id" >/dev/null || echo "FAILED move $n"
  else
    gh api graphql -f query='mutation($p:ID!,$i:ID!,$a:ID!){updateProjectV2ItemPosition(input:{projectId:$p,itemId:$i,afterId:$a}){clientMutationId}}' -f p=$P -f i="$id" -f a="$prev" >/dev/null || echo "FAILED move $n"
  fi
  prev=$id
done
SH
bash $S/apply.sh $S 499 507 509
```

An issue that is already `Urgent` keeps it. Never set `In Progress` or `Done` here.

Then read the board again and compare the Todo order with the approved queue (for a `content`
queue, put `Content` in place of `System`):

```bash
gh project item-list 1 --owner bex-sugartown --limit 1000 --format json \
  | jq -r '.items[]|select(.status=="Todo" and .track=="System")|"\(.content.number) \(.priority) \(.title)"'
```

Report only what changed and any `FAILED` or `NOT ON BOARD` line. Do not print the queue a second
time.

## Step 8: Start what was picked

- **One issue or batch:** execute it as if Bex had typed "execute #N" (`CLAUDE.md` §Issue status =
  workflow stage, `docs/workflows/ship-and-close-out.md` §2).
- **The whole queue:** run Step 8a first, then do the same for each entry in order. Start the next as soon as a PR is open
  and its background merge is set, unless it depends on that PR: then wait for the merge.
- After Step 8a, stop only for what could not be known at the start, or for a Tier 1 gate
  (`docs/conventions/human-gate-conventions.md`) that Step 8a could not clear.
- A queue never ships. End with the list of PRs merged and suggest `/st-ship`.
- **Not now:** say which words start it: "execute #N" or "execute batch A in a single PR".

## Step 8a: Ask everything first (whole queue only)

Before changing code or a rule file for any queued issue (vspecs and scratchpad drafts are allowed):

1. **Read every queued issue and the files it names**, and list what each needs from Bex: choices,
   vspec sign-offs, rule-file diffs, Sanity copy and new CSS class or component names.
2. **Prepare what she has to look at.** Build each vspec in `docs/drafts/`, and make each diff and
   copy table from a scratchpad copy.
3. **Ask it all in one sitting**, as many `AskUserQuestion` calls in a row as it takes. Name the
   issue in each question and link what is to be reviewed.
4. **Start the queue** once every question is answered. An issue still waiting on an answer moves
   to the end; say which.

This does not move any gate: publishing, Visual QA and Chromatic still happen where they did.
