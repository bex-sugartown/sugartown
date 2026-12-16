---
**Epic:** ST-357 — EOY docs/ audit: archive completed and cancelled docs, set an ongoing cadence
**Issue:** [#357](https://github.com/bex-sugartown/sugartown/issues/357)
**Status:** Todo
**Priority:** 🟢 Next (High). Target execution: 2027-01-01.
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** no
**Aligned:** 2026-12-13
---

# ST-357 — EOY docs/ audit: archive completed and cancelled docs, set an ongoing cadence

At year end, audit `docs/`, move completed and cancelled docs out of the folders sessions scan every day, and set a recurring cadence so the folders stay small. Gitignored folders stay ignored.

## Background

`docs/` holds 619 tracked files (`git ls-files docs | wc -l`, 2026-12-13); the gitignored `docs/drafts/` holds 546 more, untracked. Most are finished work: `docs/shipped/` 327, `docs/briefs/` 68, `docs/release-notes/` 37, `docs/reviews/` 36. Sessions, skills and validators search these folders, so finished files cost attention and retrieval noise on every scan. On 2026-12-13 a backlog audit retired 12 backlog docs and found three finished epics still in `backlog/`, which shows nothing regularly moves finished work out.

Precedents and constraints:

- `zArchive/2026-08-sug284-governance-layer/` (34 tracked files) is the one existing archive, created by SUG-284. Its naming is `zArchive/{YYYY-MM}-{reason}/`.
- `.claude/skills/zArchive/` is a second archive pattern, for retired skills.
- `docs/drafts/` and `docs/brand/character-studies/` are gitignored (`.gitignore:75`, `:78`) and stay that way. `docs/drafts/` is Bex's local working area (CLAUDE.md §Local-only directories).
- SUG-197 (#63, closed 2026-12-13) proposed a `docs/epics/` restructure tied to Linear. It was retired; this epic does not revive it.
- CLAUDE.md §Building a mechanism: a guard is never widened to fit a breach, and a register is generated or it does not exist. The earlier doc-budget cap was raised twice and failed; do not rebuild it.

## Objective

After this epic, every tracked file under `docs/` sits in one of two states: **active** (read or updated in the scan window) or **archived** (moved to a dated archive folder, still in git, out of the default search path). A dated audit report records what moved and why, nothing that reads `docs/` breaks, and a written cadence says when the next archive pass runs and what it checks. Layers touched: repo files and tooling only. No Sanity schema, GROQ, React render or content change.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] **S1 Inventory.** A committed script lists every tracked file under `docs/` (excluding gitignored paths) with: folder, last commit date (`git log -1 --format=%ad`), commits in the last 90 days, inbound references (`git grep -l <path>`), and, for epic docs, the issue state. Output is generated, not hand-kept. — layer: tooling
- [ ] **S2 Readers audit.** List every script, skill, hook, workflow and MCP tool that reads `docs/` paths, and what each expects. Known starting set (from `git grep` on 2026-12-13): `scripts/check-epic-doc.js`, `scripts/check-release-complete.mjs`, `scripts/check-renamed-headings.js`, `scripts/validate-liveness-probes.js`, `apps/web/scripts/stats/changelog.js`, `apps/web/scripts/stats/repo.js`, `apps/web/scripts/validate-states.js`, `.claude/rules/epics.md`, `.claude/settings.json`, and the skills `st-collab-time`, `st-epic-writer`, `st-fsd-writer`, `st-handback`, `st-prd-ai-writer`, `st-prd-writer`, `st-project-export`, `st-red-pen`, plus `packages/mcp-server` (`sugartown_get_epic`, `sugartown_get_changelog`). — layer: tooling
- [ ] **S3 Archive rule.** Propose the rule as a table: which folders are archivable, what makes a file archivable (for example, epic closed and last commit older than N days, release note older than the last two minor versions, review whose epic shipped), and what is never archived (conventions, workflows, rule files, `docs/ai/`, anything a reader in S2 needs). Recommend the archive location: per-year folders such as `docs/archive/2026/{folder}/`, or the existing `zArchive/` pattern. — layer: docs
- [ ] **S4 Audit report.** `docs/reports/docs-audit-2026.md`: S1's counts per folder, the proposed moves, and files flagged as stale but not archivable, for Bex to review. — layer: docs
- [ ] **S5 Move.** After S3 and S4 are approved, move the files with `git mv` in one commit per folder, so history follows the file. Update or redirect every inbound reference S1 found, except in shipped docs and historical records, which keep the old path (CLAUDE.md §Rule-file followability walkthrough: shipped docs record what was true when they shipped). — layer: repo
- [ ] **S6 Readers.** Update each S2 reader that must still find archived files (for example, `st-project-export` exporting a 2026 project). Readers that only need active files are left alone and confirmed. — layer: tooling
- [ ] **S7 Cadence.** Write the ongoing cadence into the right home (`docs/workflows/` or `/st-ship`'s housekeeping): how often the pass runs, the trigger, and the command (S1 plus the S3 rule). Recommendation to evaluate: quarterly, plus one year-end pass, with the S1 script flagging candidates and a human approving moves. — layer: docs/workflow

## Phases

| Phase | Scope items | Ships | Gate | Done |
|---|---|---|---|---|
| 1 Measure | S1, S2 | Inventory script and readers list | none | [x] |
| 2 Propose | S3, S4 | Archive rule and audit report | Bex approves the rule and the move list | [x] |
| 3 Archive | S5, S6 | Files moved, references and readers updated | Rule-file diff approval for any `.claude/**` or `docs/conventions/**` edit | [x] |
| 4 Cadence | S7 | Written cadence and its command | Rule-file diff approval if it lands in a skill or `docs/workflows/` | [x] |

## Acceptance Criteria

- [ ] The S1 script runs from a committed command and reproduces the audit report's counts.
- [ ] `git check-ignore docs/drafts docs/brand/character-studies` still reports both as ignored, and `git ls-files docs/drafts` is empty.
- [ ] After S5, `git grep` finds no reference to a moved path outside archived files, shipped docs and historical records.
- [ ] Every reader in S2 still passes: `node scripts/check-epic-doc.js` on an active backlog doc, `node scripts/check-release-complete.mjs`, `node scripts/check-renamed-headings.js` on one file, `pnpm validate:liveness-probes`, `pnpm test:smoke` (stats build), and `sugartown_get_epic` and `sugartown_get_changelog(3)` return as before.
- [ ] `git log --follow` on one moved file shows its pre-move history.
- [ ] The cadence names its trigger, its command and who approves moves.

## Human QA Walkthrough — example local pages

Not applicable — no shared CSS, token, or multi-page component changes.

## Technical notes

- **Content Write Gate:** does not fire. No Sanity writes.
- **Schema changes:** none.
- **Rule-file gate:** S5 and S6 are likely to touch `.claude/skills/**`, `.claude/rules/**` or `docs/conventions/**`. Each such diff is shown to Bex from a scratchpad copy before it is written (CLAUDE.md §Instruction & Rule File Write Gate), and the followability walkthrough runs on it.
- **Upstream dependencies:** none blocking. #148 (DS docs PRD) writes into `docs/briefs/ds-docs-research/`; leave that folder active.
- **Stats pipeline:** `apps/web/scripts/stats/changelog.js` and `repo.js` read `docs/`. Check whether `/platform` counts (for example, shipped epics) change after a move. A count that drops because files moved is a regression, not a real change.
- **Activation audits:**
  - Read `docs/conventions/project-artifacts.md` (where each artifact lives, how a project is exported) before writing S3; the archive rule must not contradict it.
  - Read `docs/conventions/machine-readable-docs.md`; retrieval chunks every markdown file, so archived files must still follow it or be excluded from retrieval on purpose.
  - Read `.gitignore` in full and list every ignored path under `docs/`.
  - Re-run the S2 `git grep` at activation; the list above is from 2026-12-13.
- **Model & Mode:** `/model sonnet`. Repo housekeeping with a measured inventory; no architecture decision.

## Model & Mode [REQUIRED]

`/model sonnet`. The work is measurement, a written rule and `git mv`; Opus is not needed unless S2 finds a reader whose change is architectural.

## Non-Goals

- Deleting files. Archived files stay in git.
- Restructuring active folders (the retired SUG-197 idea).
- Changing anything under `docs/drafts/` or other gitignored paths, including tracking them.
- A size cap or doc budget (retired; CLAUDE.md §Building a mechanism, rule 2).
- Archiving the Evernote notebook or Sanity content.

## Close-out review

Collaboration: 2h 41m active across 2 days, 2026-12-13 to 2026-12-16 · 12 messages from Bex · measured 2026-12-16 by `pnpm collab:time 357`.

Code review: `Reviewed: code-review medium 8c2d4aea^..HEAD; found 4, fixed 0, declined 4`. Declined, all minor: (1) the inbound count matches full paths only, so a doc cited by bare filename can look unreferenced; the two live hits found (`multi-repo-operations-brief.md`, `release-assistant-prompt.md` example) are a path already stale before the move and an example filename. (2) After a move, `docs-inventory.js` shows an archived file's last commit as the move date, so counts no longer match the report; the report is dated and the cadence runs the script fresh. (3) The move step breaks on filenames with spaces, which cost one missed file here; cadence step 4 (MOVE reads 0) catches it. (4) `check-epic-doc.js` `VSPEC_PATH` ignores `docs/archive/`; it only reads active docs and predates this change.

Commits: 8c2d4aea (Phases 1 and 2); 2bc42ec7, 5970ec02 and 239c9e73 (the move); ab1f8d0e, d25698de (readers); b803bb98 (cadence).

### Acceptance criteria

- [x] The S1 script runs from a committed command and reproduces the audit report's counts: `node scripts/docs-inventory.js` printed 623 files before the move, matching the report table (2026-12-16). It no longer matches after the move, by design.
- [x] `git check-ignore docs/drafts docs/brand/character-studies` prints both; `git ls-files docs/drafts | wc -l` prints 0.
- [x] After S5, `git grep -F` of all 214 old paths finds one hit outside the archive: `CHANGELOG.md:2509`, a historical record. Bare-filename references remain in the Linear export CSVs and shipped docs, which keep the old path.
- [x] Readers: `check-epic-doc.js` on this doc exit 0; `check-release-complete.mjs` exit 0; `check-renamed-headings.js CLAUDE.md` exit 0; `pnpm validate:liveness-probes` passes; `sugartown_get_epic` and `sugartown_get_changelog` return as before; `epicsShipped` is 126 before and after. `pnpm test:smoke` is 86 passed, 4 failed. The same 4 fail with `repo.js` reverted to its pre-#357 version, so they predate this work (#377).
- [x] `git log --follow` on a moved release note (`RELEASE_NOTES_v0.9.0.md`) shows commit 91f4eb51 from before the move.
- [x] The cadence names its trigger (first week of each quarter and year end), its command (`node scripts/docs-inventory.js --candidates`) and who approves (Bex), in `docs/workflows/rules-tools-audit-runbook.md` §Docs archive pass.

### What didn't work

- The first move loop took `$1` from the candidates output, so a filename with a space was skipped and `git mv` failed on it. One of 214 files was missed; the second pass found it because the candidates command still listed it.
- The first smoke run failed 4 specs. I had to revert my only code change and rerun to show they were not mine.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Smoke: Accordion state specs and link crawl time out on `/articles/pink-moon-and-ledger` | implementation | #377 |
| Inventory counts bare-filename references | workflow-docs | declined: the cadence's step 5 greps full paths and the live hits were historical |
| Move list printed in a form safe for spaces | workflow-docs | declined: step 4 catches a missed file |
| Briefs, reviews, diagrams, reports and the smaller folders: 74 stale files | implementation | declined this pass by Bex; flagged again by every quarterly run |

### Friction line

A filename with a space broke the first move loop, and I had to prove four failing smoke specs were not mine; both were caught by me before the commit, not by Bex.

## Post-ship checks

- [ ] CI on the push to main concludes success: `gh run list --workflow ci.yml --branch main --limit 1`.
- [ ] `/platform` shows 126 epics shipped after the next stats run: `jq .repo.epicsShipped apps/web/src/generated/stats.json`.

## Related

- **GitHub:** [#357](https://github.com/bex-sugartown/sugartown/issues/357)
- **Related:** #63 (SUG-197, closed, docs IA cleanup), the 2026-12-13 backlog audit (`0f8000fc`)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
