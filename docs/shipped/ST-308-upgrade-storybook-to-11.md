---
**Epic:** ST-308 — Upgrade Storybook to 11
**Issue:** [#308](https://github.com/bex-sugartown/sugartown/issues/308)
**Status:** Done
**Priority:** 🟣 Medium
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** no
**Collaboration:** 9h 56m active across 6 days, 2026-12-03 to 2026-12-15 · 54 messages from Bex · measured 2026-12-15 by `pnpm collab:time 308`
---

# ST-308 — Upgrade Storybook to 11

Upgrade Storybook from 10.5.7 to 11. First, bring Vite, Vitest, TypeScript and the Chromatic CLI up to Storybook 11's minimum versions.

## Background

Storybook 11 was released around 2026-12-01 (a Bluesky post on the release blog says "out today" on that date; the pages give no release date). The repo runs 10.5.7 (`apps/storybook/package.json`, read 2026-12-03). Four installed tools are below Storybook 11's minimums, which come from the [migration guide](https://storybook.js.org/docs/11/releases/migration-guide):

| Tool | Installed (2026-12-03) | Storybook 11 minimum | Where |
|---|---|---|---|
| Vite | `^5.0.11` | 6.3 | `apps/storybook` (`apps/web` is already on Vite 7) |
| Vitest, `@vitest/browser`, `@vitest/coverage-v8` | `~3.2.4` | 4.0, for `@storybook/addon-vitest` | `apps/storybook` |
| TypeScript | `^5.3.3` | 5.9 (6.x is allowed; 7 is not supported for docgen) | root, `apps/storybook`, `packages/design-system` |
| Chromatic CLI | `^16.2.0` | 18.13.1, for TurboSnap with Vite | `apps/storybook` (`scripts/chromatic.sh` runs `--only-changed`) |

Node is 25.3 locally, above the 22.12 minimum. React needs 18 or later, which both copies meet.

The motivation is the features listed in [What's new in Storybook 11](https://storybook.js.org/blog/whats-new/storybook-11): server-side docgen from TypeScript types, official agent skills and a headless `storybook tools` command, typed CSF 4 story factories, and smaller packages (a 29% figure that is the vendor's claim). None is urgent. Medium priority and the phase split let 11.x get a few patch releases before Phase 2 runs.

Chromatic credits ran out as of 2026-12-03 and renew about 2026-12-13 (Bex, 2026-12-03: "won't reset for 10 days"). Phase 1 needs no snapshots; Phase 2 does. **Updated 2026-12-13 (Bex):** the billing period resets on 2026-12-14, time of day unknown. Phase 2 waits until the new period is confirmed started on the Chromatic usage page, not just until the date passes.

## Objective

After this epic, Storybook runs on 11.x, and its tools meet the Storybook 11 minimums. The local a11y suite (addon-vitest, light and dark projects) passes. Chromatic TurboSnap still runs. Props tables for the design-system primitives and the web components are at least as complete as on 10.5.7. The layer touched is tooling and Storybook config only: `package.json` files, the lockfile, `apps/storybook/.storybook/*`, `apps/storybook/vitest.config.ts`, and `apps/storybook/scripts/chromatic.sh`. Out of scope are Sanity schema, GROQ, app routes, `apps/web` runtime code, and site CSS.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] Bump Vite in `apps/storybook` from 5 to 6.3 or later. Confirm the `viteFinal` single-React aliases and dedupe in `.storybook/main.ts` still resolve one React copy. Layer: tooling.
- [ ] Bump Vitest, `@vitest/browser` and `@vitest/coverage-v8` to 4.x. Update `vitest.config.ts` for any Vitest 4 API changes. Layer: tooling.
- [ ] Bump TypeScript to 5.9 in the root, `apps/storybook` and `packages/design-system`, and fix any new type errors. Layer: tooling.
- [ ] Bump the Chromatic CLI to 18.13.1 or later, and confirm `chromatic.sh` flags are still accepted (`--only-changed`, `--exit-zero-on-changes`, `--build-script-name`). Layer: tooling.
- [ ] Run `npx storybook@latest upgrade` and accept the automigrations: `storySort` moves to main `storySorts`, and `addons.setConfig({ sidebar })` moves to `layout`/`ui`. Remove `legacyRootApi` and `legacyDecoratorFileOrder` if present. Layer: Storybook config.
- [ ] Check the docgen props tables. The 43 `.tsx` design-system primitives should gain types from server-side docgen. The 56 `.jsx` web components have no TypeScript types and no `propTypes`, and builder docgen (`react-docgen`) is deprecated, so record which tables thin out and decide how to handle each. Layer: Storybook.
- [ ] Confirm the DOM-inserted dotted separator above the Docs root group in `.storybook/manager.ts` still renders, since standalone MDX page wrapping changed in 11. Layer: Storybook config.
- [ ] Run one Chromatic build and get it approved by a human before pushing to `origin/main`. Layer: Storybook.

