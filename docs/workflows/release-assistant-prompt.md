# PROMPT — Sugartown Release Assistant
**Version:** v10 (2026-12-13)
**Supersedes:** v9 (2026-11-06)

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

Paste this entire prompt into Claude Code at the start of a release session.

**The release process has one gate: the RELEASE REVIEW, after Step 3B.** Steps 0 to 3B run
without stopping and draft everything to scratch files outside the repo. The review shows the
version, the Step 1 and Step 2 lists and the commit plan, and links the drafted CHANGELOG entry
and Release Notes. Nothing is written to the repo, git or Sanity until it is approved. (#358:
none of the five gates this replaced was Tier 1, and everything they guarded is local.)

The review is an `AskUserQuestion` select list (`docs/conventions/human-gate-conventions.md`):
"Reviewed, write and commit it" / "Needs edits, I'll list them" / "Stop". `/st-release` has no
push gate.

---

## STEP 0 — COLLECT SIGNALS

**Primary source:** Read the `[Unreleased]` section of `CHANGELOG.md`. This section accumulates all changes from mini-releases since the last MINOR release. It is the AI-curated input for the next full release.

**Verification source:** Run git log and diff to confirm the [Unreleased] entries are complete and nothing was missed:

```bash
git log --oneline <lastMinorReleaseCommit>..HEAD
git diff --name-status <lastMinorReleaseCommit>..HEAD
```

**Find the last MINOR release commit directly:**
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

Output:
- The [Unreleased] section content as the primary signal
- Any changes found in git log that are missing from [Unreleased] (gaps to flag)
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

AI takes the human-approved Step 1 bullets and reduces them to:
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

**Version format:** Full releases are always MINOR bumps: `[X.(Y+1).0]` with date annotation.

- Current version: read from `package.json`. It will be at some patch level (e.g. `0.23.27`).
- Next full release version: increment MINOR, reset PATCH to 0 (e.g. `0.24.0`).
- Do NOT use the current patch version for the full release entry. Do NOT use date-only versions.

The new MINOR entry replaces the `[Unreleased]` section — it is the same content, now versioned and dated.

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
- Must label breaking changes explicitly under `#### Breaking` or with a `**Breaking:**` prefix.
- No marketing tone.
- No summarization beyond grouping by surface and change type.
- Supplementary blocks (canonical route tables, taxonomy surface tables, schema registry snapshots) are allowed after the bullet lists if they aid legibility — they are additive, not substitutes for bullets.

This is the permanent historical record.

**Draft it, don't write it.** Save the entry to `changelog-vX.(Y+1).0.md` in the session's
scratchpad (any folder outside the repo). `CHANGELOG.md` is not touched until the RELEASE REVIEW
is approved. Continue to Step 3B.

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
- Every issue or epic ID cited in the approved CHANGELOG entry appears in the list, as written there (`#n`, `ST-n` or `SUG-n`). Build it from the CHANGELOG entry, never from memory.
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

### ✅ RELEASE REVIEW — STOP (the only gate)

AI prints, in this order:

1. The version: `vX.Y.Z → vX.(Y+1).0`.
2. Gaps from Step 0 (git changes missing from `[Unreleased]`), or "none".
3. The Step 1 bullets and the Step 2 normalized list.
4. A link to each scratch draft: the CHANGELOG entry (3A) and the Release Notes (3B).
5. The commit plan:

```
Files to commit:
  CHANGELOG.md          ([Unreleased] → [X.(Y+1).0], empty [Unreleased] restored)
  RELEASE_NOTES.md      (updated to vX.(Y+1).0)
  docs/release-notes/RELEASE_NOTES_vX.(Y+1).0.md
  package.json          (X.Y.Z → X.(Y+1).0)
  apps/web/package.json (X.Y.Z → X.(Y+1).0)

Proposed commit message:
  docs: release vX.(Y+1).0 — [brief descriptor]
```

Then asks via `AskUserQuestion`. The question repeats both draft links:

```
Question: "Release vX.(Y+1).0: drafts at <changelog link> and <release notes link>. Write and commit it?"
Options:
  - "Reviewed, write and commit it"
  - "Needs edits, I'll list them"   (AI revises the drafts, then asks this again)
  - "Stop"                          (nothing written; the drafts stay in the scratchpad)
```

**AI must not write to the repo, commit, tag or touch Sanity until "Reviewed, write and commit
it" is selected.** A "Needs edits" that changes the CHANGELOG draft regenerates the Release Notes
from it before asking again (Artifact Hierarchy Rule).

---

### STEP 3C — Output Artifacts, Version Bump and Commit

On "Reviewed, write and commit it", AI writes to disk in this order, copying the approved drafts
verbatim:

1. Replace `[Unreleased]` in `CHANGELOG.md` with the approved entry, and restore an empty
   `[Unreleased]` above it
2. Archive existing `RELEASE_NOTES.md` → `docs/release-notes/RELEASE_NOTES_vPREV.md` (if not already archived)
3. Write `RELEASE_NOTES.md` (repo root) — current release only
4. Write `docs/release-notes/RELEASE_NOTES_vX.(Y+1).0.md` — permanent archive copy
5. Bump version in `package.json` (root) from `X.Y.Z` → `X.(Y+1).0`
6. Bump version in `apps/web/package.json` to `X.(Y+1).0`
7. Commit exactly the files in the commit plan, with the commit message shown in the review.
   No second confirmation: the review approved this commit.

**Release notes file convention:**
- `RELEASE_NOTES.md` (repo root) — always reflects the current MINOR release. Replaced on each full release.
- `docs/release-notes/RELEASE_NOTES_vX.Y.0.md` — permanent per-MINOR-version archive. Never modified after creation.
- Filename format: `RELEASE_NOTES_vMAJOR.MINOR.0.md` (e.g. `RELEASE_NOTES_v0.24.0.md`).

