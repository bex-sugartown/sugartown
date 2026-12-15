---
**Epic:** ST-373 — Close the real gaps in the Storybook guide checklist
**Issue:** [#373](https://github.com/bex-sugartown/sugartown/issues/373)
**Status:** Backlog
**Priority:** 🟣 Medium
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** no
---

# ST-373 — Close the real gaps in the Storybook guide checklist

Storybook 11's onboarding Guide lists 8 open items. Most are already done in the repo and only count UI clicks. This epic closes the 4 that are real gaps and decides on the Chromatic Visual Tests addon.

## Background

Storybook 11 (#308, 2026-12-15) shows a "Guide" checklist in the sidebar. On 2026-12-15 it read 53% complete, with 8 items open under Development and Testing. A read of the repo the same day sorted them:

| Guide item | State in repo (2026-12-15) | Real gap? |
|---|---|---|
| Change a story with Controls | 67 of 100 story files under `packages/design-system/src` and `apps/web/src` have `args` or `argTypes` | Yes: 33 files have no Controls |
| Check responsiveness with Viewports | Custom viewports in `preview.ts` `parameters.viewport.options` (fixed in #308); Chromatic widths set per story with `chromatic.viewports` | Partly: the two lists are separate |
| Test your components | `@storybook/addon-vitest` installed; CI job `storybook-a11y` runs `test:coverage` | Unknown: the sidebar Run tests button is unchecked against the per-theme Vitest projects (`vitest.config.ts`, `.storybook/vitest.setup.ts`) |
| Run accessibility tests | `a11y.test: 'error'` with `AXE_TAGS`, run in both themes, in CI | No. Done |
| Install Visual Tests addon | `@chromatic-com/storybook` not installed | Decision: local runs spend free-plan snapshots |
| Run visual tests | Locked behind the addon | Follows the addon decision |
| Generate a coverage report | `test:coverage` writes `json-summary` only (`vitest.config.ts` `coverage.reporter`) | Partly: no HTML report to open |
| Automate tests in CI | `ci.yml`: `storybook-a11y` and Chromatic jobs | No. Done |

The guide tracks whether someone clicked through each feature in the UI, not whether the repo has it, so it is not the scope. The scope is the table's "Yes" and "Partly" rows.

## Objective

After this epic, every design-system and app story that takes props has Controls, the Storybook viewport list and the Chromatic capture widths come from one source, the sidebar Run tests button is known to work (or is documented as unsupported with the reason), `pnpm test:coverage` also writes an HTML report, and the Visual Tests addon is installed or declined with a recorded reason. Layers: Storybook config (`apps/storybook/.storybook/`, `vitest.config.ts`), story files, and CI only if a coverage artifact is added. No Sanity schema, GROQ, site React code or content.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] **S1 Controls coverage** — layer: Storybook stories. Classify all 33 story files without `args` or `argTypes`. Each one gets Controls, or is recorded as having no props to control (pure layout docs, Foundations pages, render-only composites). The classification table goes in this doc before any edit (`.claude/rules/epics.md` item 5).
- [ ] **S2 One viewport source** — layer: Storybook config. Derive `chromatic.viewports` and the `preview.ts` viewport options from one list, or move to Chromatic modes keyed on the viewport globals. Snapshot count per full build must not rise above 100 (#353).
- [ ] **S3 Sidebar test runner** — layer: Storybook config. Run tests from the Storybook 11 sidebar (Run tests, with Accessibility and Coverage toggles) on `storybook dev`. Record whether it honours both theme projects. Fix the config if it does not, or document the limit in `.claude/rules/storybook.md` (Rule File Write Gate).
- [ ] **S4 HTML coverage report** — layer: tooling. Add an `html` reporter alongside `json-summary` in `vitest.config.ts`, keep `scripts/coverage-summary.mjs` working, and gitignore the output.
- [ ] **S5 Visual Tests addon decision** — layer: Storybook config. Weigh `@chromatic-com/storybook` against the free plan: what one local run costs in snapshots, whether TurboSnap limits it, and what stops accidental runs. Install it with a guard, or decline it with the reason recorded in `docs/conventions/chromatic-conventions.md` (Rule File Write Gate).
- [ ] **S6 Control types audit** — layer: Storybook stories. Classify every explicit `text` and `object` control (63 and 18 on 2026-12-15, `grep -ohE "control: *(\{ *type: *)?'[a-z-]+'"` across `*.stories.*`), plus the inferred controls on untyped `.jsx` components. Each is kept with a reason, or changed: a fixed value set becomes `select`/`radio`, a flag becomes `boolean`, a colour becomes `color`, a date becomes `date`, and an object with a few settings that matter is split into separate story args mapped in the story's `render`. Known cases: Swatch `color`, MetadataCard `publishedAt`, Preheader `backgroundColor` inside `preheader`, and the object props on Card, MetadataCard, Header, ContentCard, CardBuilderSection and FilterBar. The classification table goes in this doc before any edit (`.claude/rules/epics.md` item 5).

## Phases

| Phase | Scope | Ships | Gate |
|---|---|---|---|
| 1 | S4, S3 | HTML coverage report; sidebar test runner verified or documented | none |
| 2 | S1, S6 | Controls on every story file that has props, each of the right type | none |
| 3 | S2 | One viewport source | Chromatic build approved (Tier 1), only if a capture width changes |
| 4 | S5 | Visual Tests addon installed or declined | Rule File Write Gate if `chromatic-conventions.md` changes |

## Acceptance Criteria

- [ ] S1: a table in this doc lists all 33 files, each marked "Controls added" or "no props, with the reason". `pnpm test:a11y` passes with the same file count.
- [ ] S2: one list feeds both the viewport toolbar and the Chromatic widths. `pnpm --filter storybook audit:snapshots` reports ≤ 100 snapshots per full build.
- [ ] S3: a Run tests click in `storybook dev` passes on both themes, or the limit is written in `.claude/rules/storybook.md` with the diff approved.
- [ ] S4: `pnpm --filter storybook test:coverage` writes `apps/storybook/coverage/index.html`, `coverage-summary.mjs` still prints its table, and `git status` stays clean after a run.
- [ ] S5: either `@chromatic-com/storybook` is in `apps/storybook/package.json` with a guard that a test shows working, or `chromatic-conventions.md` records the decline and why.
- [ ] S6: a table in this doc lists every `text` and `object` control and each inferred `.jsx` control that was reviewed, marked "kept, with the reason" or "changed to X". A Controls panel check in `storybook dev` on one changed story per kind. `pnpm test:a11y` passes with the same file count.
- [ ] No snapshotted story changes look unless a Chromatic build is approved by Bex.

## Human QA Walkthrough — example local pages

Not applicable — no shared CSS, token, or multi-page component changes. Every change is Storybook config, story files or tooling, and nothing renders on the site.

## Technical notes

- **Content Write Gate:** does not fire. No Sanity content.
- **Schema changes:** none.
- **Upstream dependencies:** #308 (Storybook 11) is Done, so nothing blocks this. #372 (Storybook agent skills) touches the same rule file, `.claude/rules/storybook.md`. If both are active at once, sequence the edits to that file.
- **Activation audits:**
  - S1: list the 33 files with `find packages/design-system/src apps/web/src -name '*.stories.*' | xargs grep -LE 'argTypes|^\s*args:'`, then read each one's component props.
  - S2: read `chromatic.viewports` uses with `grep -rn "chromatic: { viewports" packages apps/web/src`, plus `apps/storybook/snapshot-allowlist.json`. Each allowlisted extra (ConsentBanner at 375px) must keep its width.
  - S3: read `apps/storybook/vitest.config.ts` and `.storybook/vitest.setup.ts`. The theme comes from `__STORYBOOK_A11Y_THEME__` per Vitest project.
  - S5: read the Chromatic billing page for this period's used snapshots before any trial run. The free plan has no overage (`project_chromatic_free_plan` memory).
- **Chromatic:** any phase that changes a snapshotted story or a capture width needs one human-approved build (CLAUDE.md close-out step 4).

## Model & Mode [REQUIRED]

`/model sonnet`. These are config and story edits with a clear stopping point for each item. S5 is a judgment call, but a small one, and it ends in a written decision.

## Non-Goals

- Marking guide items complete or removing the Guide from the sidebar. It is per-browser UI state, not repo state.
- New stories for components that have none. #353 covered coverage of components; this epic only adds or corrects Controls on existing stories.
- Component prop API changes. S6 changes how a story exposes a prop, never the prop itself; a prop that should be an enum in the component goes to its own issue.
- Raising the snapshot budget. The 100-per-build ceiling from #353 stands (CLAUDE.md §Building a mechanism, rule 2).
- Storybook's agent skills. That is #372.

## Related

- **GitHub:** [#373](https://github.com/bex-sugartown/sugartown/issues/373)
- **Related issues:** #308 (Storybook 11), #353 (snapshot budget), #372 (Storybook agent skills), #50 (a11y gate)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
