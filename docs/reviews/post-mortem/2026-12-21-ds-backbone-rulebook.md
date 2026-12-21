# Post-mortem: the DS backbone, a strict rulebook for use, implementation and documentation (2026-12-21)

Scope: v0.43.0 (2026-12-16) and v0.44.0 (2026-12-20), 119 commits since v0.43.0. Trigger: while aligning archive headers, the glossary categories were found using the badge-with-dot chip after the team had decided badges are static; Storybook did not say which was right. Evidence: #361, #398, #399, #400, #413 to #421, #424 to #428, #430; prior post-mortem `2026-12-19-ds-storybook-duplication.md`. Version: Minimal + Surgical. Audience: Bex and the sessions she directs.

## 1. Expected

A design system where three questions have one written answer each, and a check that fails when code disagrees:

1. **Use:** which component, which variant, for which job (a badge labels, a tag selects).
2. **Implementation:** what props exist, which combinations are legal, what a change touches.
3. **Documentation:** which Storybook entries a component has, in what order, and what each shows.

"Just fix this" to a session should change one thing, because the contract says what else must not move.

## 2. What we got

In five days (2026-12-16 to 2026-12-20): 28 issues labelled Design System, 18 commits in the Chip folder, and the Chip API reshaped six times in sequence: `variant="status"` alias removed (#398), `featured` removed (#399), `colorHex` and tinted surfaces removed (#415), `variant="filter"` added (#361), `pill` renamed `chip` (#425), `dotStyle` added (#424). The Storybook rulebook arrived in four rule-file commits after the work it describes (#413, #424, #416, #428). Two weeks earlier nothing said a badge is static, so five hand-built status badges, three one-primitive wrapper components with stories, and a glossary filter in the wrong chip type all shipped and passed review.

## 3. Gaps

| # | Gap | Evidence | Category |
|---|---|---|---|
| B1 | **Meaning lives in prose or in one story, not in the type or a check.** "A badge is static" was a Storybook paragraph until #361 made a linked badge a type error. Every other primitive has no such guard | `git grep -c "Guidelines" -- '*.stories.*'` finds 5 of 104 story files; only `ChipDocs.tsx` exists as a helper (`ls packages/storybook-docs/src`) | Prompt / spec gap, component abstraction gap |
| B2 | **The component API is decided one call-site fix at a time.** No step names the whole target API before the first change, so one component was redesigned six times | `git log v0.43.0..HEAD --oneline -- packages/design-system/src/components/Chip` lists 18 commits; the six changes above | Process gap |
| B3 | **A rule is written, and nothing checks it.** #428 made `Default` mandatory and first; nothing enforces it | 45 of 96 component story files have no `export const Default` (loop over `git ls-files '*.stories.*'`, excluding `.storybook/stories`); `Default`-first order is unchecked; 1 file (`SeoHead.stories.jsx`) has no Snapshot | Process gap, tooling drift |
| B4 | **Two rule files describe story structure and conflict.** `docs/conventions/storybook-section-rules.md` (2026-06-07) names stories by usage context (`"Archive — Articles"`, `"Entity — Person Folio"`, lines 104 to 108) and says "Show ALL named exports" (line 111); `.claude/rules/storybook.md` says a story shows a variant or state and never a place of use. Its "Snapshot always last" line (110) and its file structure (270 to 273, Guidelines after Snapshot) agree with the new order, so that is not a conflict (corrected 2026-12-21 after reading the whole file; the first draft of this row said it was) | `sed -n 100,115p` and `sed -n 259,274p` of the old file; `grep -c Snapshot` gives 7, 12 and 0 across the three files | Process gap (one fact, two places, nothing checking they agree: friction pattern of 2026-09-01) |
| B5 | **Audits found the drift, gates did not.** #400 (audit) and Bex looking at Storybook found what no check had | prior post-mortem gap D1 to D6; this round's trigger | Process gap |
| B6 | **Usage documentation covers one component.** A session choosing between Chip, Tag-like wrappers and SegmentedControl has a rulebook only for Chip | `packages/storybook-docs/src/ChipDocs.tsx` is the only per-component docs helper; 43 DS component folders | Prompt / spec gap |
| B7 | **No call-site inventory before a change.** A session told to fix a chip could not list every place it renders; the audit (#424 vspec) built that list by hand, once, for Chip only | `grep -rn "<Chip" apps packages` has to be re-run by hand per component; no `pnpm` command | Tooling gap |
| B8 | **The brief to the session carries no contract.** "Just go fix this" has no target API, no call-site list, no evidence standard, so a fix passed its own check and broke a neighbour | 28 DS issues in 6 days; #414 changed two visuals as a `chore` and skipped review (prior post-mortem D7) | Prompt / spec gap |
| B9 | **Deprecated API has no owner or removal date.** Still open from the last round | #418 (Open); 7 of 9 `@deprecated` lines name no issue | Process gap |

## 4. Assumptions: proven or unproven

| Claim a fix rests on | Proof | State |
|---|---|---|
| A validator can parse story files for `export const Default` and its position | the loop used for B3 ran over 96 files; `validate:story-titles` already reads meta titles the same way | proven for presence; order unproven until written |
| Types can stop an illegal Chip combination | #361: a status badge given `href` is a TypeScript error (`pnpm tsc`, changelog line for #361) | proven for Chip, unproven as a pattern for the other 42 components |
| `sugartown_get_component` can serve a contract to a session | the tool exists (`packages/mcp-server/src/index.ts` line 62); what it reads is not checked here | unproven: read its source before the contract fix is specced |
| A per-component contract file is cheaper than the registry row it replaces | none | unproven: the PRD must size it against `docs/conventions/component-registry.md` (210 lines, 47 rows) |
| Retiring `storybook-section-rules.md` loses nothing | read end to end 2026-12-21: it is the content spec for the Guidelines story (14 sections, locked column rules) and is not duplicated anywhere | disproved: keep the file, remove only its story-naming and ordering rules (#433) |

## 5. System improvements

The framework is four layers. Each recommendation fills one layer; the PRD (fix 1) ties them together.

| Layer | Question it answers | Single source | Enforced by |
|---|---|---|---|
| Contract | What is this component, and what is it not? | one contract per component | types and `validate:contracts` (fix 3) |
| Change protocol | What may a session change, in what order? | `.claude/rules/react.md` §DS change protocol (fix 4) | usage inventory command (fix 5) |
| Story set | What Storybook entries does it have? | `.claude/rules/storybook.md` only (fix 2) | `validate:story-structure` (fix 3) |
| Brief | What does Bex hand a session? | one short template (fix 6) | the epic or issue template |

| # | Fix | Where it lives | Priority | Status |
|---|---|---|---|---|
| 1 | **PRD: DS backbone.** Defines the four layers, the contract's fields (meaning, use-for, not-for, variants, states, forbidden combinations, call-site count), the order to roll it out (Chip, then Button, IconButton, Card, SegmentedControl), and the kill criteria. Written with `/st-prd-writer`; the unproven rows in section 4 are its first Phase 0 questions | new brief in `docs/briefs/design-system/` | must-have | filed #432 (In Progress) |
| 2 | **One source for story structure.** Keep `storybook-section-rules.md` as the content spec of the Guidelines story, delete its story-naming, "show all exports" and ordering rules, and point it at `.claude/rules/storybook.md`, which wins on conflict. Rule-file diff first | `.claude/rules/storybook.md`, `docs/conventions/storybook-section-rules.md`, `docs/conventions/usage-doc-style-guide.md` | must-have | filed #433 (In Progress) |
| 3 | **`validate:story-structure`.** Fails when a component story file has no `Default`, `Default` is not the first export, there is no Snapshot, or a Components entry has no Guidelines or a subtitle. Starts as a count with an allowlist (like `variant-css-allowlist.json`) so 45 old files do not block commits; the allowlist shrinks by owner issue. Name the reader (pre-commit and CI), a kill criterion, and today's count | new `scripts/` validator, `.husky`, `ci.yml` | must-have | filed #434 (Backlog) |
| 4 | **DS change protocol.** Before changing a primitive's props, variants or meaning: (a) run the usage inventory, (b) write the whole target API in the issue, with every removal and rename in one list, (c) make illegal states a type error, (d) change all call sites in one PR with a before and after computed-style table. A session that finds a second API change mid-way stops and amends the list. Rule-file diff first | `.claude/rules/react.md` (new section), pointer in `CLAUDE.md` §Atomic Reuse Gate | must-have | filed #435 (In Progress) |
| 5 | **`pnpm ds:usage <Component>`.** Lists every render site (apps, DS, stories) with the props passed, including multi-line JSX (the 2026-12-19 friction line), so fix 4 step (a) is a command. Reader: the change protocol and the epic Pre-Execution gate | new `scripts/` command | must-have | filed #436 (In Progress) |
| 6 | **Brief template for DS work.** A 10-line template for Bex to paste: component, intended meaning, what must not change, the usage command's output, evidence expected. Goes where `/st-new-epic` and `/st-new-tool` already ask for scope | `docs/epic-template.md` section or new `docs/conventions/ds-change-brief.md` | nice-to-have | filed #437 (Backlog) |
| 7 | **Usage docs beyond Chip.** Guidelines with a use-for and not-for table for each Components entry, in priority order from the call-site counts. Starts after fix 1 fixes the contract's shape | `packages/storybook-docs/src/`, story files | nice-to-have | filed #438 (Backlog) |
| 8 | **Blog post seed.** This doc is the source: the DS rules arrived after the work they govern, six API changes in five days, the second-copy rule file. Draft with `/st-write-blog` once the framework has run on a second component | local draft in `docs/drafts/` | nice-to-have | filed #439 (Backlog) |

## 6. How should it have happened?

| Step | Artifact |
|---|---|
| 1. Someone notices a use that looks wrong (glossary chips) | a bare issue stating the meaning ("badges are static") |
| 2. The session runs the usage inventory | `pnpm ds:usage Chip`: every render site and its props (fix 5) |
| 3. One target API is written before any edit | the issue lists all removals, renames and additions; Bex signs it once (fix 4) |
| 4. The contract is updated first | Chip's contract: meaning, use-for, not-for, forbidden combinations (fix 1, 7) |
| 5. Types make illegal combinations errors | `tsc` fails on a linked badge (#361 pattern) |
| 6. Stories follow the template | `Default`, variants, Snapshot, Guidelines, in that order; the validator agrees (fix 3) |
| 7. All call sites change in one PR | before and after computed styles for each (fix 4) |
| 8. Close-out | friction line, registry regenerated, `validate:story-structure` count down |

## 7. What will each new check find today?

| Check | Command | Count today | Owner of clearing it |
|---|---|---|---|
| Component story files with no `Default` | `for f in $(git ls-files '*.stories.*'); do case $f in *.storybook/stories*) continue;; esac; grep -qE '^export const Default\b' $f \|\| echo $f; done \| wc -l` | 45 of 96 | the fix-3 issue files the clearing issue (17 are DS-package components) |
| Story file with no Snapshot | same loop, `grep -q Snapshot` | 1 (`SeoHead.stories.jsx`) | the fix-3 issue |
| Components entry with no Guidelines | `grep -L 'Guidelines' $(git ls-files 'packages/design-system/src/components/*/*.stories.*')` | not measured: run when fix 3 is specced | the fix-7 issue |
| `@deprecated` names an issue | `git grep -nE '@deprecated' -- packages/design-system/src apps/web/src \| grep -vE '#[0-9]+\|SUG-\|ST-'` | 7 of 9 | #418 |
| Story naming by usage context in the old rule file | `grep -nE '"(Archive|Entity) — ' docs/conventions/storybook-section-rules.md` | 2 examples (lines 106, 107) plus the naming-table row | #433 |

## 8. Is each hand-off in scope?

| Hand-off | Checked | Result |
|---|---|---|
| #418 (`@deprecated` names an issue) | opened 2026-12-21; its scope covers `packages/design-system/src` and `apps/web/src`, 7 of 9 lines | in scope; fix 4 adds only the sentence "a removal goes through the change protocol" and needs nothing from #418 |
| #395 (hero in detail stories), #371, #392 | not routed here | out of scope; no change |

## 9. Where does each rule live?

| Rule | Source file | Copies or quotes |
|---|---|---|
| Story entries and order | `.claude/rules/storybook.md` | `docs/conventions/storybook-section-rules.md` (stale copy, fix 2), `docs/conventions/chromatic-conventions.md` (Snapshot, 14 mentions), `.claude/agents/design-reviewer.md` |
| Component meaning and legal combinations (contract) | per-component contract (fix 1); today `ChipDocs.tsx` and Chip's story prose | `docs/conventions/component-registry.md` rows |
| Change protocol | `.claude/rules/react.md` (fix 4) | `CLAUDE.md` pointer |
| Registry story column | `docs/conventions/component-registry.md`, checked by `validate:registry-stories` | `component-registry.json` |
| Brief template | fix 6 | `/st-new-epic`, `/st-new-tool` |

## Friction line

I counted story coverage with a shell loop that printed grep warnings into the count and ran it twice; build the count from a file list first, then loop.