---

### STEP 3D — Tag the Release

Immediately after the Step 3C commit is created, tag it:

```bash
git tag -a vX.(Y+1).0 -m "Release vX.(Y+1).0"
```

No separate gate: tagging the commit the RELEASE REVIEW approved is the same action, not a new one.
The tag is annotated. `/st-ship` PHASE 3 step 3 pushes it with `git push origin <tag>` after the
ship's pull request merges, so the tag points at a commit already on `main` (#376).

**Stop at the commit and tag. Do not push either, and do not ask whether to.** They stay
local and ship with whatever `/st-ship` runs next, like any other close-out commit — pushing here
buys a second Netlify deploy for work the `/st-ship` that just ran already deployed (measured
2026-08-21, both billed; ST-103).

This is the end of `/st-release`'s own writes. The verify-before-release ordering is unchanged:
`/st-release` still runs only after `/st-ship` Phase 3 step 5 confirms CI succeeded.

**Milestone assignment and the GitHub Release are not done here.** `gh release create --help`
is explicit: a tag has to exist on GitHub before a release can be built from it, and this
commit and tag are local-only until a future `/st-ship` pushes them. Both happen in
`docs/ship-prompt.md` PHASE 3 step 8, triggered once the push actually lands them on origin.

### STEP 3E — Create the Sanity Draft

After the tag, create the release's `releaseNote` document in Sanity as a **draft**. This is
the last write `/st-release` makes. No separate gate: the text written is the Release Notes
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

After the RELEASE REVIEW is approved and Steps 3C to 3E have run, AI prints this checklist so the human can track what was produced:

```
━━━ RELEASE vX.(Y+1).0 COMPLETE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Artifacts:
  ✅  CHANGELOG.md — [X.(Y+1).0] entry written, [Unreleased] reset
  ✅  RELEASE_NOTES.md — updated to vX.(Y+1).0
  ✅  docs/release-notes/RELEASE_NOTES_vX.(Y+1).0.md — archived
  ✅  Committed: [commit hash] — local, ships with the next `/st-ship`
  ✅  Tagged: vX.(Y+1).0 — local, ships with the next `/st-ship`
       (milestone + GitHub Release happen later, in `/st-ship` PHASE 3 step 8)
  ✅  Sanity draft: releaseNote vX.(Y+1).0 created, unpublished. Open Studio > Release Note > Publish.

Version bumps confirmed:
  ✅  package.json → X.(Y+1).0
  ✅  apps/web/package.json → X.(Y+1).0

Release completeness (`pnpm check:release`):
  [paste its output. Outstanding steps are expected here: the tag, GitHub Release, milestone
   and published Sanity note finish in the next `/st-ship`.]

Validators run:
  [paste final validator output here or note "not run"]

Unshipped work logged:
  ✅  routed — issue IDs or owning docs listed, or "none"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Enforcement Rules (Hard Fail Conditions)

Fail if:
- AI writes to the repo, commits or tags before the RELEASE REVIEW is approved. (Scratch drafts outside the repo are expected.)
- The RELEASE REVIEW is presented as free-form chat text instead of an `AskUserQuestion` call, or its question omits the links to the drafts.
- What is written in Step 3C differs from the drafts approved at the review.
- Release Notes include a change not present in CHANGELOG.
- CHANGELOG omits a normalized change from Step 2.
- Marketing language appears in CHANGELOG.
- Roadmap/future language appears anywhere (except "Not in this release" — which describes deferrals, not promises).
- Breaking changes exist but are not explicitly labeled.
- Empty surfaces are included in CHANGELOG (e.g. `### apps/storybook` with no bullets).
- The full release version is a patch number (e.g. `[0.23.27]`) — full releases must always be MINOR (`[0.24.0]`).
- `/st-release` publishes the Sanity `releaseNote`, or writes it by any tool that rewrites content. It creates a draft and stops.
- `/st-release` attempts to create a GitHub milestone or GitHub Release itself. It cannot — the tag
  it just created is local — and must not try. That work belongs to `/st-ship` PHASE 3 step 8.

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
  - `MINOR`: `/st-ship --release` — always `X.(Y+1).0`, aggregates all [Unreleased] changes into a single CHANGELOG entry with release notes. **There is no separate PATCH tier** — a per-epic patch bump was `/mini-release`'s job; retired 2026-08-19, SUG-100 S9. CHANGELOG lines accumulate in `[Unreleased]` until a release cuts them; nothing is versioned between releases.
  - `MAJOR`: breaking schema changes, URL namespace changes, removed public APIs
- When uncertain, ask the human before generating.

### Release model

**One tier, 2026-08-19 — `/mini-release`'s PATCH tier retired under SUG-100 S9.** `/st-ship --release`
invokes this flow unchanged; it does not reimplement it.

| Command | Version bump | CHANGELOG | Release notes |
|---------|-------------|-----------|---------------|
| `/st-release` (via `/st-ship --release`) | MINOR (X.(Y+1).0) | Promotes `[Unreleased]` → `[X.(Y+1).0]`, resets `[Unreleased]` | Yes — derived from CHANGELOG |

**[Unreleased] is the accumulation buffer.** Mini-releases do not touch CHANGELOG.md. The `[Unreleased]` section is maintained by the AI as changes ship (via epic close-out and backlog cleanup steps). When `/st-release` runs, it reads [Unreleased] as its primary signal, promotes the content to a MINOR entry, and resets [Unreleased] to an empty block.