## Phases

| Phase | Scope items | Ships | Gate |
|---|---|---|---|
| 1 — Prerequisites on 10.5.7 | Vite, Vitest, TypeScript, Chromatic CLI bumps | Merged to `main` when local checks pass. No Chromatic snapshots needed | none |
| 2 — Storybook 11 | upgrade and automigrations, docgen check, manager separator, Chromatic run | Merged to `main` after the Chromatic run is approved | **Blocked on the Chromatic billing period reset (2026-12-14) being confirmed started**, and on 11.x having at least one patch release beyond 11.0.0 |

## Acceptance Criteria

- [ ] `apps/storybook` resolves Vite 6.3 or later, Vitest 4.x and TypeScript 5.9 or later (check with `pnpm --filter storybook ls vite vitest typescript`).
- [ ] The addon-vitest a11y suite passes locally for both theme projects, with no new allowlist entries.
- [ ] `pnpm --filter storybook storybook:build` succeeds on 10.5.7 at the end of Phase 1, and on 11.x at the end of Phase 2.
- [ ] Every play function that passed on 10.5.7 still passes on 11.x.
- [ ] The browser console shows one React version in the Storybook preview (still 19 via the `apps/web` alias; #237 tracks that separately).
- [ ] `chromatic.sh` completes a TurboSnap run with CLI 18.13.1 or later, and a human approves the diffs.
- [ ] The docgen check records each `.jsx` component whose props table lost rows, with the decision for each, in this doc.
- [ ] The Docs separator in the sidebar renders on 11.x (screenshot in the close-out review).

## Human QA Walkthrough — example local pages

Not applicable — no shared CSS, token, or multi-page component changes. The rendered surface is Storybook only; the Chromatic run covers its regression.

## Technical notes

- **Content Write Gate:** does not fire. No Sanity content.
- **Schema changes:** none.
- **Phase 0 visual spec gate:** does not fire. The only rendered surface is Storybook, and no new visual format is introduced.
- **Chromatic (close-out step 4):** Phase 2 changes the interface around every story, so the push to `origin/main` needs one human-approved Chromatic pass. That pass cannot be deferred while credits are at zero, which is why Phase 2 is gated.
- **Already checked on 2026-12-03:** no story reads `argTypes` from the story context, which now throws an error. `.storybook/vitest.setup.ts` uses `inject` and does not call `setProjectAnnotations`, which Storybook 11 forbids in setup files.
- **Activation audits:**
  - Read the Vitest 4 migration notes against `apps/storybook/vitest.config.ts` (browser provider, `projects`, `provide`).
  - Read the Chromatic CLI 17 and 18 changelogs against the flags in `apps/storybook/scripts/chromatic.sh`.
  - Read `.storybook/preview.ts` for `parameters.viewport`, `globalTypes` defaults and `parameters.options.storySort`, all of which move in 11.
  - Read the GitHub `MIGRATION.md` for 10.x to 11.0 in full. The 2026-12-03 read covered the docs-site guide only.
  - Check that the Storybook 11 agent skills do not collide with the `st-` skill names before accepting the `skills` automigration.
- **Upstream dependencies:** none for Phase 1. Phase 2 is blocked on Chromatic credits.

## Model & Mode [REQUIRED]

`/model sonnet`. This is a dependency upgrade driven by documented automigrations and version tables. It needs no architecture decisions.

## Non-Goals

- **Migrating stories to CSF 4 factories.** The automigration is optional; do it in a separate epic if wanted.
- **Moving `apps/storybook` to React 19.** #237 owns that.
- **Bumping Vite in `apps/web`.** It is already on Vite 7.
- **Adding `propTypes` or TypeScript types to the `.jsx` web components.** If the docgen check shows a real loss, file it as a follow-up.

## Close-out review

Collaboration: 9h 56m active across 6 days, 2026-12-03 to 2026-12-15 · 54 messages from Bex · measured 2026-12-15 by `pnpm collab:time 308`.

Code review: `Reviewed: code-review medium 6e3335c0^..HEAD; found 4, fixed 2, declined 2` (d5b8c14b). Declined: (1) story-level `globals.viewport` locks the Viewport toolbar on the Table, ArchivePage, ConsentBanner, ContentsStrip and Sidebar width stories. That is intended, since each story exists to show one width; ST-373 S2 revisits it. (2) Three stories render at 320px locally while Chromatic captures 375px. This predates #308 and is ST-373 S2's scope.

Commits: 9ff9c6cf, 53030797, 86a7e96e, 623cd693 (Phase 1); 3c04560d, c397fc68, d5b8c14b (Phase 2); a00f9f7f (changelog).

### Acceptance criteria

- [x] Vite 6.3+, Vitest 4.x and TypeScript 5.9+: `pnpm --filter storybook ls vite vitest typescript` prints vite 7.3.3, vitest 4.0.18, typescript 5.9.3 (2026-12-15).
- [x] The a11y suite passes on both theme projects with no new allowlist entries: `pnpm test:a11y` 216 files, 996 tests, on four runs after the upgrade. One run in between had 22 files fail to load with no test failing, right after `preview.ts` changed; it did not recur.
- [x] `storybook:build` succeeds on 10.5.7 at the end of Phase 1 (commit bodies of 9ff9c6cf and 53030797) and on 11.0.6 (2026-12-15, after c397fc68).
- [x] Every play function still passes: same 996 tests as on 10.5.7 after #353.
- [x] Route smoke (close-out step 1b): `pnpm test:smoke` 90 passed (2026-12-15, after d5b8c14b).
- [x] One React version in the preview: the only React module the preview loads is Vite's pre-bundled `sb-vite/deps/react.js`, whose `version` reads 19.2.4 (checked in-browser on `storybook dev`, 6007).
- [x] Chromatic: build 132, through `chromatic.sh` with CLI 18.13.1, 100 snapshots, 1 visual change, approved by Bex 2026-12-15.
- [x] Docgen check on `.jsx` components: 17 `.jsx` story files have a Docs page. 13 render a props table that lists every destructured prop (spot-checked against source: DrawerNav 8 of 8, ContentList 6 of 6, StatCard 12, TaxonomyChips 6). The other 4 show no table because there is nothing to list: PreviewBanner takes no props, and 3 page stories set no `component`. No table thinned out, so no follow-up is needed. The tables carry no types and mark every prop without a default as required. That is unchanged from 10.x and covered by the Non-Goal on `propTypes`.
- [x] Docs separator: it did **not** render correctly on 11. The sidebar is virtualised, so the inserted `<hr>` landed above whichever root was last in view. Fixed in c397fc68 with a `::before` rule on the Docs row. Checked in-browser: computed style is a 1px dotted border, and a screenshot shows it directly above Docs. The screenshot was not committed: `docs/` holds no images for this epic, and the fix commit records the check.

### What didn't work

- `storybook upgrade` wrote Storybook agent skills into `.claude/skills/`, `AGENTS.md`, `.agents/` and a section of `CLAUDE.md`. It also re-resolved unrelated dependencies, `@sanity/client` 7.15 to 7.22 among them. Both were caught in the diff before commit and reverted; the lockfile was regenerated from HEAD.
- The custom viewport map sat under `viewports`, a key Storybook 11 does not read, so `wide` and `mobile` did not resolve. Found in-browser (ArchivePage at 320px), not by the build or tests.
- I closed #308 at first without close-out steps 1b, 1c, 5c and 6, treating it as a bare chore issue although it has an epic doc. The miss surfaced while filing ST-373, and all four steps were then run.

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Evaluate Storybook's agent skills against `.claude/rules/storybook.md` | workflow-docs | #372 |
| Controls, viewport source, sidebar test runner, coverage HTML, Visual Tests addon | implementation | #373 (ST-373) |
| Re-test whether the #362 eager `DocsRenderer` workaround is still needed on 11 | implementation | declined: Docs render with it in place. The `preview.ts` comment already asks for a re-test at each upgrade, and removing it is optional cleanup |
| The `sidebar` option of `addons.setConfig` was to move to `layout`/`ui` | implementation | declined: `API_SidebarOptions.showRoots` is still in the 11.0.6 types with no deprecation note, and the automigration did not flag it |

### Friction line

`storybook upgrade` writes outside its lane (rule files, an unrelated runtime dependency), and I closed the issue before the epic close-out steps. Both were caught by me before a push, not by Bex.

## Post-ship checks

- [ ] CI Chromatic job on the push to main passes against build 132's baselines (Node 20.19 in CI; the upgrade was only built on Node 25 locally): `gh run list --workflow ci.yml --branch main --limit 1`, then read the Chromatic job.
- [ ] CI `storybook-a11y` job passes on Storybook 11 under Node 20.19: same run.

## Related

- **GitHub:** [#308](https://github.com/bex-sugartown/sugartown/issues/308)
- **Related issue:** [#237](https://github.com/bex-sugartown/sugartown/issues/237), Storybook renders under React 18 while the site runs React 19
- **Prior epic:** `docs/shipped/SUG-161-storybook-testing-infrastructure.md` (addon-vitest and the a11y gate)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
