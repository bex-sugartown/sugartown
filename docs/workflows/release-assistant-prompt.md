# PROMPT — Sugartown Release Assistant
**Version:** v13 (2026-12-28)
**Supersedes:** v12 (2026-12-28)

> **v12 → v13 changes (issue #188):**
> - STEP 3E: each issue number in the two issue lists of the Sanity draft links to its GitHub issue.

> **v11 → v12 changes (issue #359):**
> - A release can be MAJOR. STEP 0 lists breaking-change signals, STEP 3A sets the version from them,
>   and the RELEASE REVIEW asks which version when a signal is real. §Version Conventions defines
>   "breaking" for each surface.
> - `X.(Y+1).0` below means the version STEP 3A chose. For a MAJOR release read it as `(X+1).0.0`.
> - `@sugartown/design-system` has its own version, bumped in STEP 3C.

> **v10 → v11 changes (issue #550):**
> - The release is cut inside a ship, on the ship branch. STEP 3C commits it before the review, and
>   the review is one question in the ship's single approval (`docs/ship-prompt.md` step 3a).
> - The tag and the Sanity draft come after the merge and a green CI run (ship step 7), so nothing
>   is left for the next ship.

> **v9 → v10 changes (issue #358):**
> - Five gates become one **RELEASE REVIEW**. Steps 1 and 2 no longer stop: their output goes
>   into the review. The CHANGELOG entry and Release Notes are drafted to scratch files, linked
>   in the review, and written and committed only when it is approved. None of the old five
>   gates was in the Tier 1 register: everything they guarded is local and can be undone.
> - Nothing is written to the repo, git or Sanity before the review is approved, as before.

> **v8 → v9 changes (issue #191):**
> - RELEASE COMPLETION CHECKLIST ends with `pnpm check:release`, so the unfinished steps after a
>   local release (tag, GitHub Release, milestone, published Sanity note) are listed, not forgotten.

> **v7 → v8 changes (2026-11-02):**
> - STEP 3B: every Release Note ends with an `## Issues in this release` list built from the issue and epic IDs in the approved CHANGELOG entry, and "Not in this release" items cite the open issue that owns them. Before this, only 15 of 32 notes carried any issue number, and v0.35.0 to v0.37.0 carried none.

> **v6 → v7 changes (2026-10-11):**
> - New STEP 3E: after the tag, create the release's `releaseNote` document in Sanity as a draft, from the Release Notes just approved at Gate 4. Closes the gap left by #147, which made release notes a Sanity type but left nothing in `/st-release` that creates one. Draft only; publishing stays with the human.
> - No new gate: the text written is the text approved at Gate 4.
> - RELEASE COMPLETION CHECKLIST and Enforcement Rules updated to match.

> **v5 → v6 changes (2026-09-22):**
> - STEP 1/2: bullets capped at one line, two sentences ceiling, evidence in a trailing parenthetical — closes the gap where Normalize deduped but never shortened, which let CHANGELOG bullets grow into paragraphs.
> - STEP 3B: Release Notes may now draw narrative color and evidence from a CHANGELOG line's linked epic doc, not the CHANGELOG line alone — the detail trimmed out of CHANGELOG has to be reachable from somewhere.
> - STEP 3B Tone: points to `docs/brand/brand-voice-guide.md`'s Governance / ops docs register for style, applied going forward only — no rewrite of existing `docs/release-notes/` files.

> **v4 → v5 changes (issue #107):**
> - New STEP 3D: after the Gate 5 commit, create an annotated tag `vX.(Y+1).0` pointing at it. The tag stays local, exactly like the commit, and ships with whatever `/st-ship` pushes next.
> - Milestone creation and the GitHub Release are **not** done here — `gh release create`'s own help text says a tag must be pushed to GitHub before a release can be built from it, and `/st-release`'s commit is local-only by design. Both now live in `docs/ship-prompt.md` PHASE 3 step 8, which runs once the release commit and tag actually reach origin.
> - RELEASE COMPLETION CHECKLIST gained a tag line.
> - New Enforcement Rule: `/st-release` must not attempt to create a milestone or GitHub Release itself.

> **v3 → v4 changes:**
> - Clarified two-tier release model: `/st-release` always produces a MINOR bump (X.(Y+1).0). Patch numbers are owned by mini-releases only. Full releases never target a patch version.
> - Step 0: [Unreleased] section of CHANGELOG.md is now the primary signal source — it accumulates changes from mini-releases. Git log is the verification layer.
> - Step 3A: Removed the obsolete "aggregates" patch-stub note. Patch stubs are not written. [Unreleased] is the accumulation; the MINOR entry replaces it.
> - Step 3C: Clarified that the version bump in a full release is always to `X.(Y+1).0`, never to an arbitrary patch.
> - Backlog file references updated: `.html` → `.md` throughout.

---

**Canonical hierarchy:**
Reality (epic docs) → Changelog → Release Notes

**Invariants:**
- Changelog is the canonical ledger: one line per change, no exceptions.
- Release Notes are derived from the Changelog for *what* changed. For narrative color and
  evidence on an item the Changelog already lists, Release Notes may also draw on that item's
  linked epic doc — the same Reality the Changelog itself was compressed from.
- Nothing flows backward: Release Notes never introduce a change the Changelog doesn't list.
- Nothing is inferred.
- Nothing is invented.

**Monorepo surfaces:**
- `apps/web`
- `apps/studio`
- `apps/storybook`
- `packages/design-system`
- `packages/*`

---

## HOW TO USE THIS PROMPT

Run it through `/st-ship --release`. `docs/ship-prompt.md` step 2f calls STEP 0 to STEP 3C, and its
step 7 calls STEP 3D and STEP 3E. `/st-release` typed alone starts the same ship.

**The release has one gate: the RELEASE REVIEW, a question in the ship's approval popup (step 3a).**
STEP 0 to 3C run without stopping, on the ship branch. Nothing reaches `main`, and nothing is
tagged, published or written to Sanity, until that question is approved.

---

## STEP 0 — COLLECT SIGNALS

**Primary source:** Read the `[Unreleased]` section of `CHANGELOG.md`. This section accumulates all changes from mini-releases since the last MINOR release. It is the AI-curated input for the next full release.

**Verification source:** Run git log and diff to confirm the [Unreleased] entries are complete and nothing was missed:

```bash
git log --oneline <lastMinorReleaseCommit>..HEAD
git diff --name-status <lastMinorReleaseCommit>..HEAD
```

**Find the last release commit directly:**
```bash
git log --oneline --grep='^docs: release v' -1
```
**Re-anchored 2026-08-19 (SUG-100 S18).** Previously: look for the most recent
`chore(release): mini-release` commit following the last `docs: release vX.Y.0` commit. That
two-step heuristic breaks once SUG-100 retires `/mini-release`, since those commits stop being
written — this step's whole job is catching entries missing from `[Unreleased]`, and once the
per-epic version bump goes, `[Unreleased]` is the only record between releases, making this the
sole safety net on it (SUG-100 G17). Landed ahead of the retirement, not after.

AI groups changed files by surface:
- `apps/web`
- `apps/studio`
- `apps/storybook`
- `packages/design-system`
- other packages / root

**Look for breaking changes.** Run this from the repo root. Each line it prints is something to
check, not a verdict: moved code and unused names show up too. `fatal: path ... exists on disk` means
the file is newer than the last release: compare that surface by hand.

```bash
LAST=$(git log --format=%h --grep='^docs: release v' -1)
gone() { comm -23 <(git show "$LAST:$1" | grep -oE -- "$2" | sort -u) <(git show "HEAD:$1" | grep -oE -- "$2" | sort -u); }
echo "routes:";     gone apps/web/src/App.jsx 'path="[^"]+"'
echo "namespaces:"; gone apps/web/src/lib/contentTypes.js "namespace: '[^']+'"
echo "schema:";     git diff "$LAST..HEAD" -- apps/studio/schemas | grep -E "^-\s+(\{ ?|.*\(\{ ?)?(name|type): '"
echo "tokens:";     gone packages/design-system/src/styles/tokens.css '--st-[a-z0-9-]+:'
echo "components:"; gone packages/design-system/src/index.ts '\b[A-Z][A-Za-z]+\b'
echo "props:";      git diff "$LAST..HEAD" -- 'packages/design-system/src/**/*.contract.md' | grep -E '^-\| `'
echo "props, from code:"; git diff "$LAST..HEAD" -- 'packages/design-system/src/components/**/*.tsx' ':!*.stories.tsx' | grep -E '^-\s+[a-z][A-Za-z]*\??: .*;$'
echo "MCP tools:";  gone packages/mcp-server/src/index.ts 'sugartown_[a-z_]+'
echo "MCP inputs:"; git diff "$LAST..HEAD" -- packages/mcp-server/src/tools | grep -E '^-\s+[A-Za-z]+: z\.'
```

Read the `[Unreleased]` lines for the same thing: "Breaking", "removed", "renamed", "is gone".
Check each hit against the table in §Version Conventions and sort it: **breaking**, or **not
breaking** with the reason (moved, has a redirect, nothing used it).

Output:
- The [Unreleased] section content as the primary signal
- Any changes found in git log that are missing from [Unreleased] (gaps to flag)
- The breaking-change list, or "no breaking changes found"
- No interpretation
- No marketing language
- No inferred intent

Step 0 has no gate — it is purely mechanical signal collection. AI proceeds directly to Step 1.

---

## STEP 1 — SOURCE OF TRUTH (Messy Reality)

AI generates one outcome-focused bullet per real change, grouped by surface. Source is the [Unreleased] section, verified against git log.

```
apps/web:
• ...

apps/studio:
• ...

packages/design-system:
• ...

apps/storybook:
• ...
```

Rules:
- Outcome-only bullets. Not file-level diffs — actual behavioural outcomes.
- If a change cannot be supported by [Unreleased] content or git diff, exclude it.
- Refactors are included.
- Internal migrations are included.
- Non-goals excluded.
- Bug fixes included with exact symptoms where known.
- One line per bullet where possible, two sentences the ceiling. Evidence goes in one trailing parenthetical, not a paragraph of rationale.

No gate. Keep the bullets for the RELEASE REVIEW and continue to Step 2. Any change found in git
log but missing from `[Unreleased]` (Step 0) is listed there as a gap, not silently added.

---

## STEP 2 — NORMALIZE (Mechanical Reduction)

AI takes the Step 1 bullets and reduces them to:
- Deduplicated bullets
- Flat structure
- Outcome-only
- No interpretation
- No narrative framing
- Compressed to one line each. A bullet still over two sentences after Step 1 gets cut here — keep the outcome and the single strongest evidence citation, drop the rest.

This is the canonical change input for Step 3.

No gate. Keep the list for the RELEASE REVIEW and continue to Step 3A.

---

## STEP 3 — GENERATE ARTIFACTS

### Artifact Hierarchy Rule (LOCKED)

1. Generate CHANGELOG entry first.
2. Generate Release Notes ONLY from the CHANGELOG entry.
3. Release Notes may summarize or group.
4. Release Notes may NOT introduce new changes.
5. Release Notes may NOT imply roadmap intent.
6. Release Notes may NOT reinterpret refactors as features.

If violated → FAIL and output a rule violation report.

---

### STEP 3A — Generate CHANGELOG.md Entry (Canonical Ledger)

**Version:** read the current one from root `package.json`, then:

| Step 0 found | Draft as | Example |
|---|---|---|
| No breaking change | MINOR, `X.(Y+1).0` | 0.45.0 → 0.46.0 |
| One or more breaking changes | MAJOR, `(X+1).0.0` | 0.45.0 → 1.0.0 |

The first breaking change makes the release v1.0.0 (Bex, 2026-12-28). Bex confirms the version at
the RELEASE REVIEW. Never use a patch number or a date-only version.

**A MAJOR entry opens with a `#### Breaking` section**, above the surfaces. One line per breaking
change: what broke, then `Migration:` and what someone has to do about it. "Migration: none needed,
stored content was already moved" is a valid note. A missing note is not.

The new entry replaces the `[Unreleased]` section — it is the same content, now versioned and dated.

**Format:**

```markdown
## [X.(Y+1).0] — YYYY-MM-DD

Brief descriptor. Aggregates vX.Y.1–vX.Y.Z (the patch mini-releases since the last MINOR).

### apps/web

#### Added
- ...

#### Changed
- ...

#### Fixed
- ...

### apps/studio

#### Added
- ...

#### Changed
- ...

#### Fixed
- ...

### packages/design-system

#### Added
- ...

### apps/storybook

#### Added
- ...

### Sanity production data

- ...

### Other

- ...
```

**Rules:**
- Use Keep a Changelog section headers (`Added`, `Changed`, `Fixed`, `Removed`) within each surface.
- Omit surfaces with no changes — do not include empty `### apps/storybook` sections.
- Must include every normalized change from Step 2.
- Must include refactors.
- Must include migrations.
- Must include bug fixes with the specific behavior that was broken and what was changed.
- Must list every breaking change under `#### Breaking`, each with a migration note (above).
- No marketing tone.
- No summarization beyond grouping by surface and change type.
- Supplementary blocks (canonical route tables, taxonomy surface tables, schema registry snapshots) are allowed after the bullet lists if they aid legibility — they are additive, not substitutes for bullets.

This is the permanent historical record.

**Draft it, don't write it.** Save the entry to `changelog-vX.(Y+1).0.md` in the session's
scratchpad (any folder outside the repo). Step 3C writes it to `CHANGELOG.md`. Continue to Step 3B.

---

### STEP 3B — Generate Release Notes (Derived Narrative)

**Input:** The drafted CHANGELOG entry from Step 3A, for the list of what changed. Where a CHANGELOG line
links an epic doc (`SUG-N`/`ST-N`), that doc's close-out review may supply narrative color and
evidence for the same item — a measured number, an incident ID, what it meant for the reader.
It may not introduce an item the CHANGELOG line doesn't already name.

**Format:**

```markdown
# Release Notes — vX.(Y+1).0

**Date:** YYYY-MM-DD
**Scope:** Sugartown monorepo (surfaces touched)

---

## What this release is

[1–3 sentence framing of the release's overall scope and significance.]

---

## Breaking changes

[MAJOR releases only. Each item from the CHANGELOG `#### Breaking` section, with its migration note.]

---

## What changed

### [Heading per meaningful theme]

[Prose or bullets explaining user-facing impact. 1–4 paragraphs per section.]

---

## Not in this release

- [Deferred work that is related enough to be worth calling out explicitly.]
- [Placeholder routes / partial implementations.]
- [Surfaces with no changes.]

---

## Validator state at release

[Output of any relevant validation scripts, e.g. `pnpm validate:tokens`, `pnpm lint`.]

---

## Issues in this release

[A table of ID, title and state, built as the Issue-list rules below say.]

---

## Related issues

[A table of ID, title, state and relation, built as the Related-issues rules below say.]
```

**Content rules:**
- 3–8 thematic sections OR equivalent prose.
- User-facing explanation — write for a developer who didn't write the code.
- May omit internal-only changes (pure refactors with no surface effect).
- May group related CHANGELOG entries into a single narrative section.
- Must not add any change not present in CHANGELOG. Elaborating an already-listed change with
  evidence or color from its linked epic doc is not "adding a change."
- Must not expand beyond factual scope.
- Must not describe future plans (the "Not in this release" section lists deferrals — it does not promise them).
- Bug fixes may be narrated with symptoms and resolution, not just listed.
- The "Not in this release" section is required when there are partial implementations, placeholder routes, or deferred work that could cause confusion.
- The "Validator state at release" section is required when validation scripts exist and were run.
- The "Issues in this release" section is always required (omit it only if the CHANGELOG entry cites no ID, and say so).

**Issue-list rules:**
- Every issue or epic ID cited in the CHANGELOG entry appears in the list, as written there (`#n`, `ST-n` or `SUG-n`). Build it from the CHANGELOG entry, never from memory.
- `#n` and `ST-n` with the same n are one row, written `#n (ST-n)`. `SUG-n` is a separate, legacy ID (Linear is retired) and keeps its own row.
- Titles: for `#n` and `ST-n` run `gh issue view n --json title,state` (fall back to `gh pr view n`). For `SUG-n` use the first heading of `docs/shipped/SUG-n-*.md` or, if it was archived, `docs/archive/*/shipped/SUG-n-*.md`. A title that cannot be found says `(title not found)`; it is not guessed.
- A section under "What changed" cites its issue number in a trailing parenthetical where the CHANGELOG line carries one. This adds no change.
- Each item under "Not in this release" cites the open issue that owns it where one exists.
- No em dashes in titles: replace with a colon.

**Related-issues rules:**
- For each `#n` or `ST-n` in the "Issues in this release" list, read its GitHub **Relates to** list:
  `gh api graphql -f query='{ repository(owner:"bex-sugartown", name:"sugartown") { issue(number: N) { relatesTo(first: 50) { nodes { number title state } } } } }'`.
  Take the union, and drop any issue already in the shipped list.
- One row each: ID, title, state, and the relation in one clause (bug found by #n, follow-up filed by #n, dependency of #n). Take the clause from the related issue's own text where it cites the shipped issue. Otherwise write `related to #n`. Never invent a reason.
- No related issues: omit the section and say so in the RELEASE REVIEW.
- The section is built from GitHub, not from the CHANGELOG, so it adds no change to the release.

**Tone:**
- Clear.
- Contextual.
- Impact-oriented.
- Not promotional.
- Register: `docs/brand/brand-voice-guide.md`'s Governance / ops docs dial — direct, dry,
  precise, humor subordinate to clarity. Style only: the structure above still governs, and
  this does not pull in the Articles or Nodes voice.

**Allowed transformation examples:**

| CHANGELOG | Release Notes |
|---|---|
| `Migrated string authors to person references` | `Author attribution is now standardized using reusable Person profiles.` |
| `Async slug-uniqueness validators removed from all schemas` | `Studio reference pills no longer ghost — async validators were blocking pill preview resolution across all content types.` |

**Forbidden transformation examples:**

| CHANGELOG | Forbidden Release Notes |
|---|---|
| `Renamed post schema to article` | `Introduced a powerful new publishing model for structured content.` ← adds interpretation |
| `buildFilterModel() derives facet options at query time` | `A dynamic real-time filter system is now available.` ← overstates scope |

**Draft it, don't write it.** Save the notes to `release-notes-vX.(Y+1).0.md` in the same
scratch folder as the Step 3A draft.

### STEP 3C — Output Artifacts, Version Bump and Commit

On the ship branch, AI writes to disk in this order, copying the drafts verbatim:

1. Replace `[Unreleased]` in `CHANGELOG.md` with the approved entry, and restore an empty
   `[Unreleased]` above it
2. Archive existing `RELEASE_NOTES.md` → `docs/release-notes/RELEASE_NOTES_vPREV.md` (if not already archived)
3. Write `RELEASE_NOTES.md` (repo root) — current release only
4. Write `docs/release-notes/RELEASE_NOTES_vX.(Y+1).0.md` — permanent archive copy
5. Bump version in `package.json` (root) from `X.Y.Z` → `X.(Y+1).0`
6. Bump version in `apps/web/package.json` to `X.(Y+1).0`
7. If `packages/design-system/` changed since the last release, bump its own `package.json` version
   (§Version Conventions, "Design system version")
8. Commit exactly those files as `docs: release vX.(Y+1).0 — [brief descriptor]`. No question: the
   commit reaches `main` only through the approval in ship step 3a.

**Release notes file convention:**
- `RELEASE_NOTES.md` (repo root) — always reflects the current release. Replaced on each full release.
- `docs/release-notes/RELEASE_NOTES_vX.Y.0.md` — permanent per-version archive. Never modified after creation.
- Filename format: `RELEASE_NOTES_vMAJOR.MINOR.0.md` (e.g. `RELEASE_NOTES_v0.24.0.md`).

---

### ✅ RELEASE REVIEW (the only gate, asked in ship step 3a)

Before the popup, AI prints:

1. The version: `vX.Y.Z → vX.(Y+1).0`, and the design system's if it changed. For a MAJOR draft, the
   breaking changes, one line each with the migration note.
2. Gaps from Step 0 (git changes missing from `[Unreleased]`), or "none".
3. Links to `CHANGELOG.md` and `docs/release-notes/RELEASE_NOTES_vX.(Y+1).0.md` on the ship branch.

**When the draft is MAJOR, the question offers both versions:** "Release text approved as v(X+1).0.0
(Recommended)", "Nothing here is breaking, make it vX.(Y+1).0", "Needs edits, I'll list them". On the
second, move each `#### Breaking` line to its surface, rename the files, change both versions, commit
as `docs: edit release vX.(Y+1).0`, push, and ask again.

"Needs edits, I'll list them": change the CHANGELOG entry first, rebuild the Release Notes from it
(Artifact Hierarchy Rule), commit as `docs: edit release vX.(Y+1).0`, push, and let ship step 3a
ask again.

---

### STEP 3D — Tag the Release

Ship step 7 tags the release commit and pushes the tag, after the merge and a green CI run on
`main`. Do not tag earlier: an edit asked for in the review would leave the tag on the wrong commit.

The milestone and the GitHub Release follow in ship step 8. Do not create them here.

### STEP 3E — Create the Sanity Draft

After the tag is pushed (ship step 7), create the release's `releaseNote` document in Sanity as a
**draft**. No separate gate: the text written is the Release Notes
approved at the RELEASE REVIEW, and the document stays a draft until a human publishes it.

Use `create_documents` (project `poalmzla`, dataset `production`) with a `drafts.` ID. Do not
use `create_version` with an `instruction`, or any other tool that rewrites content. Check
first that no `releaseNote` with the same `version` exists (`*[_type=="releaseNote" && version=="X.(Y+1).0"]`);
if one does, stop and tell the human instead of creating a second.

**Field mapping** (schema: `apps/studio/schemas/documents/releaseNote.ts`):

| Field | Value |
|---|---|
| `title` | `Release Note — vX.(Y+1).0` |
| `slug` | `release-note-vX-(Y+1)-0`, dots to hyphens |
| `version` | `X.(Y+1).0`, no leading `v` |
| `releasedAt` | the release date, `YYYY-MM-DD` |
| `summary` | the "What this release is" text cut to one sentence, 300 characters or fewer |
| `aiDisclosure` | copy the value from the most recent published `releaseNote` |
| `authors` | `[{_type: "reference", _ref: "person-bex"}]` |
| `sections` | the three opening sections copied from the most recent published `releaseNote` (hero, pipeline diagram, pipeline links), hero `heading` set to `vX.(Y+1).0`; then one `textSection` per Release Notes heading, in order |

Each `textSection` carries the Release Notes heading in its `heading` field and the body as
Portable Text in its `content` field (not `body`). Every block needs `markDefs: []` and every span needs `marks: []`
(`CLAUDE.md` §Portable Text blocks written via MCP). Use `h3` blocks for sub-headings and
bullet list items for lists.

**Link every `#n` in "Issues in this release" and "Related issues" to its GitHub issue.** The number
is its own span, and its mark points at a `markDefs` entry on the same block:
`{_key, _type: "link", type: "external", href: "https://github.com/bex-sugartown/sugartown/issues/n"}`.
A `SUG-n` row has no GitHub issue and stays plain text.

Then tell the human the draft exists and where: open **Release Note** in Studio, review it,
and click Publish. **Do not publish.** A dismissed or unanswered prompt publishes nothing
(`CLAUDE.md` §The Human-Publishes Rule).

> **Note — RELEASE_STATE.json (retired):**
> This artifact was carried over from the WP/Python pipeline era. Its role has no direct equivalent in the monorepo. The monorepo's accountability artifacts are `pnpm validate:tokens`, `pnpm lint`, and validator output, captured in the Release Notes "Validator state" section. Do not generate `RELEASE_STATE.json`.

---

## STEP 4 — LOG WHAT DIDN'T SHIP

GitHub is the priority queue; there is no backlog file to reconcile
(`docs/backlog/sugartown-backlog-priorities.md` was retired 2026-08-05). Shipped issues are
transitioned to `Done` at each epic's own close-out, not here.

Review the release scope for work that surfaced during implementation but was **not**
completed. Sources:

- "Not in this release" section of the Release Notes
- Tech debt, TODOs, or partial implementations noted in commit messages or epic close-out docs
- Validator warnings or errors that represent actionable future work

Route each finding by size. Anything needing its own container gets `/st-new-epic`; anything
smaller gets a Scope line or a new phase on the nearest owning doc. Priority is proposed, not
set — the queue stays the human's.

---


## RELEASE COMPLETION CHECKLIST

After ship step 8 has run, AI prints this checklist so the human can track what was produced:

```
━━━ RELEASE vX.(Y+1).0 COMPLETE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Artifacts:
  ✅  CHANGELOG.md — [X.(Y+1).0] entry written, [Unreleased] reset
  ✅  RELEASE_NOTES.md — updated to vX.(Y+1).0
  ✅  docs/release-notes/RELEASE_NOTES_vX.(Y+1).0.md — archived
  ✅  Committed: [commit hash], on `main`
  ✅  Tagged: vX.(Y+1).0, on origin; GitHub Release and milestone done
  ✅  Sanity draft: releaseNote vX.(Y+1).0 created, unpublished. Open Studio > Release Note > Publish.

Version bumps confirmed:
  ✅  package.json → X.(Y+1).0
  ✅  apps/web/package.json → X.(Y+1).0
  ✅  packages/design-system/package.json → [new version, or "unchanged"]

Release completeness (`pnpm check:release`):
  [paste its output. Only the published Sanity note may be outstanding.]

Validators run:
  [paste final validator output here or note "not run"]

Unshipped work logged:
  ✅  routed — issue IDs or owning docs listed, or "none"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Enforcement Rules (Hard Fail Conditions)

Fail if:
- The release commit is made anywhere but the ship branch, or the ship merges before the RELEASE REVIEW is approved.
- The RELEASE REVIEW is presented as free-form chat text instead of an `AskUserQuestion` call, or its question omits the links to the two files.
- The text on `main` differs from the text approved at the review.
- Release Notes include a change not present in CHANGELOG.
- CHANGELOG omits a normalized change from Step 2.
- Marketing language appears in CHANGELOG.
- Roadmap/future language appears anywhere (except "Not in this release" — which describes deferrals, not promises).
- A breaking change is not under `#### Breaking`, or has no migration note.
- Step 0 found a breaking change and the review offered only a MINOR version.
- Empty surfaces are included in CHANGELOG (e.g. `### apps/storybook` with no bullets).
- The release version is a patch number (e.g. `[0.23.27]`). A release is MINOR (`[0.24.0]`) or MAJOR (`[1.0.0]`).
- `/st-release` publishes the Sanity `releaseNote`, or writes it by any tool that rewrites content. It creates a draft and stops.
- A tag is created before the merge and a green CI run on `main`.

If failure, output:

```
FAILURE REPORT
Rule violated: [exact rule]
Missing evidence: [what should be there]
Return to step: [0 / 1 / 2 / 3A / 3B / 3C]
```

---

## Conceptual Model (Do Not Violate)

| | |
|---|---|
| **Changelog** | Database transaction log |
| **Release Notes** | Dashboard summary |
| **Changelog answers** | What changed? |
| **Release Notes answer** | Why should anyone care? |

The ledger is infrastructure.
The narrative is communication.
Ledger always precedes narrative.

---

## Version Conventions (Sugartown)

- Format: SemVer `MAJOR.MINOR.PATCH` in Keep a Changelog brackets: `## [X.Y.Z] — YYYY-MM-DD`
- Do NOT use date-only versions in the CHANGELOG header.
- The Release Notes file header uses `vX.Y.Z` (with `v` prefix).
- Increment guidance:
  - `MINOR`: `/st-ship --release` when nothing in the release is breaking. `X.(Y+1).0`, aggregates all [Unreleased] changes into a single CHANGELOG entry with release notes. **There is no separate PATCH tier** — a per-epic patch bump was `/mini-release`'s job; retired 2026-08-19, SUG-100 S9. CHANGELOG lines accumulate in `[Unreleased]` until a release cuts them; nothing is versioned between releases.
  - `MAJOR`: `/st-ship --release` when the release holds a breaking change. `(X+1).0.0`.
- When uncertain whether a change is breaking, draft it as MAJOR and let the review decide.

### What counts as breaking

A change is breaking if it breaks something outside the change itself.

| Surface | Breaking (MAJOR) | Not breaking |
|---|---|---|
| URLs (`apps/web/src/App.jsx`, `apps/web/src/lib/contentTypes.js`) | A route or namespace removed or renamed with no redirect | A new route, or a rename that has a redirect |
| Sanity schema (`apps/studio/schemas/`) | A field or type removed or renamed, or a field's type changed, so stored content has to be migrated | An optional field or a new type; a removed field no document had filled in |
| Design tokens (`--st-*`) | A token that something uses, removed or renamed | A new token, a value change, an unused token removed |
| `@sugartown/design-system` | A component or prop removed or renamed | A new component, a new variant, an optional prop |
| MCP server tools (`packages/mcp-server`) | A tool removed or renamed, or its inputs changed | A new tool |
| Data other people read (`stats.json`) | A change to its structure, once anyone outside the repo reads it | New fields |

### Design system version

`packages/design-system/package.json` has its own version, separate from the site's (Bex,
2026-12-28). It started at 1.0.0 and moves only in a release that changed the package:

| Changed in the package since the last release | Bump |
|---|---|
| A breaking row above (component, prop or token) | MAJOR |
| A new component, variant, prop or token | MINOR |
| Anything else a user of the package could notice | PATCH |

Docs, stories and tests alone do not bump it.

### Release model

**One tier, 2026-08-19 — `/mini-release`'s PATCH tier retired under SUG-100 S9.** `/st-ship --release`
invokes this flow unchanged; it does not reimplement it.

| Command | Version bump | CHANGELOG | Release notes |
|---------|-------------|-----------|---------------|
| `/st-release` (via `/st-ship --release`), nothing breaking | MINOR (X.(Y+1).0) | Promotes `[Unreleased]` → `[X.(Y+1).0]`, resets `[Unreleased]` | Yes — derived from CHANGELOG |
| The same command, with a breaking change | MAJOR ((X+1).0.0) | The same, opening with `#### Breaking` | Yes, with a Breaking changes section |

**[Unreleased] is the accumulation buffer.** Mini-releases do not touch CHANGELOG.md. The `[Unreleased]` section is maintained by the AI as changes ship (via epic close-out and backlog cleanup steps). When `/st-release` runs, it reads [Unreleased] as its primary signal, promotes the content to a versioned entry, and resets [Unreleased] to an empty block.
