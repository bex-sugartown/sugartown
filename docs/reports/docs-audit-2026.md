# docs/ audit, 2026-12-16 (#357)

**Status:** Proposal, awaiting approval (Phase 2 gate). Nothing has moved.
**Measured:** 2026-12-16, `node scripts/docs-inventory.js` (623 tracked files; `docs/drafts/` and `docs/brand/character-studies/` are gitignored and excluded).

## Counts per folder

Regenerate with `node scripts/docs-inventory.js`. "Touched in 90d" is any commit, including bulk edits such as the banned-word cleanup, so it overstates activity.

| Folder | Files | Touched in 90d | No inbound refs |
|---|---|---|---|
| docs/shipped | 328 | 121 | 278 |
| docs/briefs | 68 | 28 | 24 |
| docs/backlog | 43 | 42 | 30 |
| docs/release-notes | 37 | 7 | 35 |
| docs/conventions | 36 | 23 | 3 |
| docs/reviews | 36 | 24 | 25 |
| docs/diagrams | 22 | 15 | 5 |
| docs/reports | 11 | 4 | 3 |
| docs/ai, workflows, brand, root prompts, other | 42 | mixed | mostly 0 |

## Readers of `docs/` (S2)

Checked 2026-12-16 with `git grep` over `scripts/`, `apps/web/scripts/`, `packages/mcp-server/src/`, `.husky/`, `.github/` and `.claude/`.

| Reader | What it reads | Affected by archiving `shipped/` and `release-notes/` |
|---|---|---|
| `apps/web/scripts/stats/repo.js` | Counts `docs/shipped/ST-*.md` and `SUG-*.md` for "epics shipped" on `/platform` | **Yes.** The count would drop by the number moved. Must count the archive too (S6). |
| `scripts/check-release-complete.mjs` | `docs/release-notes/RELEASE_NOTES_{tag}.md` for the release being cut | No. The current release stays in `release-notes/`. |
| `scripts/check-epic-doc.js` | `docs/epic-template.md`, rule files, `docs/drafts/` and `docs/shipped/` vspec paths; checks named paths exist | Only for a vspec path under `shipped/`. A moved epic's own vspec path is historical. |
| `scripts/check-renamed-headings.js` | Scans `docs/`, skips `shipped/`, `release-notes/`, `reviews/post-mortem/`, `drafts/` | Add the archive folder to its skip list (S6). |
| `apps/web/scripts/validate-states.js` | Cites `docs/shipped/ST-251-*.md` and `ST-252-*.md` in a comment | None (comment). Those files have inbound refs and stay. |
| `apps/web/scripts/validate-vspec-contrast.js` | `findSidecars(docs/)` for `*.contrast.json` | No. Walks any depth, so archived sidecars would be scanned too; confirm in S6. |
| `packages/mcp-server` `epic.ts` | `docs/backlog/` only | No. |
| `packages/mcp-server` `governance.ts` | `CLAUDE.md`, `docs/epic-template.md` | No. |
| `scripts/validate-liveness-probes.js` | Plants and reads files in `docs/conventions/`, `docs/drafts/`; cites `docs/backlog/ST-95-*`, one post-mortem | No. |
| `scripts/validate-banned-words.js`, `build-skills-index.js`, `monthly-evidence-digest.js` | `docs/conventions`, `docs/workflows`, `docs/ai`; `docs/reports/evidence-digest.md` | No. |
| `.claude/settings.json` | Names `docs/backlog/`, `docs/shipped/` in an allow note | Wording only. |
| Skills `st-alignment-audit`, `st-collab-time`, `st-epic-writer`, `st-fsd-writer`, `st-handback`, `st-new-epic`, `st-new-tool`, `st-prd-ai-writer`, `st-prd-writer`, `st-project-export`, `st-red-pen`; `.claude/rules/epics.md` | Mention `docs/shipped/`, `docs/backlog/`, `docs/briefs/`, `docs/release-notes/` | Each needs one read in S6. `st-project-export` must be able to find an archived 2026 epic. |

## Archive rule v1 (S3)

**Location:** `docs/archive/2026/{folder}/`, for example `docs/archive/2026/shipped/`. One folder per year, mirroring the source folder name. `zArchive/` stays for retired mechanisms (SUG-284) and `.claude/skills/zArchive/` for retired skills; this one is for finished documents.

| Source | Moves when | Stays when |
|---|---|---|
| `docs/shipped/` | No commit in 90 days **and** no other tracked file names its path | Referenced by any file (a reader, a skill, another doc), or touched in the last 90 days |
| `docs/release-notes/` | Its minor version is not one of the latest two (now 0.42 and 0.41 stay) | The latest two minors, and `README.md` |
| `docs/briefs/`, `reports/`, `reviews/`, `diagrams/`, `architecture/`, `feedback/`, `operations/`, `queries/`, `routing/`, `schemas/` | **Never by rule.** Stale files (no commit in 90 days) are listed for a human decision | Everything, until Bex picks files |
| `docs/backlog/` | Never moved; a finished epic is moved to `shipped/` by close-out | n/a |
| `docs/conventions/`, `workflows/`, `ai/`, `brand/`, `epic-template.md`, `*-prompt.md` | Never | Always (rule files and live prompts) |

**Why shipped and release notes only:** they are the two folders where "finished" is unambiguous and the bulk is (214 of 214 proposed moves). Briefs, reports and reviews need a judgement per file, so the rule flags them instead of guessing.

**Regenerate the move list:** `node scripts/docs-inventory.js --candidates`.

**Proposed moves today (S4):**

| Folder | Move | Flagged stale, not moved |
|---|---|---|
| shipped | 180 | |
| release-notes | 34 | |
| briefs | | 40 |
| reviews | | 12 |
| diagrams | | 7 |
| reports | | 7 |
| architecture, feedback, operations, queries, routing, schemas | | 8 |
| **Total** | **214** | **74** |

## Risks found

1. **`/platform` "epics shipped" count.** `repo.js` counts `docs/shipped/` only. `stats.json` says 126 today (`find docs/shipped -maxdepth 1 -type f` matching `(SUG|ST)-N*.md`: 126). 47 of the 180 proposed shipped moves are epic docs, so it would read 79, a false regression. The S6 fix is to count `docs/shipped/` plus `docs/archive/*/shipped/`, so the figure does not change.
2. **Inbound references in shipped docs.** The rule skips any file another tracked file names, so references to moved paths are limited to files that name them by prefix or glob. S5 re-runs `git grep` after each folder.
3. **Timestamps are noisy.** Bulk edits (for example #89) reset "last commit" on rule files, not on the shipped docs the rule moves; 121 shipped files show a 90-day touch, mostly bulk edits, and so stay put this pass.

## Decisions for Bex

1. Archive location: `docs/archive/2026/{folder}/` (recommended) or reuse `zArchive/`.
2. Approve the 214 moves (shipped 180, release notes 34), or trim.
3. Briefs, reviews, reports, diagrams and the other 74 flagged files: leave all in place this pass (recommended) or name files to move.
