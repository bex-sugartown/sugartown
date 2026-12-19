# Post-Mortem Prompts

Three versions — escalating depth. Pick the one that fits the moment.

**All three versions:** when a gap traces to a skill, prompt or rule file, read that file end
to end and list every gap in it that contributed, each as its own row. One fix row for a whole
skill is a sign the file was not read. (#116: the first post-mortem filed one red-pen row,
#288; a second found ten more.)

**All three versions also end with these four, written into the post-mortem doc.** (2026-12-01:
the #116 post-mortem filed five fixes; one shipped a check whose 109 findings had no owner, and
the root-cause fix sat in Backlog while the next round repeated the failure.)

1. **How should it have happened?** The target order of work, step by step, with the artifact
   each step produces (issue, rule section, check, audit count, draft, review, ship, friction
   line). Not a fix list: the shape the fixes add up to.
2. **What will each new check find today?** For a fix that adds or extends a check, run it on
   everything live, record the count and the command, and name the issue that owns clearing
   those findings. A count with no owning issue is a gap in the post-mortem.
3. **Is each hand-off in scope?** For a fix routed to an existing issue, open that issue and
   confirm the fix is in its scope, with the same counts (close-out step 5b). Add it if missing.
4. **Where does each rule live?** For every rule the work touched, name its one source file and
   the pages that copy or quote it.

**Fix tables carry a Status column** (`filed #N` / `done` / `declined: reason`). A later round of
the same work re-reads the table first and stops on an unfinished must-have that covers the gap
it is about to repeat.

**Every version proves its assumptions before it files a fix.** List each claim a fix rests on
(what a tool accepts, what a setting does, what a marker skips) with the command or page that
proved it, or mark it `unproven` and test it first. Same standard as `docs/epic-template.md`
"Existing-system claims verified". (2026-12-19: an Actions bypass was offered and GitHub
rejected it; a Node setting was blamed and `.nvmrc` was the cause.)

---

## After the analysis: decide, file, execute, close

**Runs after any version. The run does not end while an approved item is open.**

1. **Decide in one popup.** Call `AskUserQuestion` with one question per recommendation (up to 4
   per call, batch the rest): Now / Backlog / Skip, recommended option first, its cost in the
   description. Never ask in prose, never wait for a typed list.
2. **Write the answers into the Status column** and commit the post-mortem doc with the first fix PR.
3. **File one issue per Now and Backlog item** (existing labels from `gh label list`,
   `Relates to` the source issue). Skip items are recorded as `declined: reason`.
4. **Track the Now items with `update_plan`**, one row per item.
5. **Run each Now item by its route:**

| The fix is | Route |
|---|---|
| a rule file (`CLAUDE.md`, `.claude/**`, `docs/conventions/**`, prompts under `docs/`) | show the exact diff from a scratchpad copy, ask once with `AskUserQuestion`, then the followability walkthrough in the commit |
| a validator, hook, script or command | `/st-new-tool` rules: name the reader, a kill criterion, a count of what it finds today and who owns clearing it |
| something a visitor sees | `/st-new-epic` (Phase 0 vspec gate applies) |
| a config or doc change with no rule | a bare issue: CLAUDE.md §Issue status = workflow stage |

6. **Per item:** `In Progress` before the first edit, work through a PR (`main` takes only PRs,
   #376), evidence comment on the issue, `Done` by closing it, then `Shipped` once CI on `main`
   concluded success.
7. **Stop only for a Tier 1 gate** (rule-file diff, Content Write, Chromatic, publish) or a step
   only Bex can do. Anything else, decide and report.
8. **Close:** the doc has no `open` row, CHANGELOG lines are in `[Unreleased]`, and the friction
   line is written.

---

## 🔁 Minimal + Surgical

Run a post-mortem on work executed during:
[time period or release version — e.g., last 48 hours / release 0.11.0 / sprint 12]

Keep this concise and structured:

1. What was expected
2. What we got
3. Gaps / misalignment (list each; don't collapse to a single item)
4. Root cause — categorise each gap:
   - Process gap (missing or unclear step)
   - Prompt / spec gap (ambiguity, missing constraint)
   - Scope creep or scope misread
   - Tooling / config drift (tokens, env parity, build pipeline)
   - Data / content pipeline issue
   - Assumption (unstated, untested)
   - Component abstraction gap (duplication, shared component missing)
5. System improvements — for each fix, state:
   - The fix itself
   - **Where it lives**: new process, update to existing process, prompt update, project structure change, or guardrail / validation step
   - Priority (must-have vs nice-to-have)
   - Status (filled when filed or done)
6. The four closing questions above

Focus on improving the system, not assigning blame.
Be specific and actionable.

---

## ⚙️ Sharper Systems Lens

Conduct a post-mortem for: [time window or release tag]

Output only:

- Expected outcome
- Actual outcome
- **Divergences** (list each separately — do not flatten to a single "primary" divergence)
- Why each happened — categorise:
  assumption | ambiguity | missing constraint | unclear spec | tooling/config drift | cross-environment parity failure | data pipeline issue | component abstraction gap
- Exact changes required to prompts, specs, epics, or workflows to prevent recurrence — for each change, state whether it belongs in a new process or updates an existing one

Prioritize structural fixes over surface tweaks.

---

## 🧬 Release Discipline Version

Run a system-level post-mortem for [release version / date range].

Evaluate:

- Spec clarity
- Prompt precision
- Constraint enforcement
- Validation coverage — specifically:
  - Cross-environment parity (e.g., Storybook vs FE, staging vs prod)
  - Data / content quality (import pipelines, encoding, field completeness)
  - Component parity (shared abstractions used consistently across pages)
- Decision logging

Provide:

1. Failure points (with severity: critical / medium / low)
2. Missing guardrails
3. Prompt revisions (rewrite them in full)
4. Workflow adjustments — for each, specify:
   - New process to add, OR
   - Existing process to update (name it)
   - Owner / location (epic, CLAUDE.md, CI step, etc.)

Keep it under 400 words.
