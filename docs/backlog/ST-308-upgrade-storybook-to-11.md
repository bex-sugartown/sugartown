---
**Epic:** ST-308 — Upgrade Storybook to 11
**Issue:** [#308](https://github.com/bex-sugartown/sugartown/issues/308)
**Status:** Backlog
**Priority:** 🟣 Medium
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** no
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

## Related

- **GitHub:** [#308](https://github.com/bex-sugartown/sugartown/issues/308)
- **Related issue:** [#237](https://github.com/bex-sugartown/sugartown/issues/237), Storybook renders under React 18 while the site runs React 19
- **Prior epic:** `docs/shipped/SUG-161-storybook-testing-infrastructure.md` (addon-vitest and the a11y gate)
- **Epic template:** `docs/epic-template.md` — complete Doc Type Coverage, Query Layer Checklist, Schema Enum Audit, and Files to Modify at activation time
