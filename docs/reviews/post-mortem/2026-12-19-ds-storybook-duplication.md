# Post-mortem: duplicate components and stories in the DS and Storybook (2026-12-19)

Scope: how components and patterns that match an existing variant got their own component, CSS and story, and which rules or checks stop it. Evidence: #398, #399, #400, #413, #414 (all 2026-12-19). Version: Minimal + Surgical.

## 1. Expected

A new look that matches an existing component variant is a prop on that component, and its case is shown in that component's existing story. A reviewer or a check says so before the duplicate is written.

## 2. What we got

Five hand-built status badges, three web components that only rendered Chip, three stories for those three, a dead prop still passed by six callers, two story files in the wrong category, and a hand-kept registry with wrong rows. Every one was found by an audit (#400) or by Bex asking, not by a gate.

## 3. Gaps

| # | Gap | Evidence | Category |
|---|---|---|---|
| D1 | The reuse audit is a written answer that nothing measures, and it fires on "new surface" or "new class", not on restyling a primitive | At merge-base `334ee452`, 23 badge- or pill-named classes sat outside Chip in 12 files, five of them hand-built status badges (#398): `git grep -nE '^\.[A-Za-z]*([Bb]adge\|[Pp]ill)' 334ee452 -- '*.module.css'` | Process gap, component abstraction gap |
| D2 | A component that is only a primitive with fixed props still gets its own story | DraftBadge, VersionBadge, TaxonomyChips each had a story and a Chromatic frame while rendering only Chip (#414). `storybook.md` says "one story per variant" and never says a variant needs no file | Prompt / spec gap |
| D3 | A wrapper has no test for when it is legitimate | DraftBadge keeps a preview-mode gate (logic); VersionBadge was a kind-to-props map (data); TaxonomyChips had one live caller. `react.md` §Variant-first rule covers visual variants only | Prompt / spec gap |
| D4 | Story placement had no rule until #413 and has no check | 3 stories still titled `Legacy/` on this branch (ContentBlock, ThemeToggle, Tile) | Process gap, tooling drift |
| D5 | Dead API stays with no removal date | `featured` was a no-op since ST-150 and six callers still passed it until #399; `variant="status"` alias until #398. 7 of 9 `@deprecated` lines in `packages/design-system/src` and `apps/web/src` name no issue: `git grep -nE '@deprecated' \| grep -vE '#[0-9]+\|SUG-\|ST-'` | Process gap |
| D6 | The component registry is hand-kept and wrong, so a session checking "does this exist?" reads false rows | 11 rows in `docs/conventions/component-registry.md` disagreed with the files: 9 said "no story" where a story file exists (ContentList, DrawerNav, ContentsStrip, CwvSnapshot, TrustReportSection, GlossaryTermAnnotation, PreviewBanner, SeoHead, LetterSectionHeader), and RecentContentSection and MobileNav listed stories that do not exist; `scripts/registry-build.js` scans the DS layers into JSON and does not write the web-component rows | Process gap (breaks "a register is generated or it does not exist", CLAUDE.md §Building a mechanism) |
| D7 | Review of component reuse runs at close-out, and not at all on `chore` issues | `design-reviewer` item 3 checks reuse only at the visual QA gate; #399 and #414 skipped code review as `chore` and #414 changed two visuals | Process gap |

## 4. Assumptions proven or unproven

| Claim a fix rests on | Proof | State |
|---|---|---|
| `Chip variant="badge" status="draft"` already renders the pink ring dot | `.dot-draft` in `Chip.module.css` line 293; #414 | proven |
| A name-based CSS check would have found the five hand-built badges | the `git grep` above at `334ee452` lists CwvSnapshot, SchemaERD, SitemapPage, VersionBadge, Card `.statusBadge` | proven |
| The same check is quiet enough to keep | 10 files still match today, most legitimate (SegmentedControl `.pill`, `.draftBadgeSlot`, `.cwvTileBadge` wrappers) | proven noisy: needs an allowlist |
| A regex can read every story's meta title | 107 files, 0 without a meta, found by running the validator (#420); an unanchored `export default` matched example text in StoryTemplate, fixed by anchoring to line start | proven |
| `registry-build.js` can emit the web-component rows | it scans the DS layers only | not used: #421 checks the existing rows instead |
| The pre-commit hook can run one more validator | `validate-snapshots` runs there today | proven |

## 5. System improvements

| # | Fix | Where it lives | Priority | Status |
|---|---|---|---|---|
| 1 | **Variant test.** A component whose output is one DS primitive with fixed props gets no story file: add the case to the primitive's existing `Snapshot`. A web wrapper keeps a story only for logic the primitive's story cannot show (gating, data shaping) | update `.claude/rules/storybook.md` §Storybook coverage requirement; one-line pointer in `react.md` §Variant-first rule | must-have | filed #416 (Backlog) |
| 2 | **Widen the Component choice gate** to fire on "a new file or CSS class that renders or restyles an existing primitive", not only on new surfaces; the audit goes in the commit message as a candidate table, and a class that sets a primitive's job (badge, chip, pill, card surface) is answered by a prop | update `.claude/rules/react.md` §Component choice gate and `.claude/rules/css-layout.md` §CSS class pre-implementation reuse audit | must-have | done (#419) |
| 3 | `validate:story-titles`: every story's meta title starts with one of the six categories | new `scripts/` validator, pre-commit and CI | must-have | done (#420, branch `chore/420-story-titles`) |
| 4 | `validate:variant-css`: fail on a new `*badge*`, `*pill*` or `*chip*` class outside Chip unless it is in an allowlist with a reason | new `scripts/` validator, pre-commit and CI | nice-to-have | filed #417 (Backlog) |
| 5 | Derive the registry's story column from the files, or fail when a row disagrees with them | extend `scripts/registry-build.js` or a validator; the rows are in `docs/conventions/component-registry.md` | must-have | done (#421, branch `chore/421-registry-stories`) |
| 6 | Every `@deprecated` names a removal issue (`@deprecated #N`), checked by a validator | new check beside #3, reuse its script | nice-to-have | filed #418 (Backlog) |

## 6. How should it have happened?

| Step | Artifact |
|---|---|
| 1. A session wants a badge, label or wrapper | the Component choice gate fires on "restyles a primitive" and writes the candidate table in the commit message (fix 2) |
| 2. The registry answers "does this exist?" | a registry row that is generated, so it is true (fix 5) |
| 3. The look matches a variant, so it becomes a prop on Chip and a case in Chip's `Snapshot` | no new file, no new story (fix 1) |
| 4. A wrapper stays only for logic | the variant test names the logic in the PR (fix 1) |
| 5. A story lands outside the six categories | pre-commit fails (fix 3) |
| 6. A prop is deprecated | `@deprecated #N` names the issue that removes it (fix 6) |
| 7. Close-out | friction line records any duplicate a gate missed |

## 7. What will each new check find today?

| Check | Command | Count today | Owner of clearing it |
|---|---|---|---|
| Story titles (fix 3) | `git grep -hoE "title: '(Legacy\|Layout)/[A-Za-z]+'" -- '*.stories.*'` | 3 on the pre-#413 tree (`Legacy/ContentBlock`, `Legacy/ThemeToggle`, `Legacy/Tile`); 0 on #413's tree (107 files) | #413, branch `chore/413-storybook-categories`, not merged; #420 stacks on it |
| Variant CSS (fix 4) | `git grep -cE '^\.[A-Za-z]*([Bb]adge\|[Pp]ill)' -- '*.module.css'` minus Chip | 10 files; SegmentedControl's 7 are the component's own | the fix-4 issue triages each into allowlist or a Chip change |
| Registry story column (fix 5) | loop over `⚠️ no story` rows, test for `<Name>.stories.*` | 11 wrong rows before, 0 after | #421 (done) |
| `@deprecated` names an issue (fix 6) | the `git grep` in D5 | 7 of 9 lines | the fix-6 issue |

## 8. Is each hand-off in scope?

Fix 3 hands its 3 findings to #413. #413's body says it moves Tile, ThemeToggle and deletes ContentBlock; the three titles clear when it merges. No other fix routes to an existing issue.

## 9. Where does each rule live?

| Rule | Source file | Copies or quotes |
|---|---|---|
| Story categories and placement | `.claude/rules/storybook.md` §Sidebar categories | `docs/conventions/chromatic-conventions.md`; `docs/conventions/storybook-section-rules.md` line 281 gives `[Category]/[ComponentName]`, the same shape (checked 2026-12-19, no change needed) |
| One story per variant, variant test | `.claude/rules/storybook.md` | none yet |
| Component choice gate, variant-first | `.claude/rules/react.md` | `CLAUDE.md` §Atomic Reuse Gate (pointer); `.claude/agents/design-reviewer.md` item 3 quotes it |
| CSS reuse audit | `.claude/rules/css-layout.md` | `CLAUDE.md` §Atomic Reuse Gate (pointer) |
| Registry rows | `docs/conventions/component-registry.md` | `component-registry.json` from `pnpm registry:build` |

## Friction line

I answered "colour presets are unused" from a single-line grep that missed multi-line JSX props; check both forms before claiming zero callers.
