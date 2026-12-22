# Chromatic VRT Conventions

How Sugartown manages Chromatic snapshot budget on the free tier.

---

## Budget context

The free Chromatic plan provides ~5,000 Chrome snapshots per billing cycle. At ~450 stories, each full run consumes the entire monthly budget in roughly 11 runs (~1 week of active development). Three levers reduce this:

1. **TurboSnap** — snapshots only stories affected by the diff
2. **Skip gate** — skips Chromatic entirely for non-visual commits
3. **Story discipline** — caps stories per component; excludes docs stories from snapshotting

---

## 1. TurboSnap (`--only-changed`)

Enabled by default in `apps/storybook/scripts/chromatic.sh`.

TurboSnap traces the component dependency graph from the git diff. Only stories whose dependency chain includes a changed file are re-snapshotted. A push touching 2 components typically captures 20–40 snapshots instead of 450.

**First run on a new branch is always a full run** — TurboSnap needs a baseline. Subsequent runs on the same branch are incremental.

**TurboSnap bail reasons** (shown in the Chromatic dashboard CSV as `TurboSnap Bail Reason`):
- `package.json changed` — full run; dependency tree may have shifted
- `storybook config changed` — full run; story registration may have changed
- `no git history` — full run; baseline unavailable

When TurboSnap bails, a full run is correct behaviour — don't fight it.

---

## 2. Skip gate

The `scripts/chromatic.sh` runner diffs the changed files before invoking Chromatic. If all changed files fall into non-visual paths, it exits early with a log message and 0 snapshot cost.

| Where it runs | Compared against |
|---|---|
| CI, push to `main` | the push's `before` SHA, passed as `CHROMATIC_DIFF_BASE` (#324) |
| CI, pull request | `origin/main` |
| Locally (`/st-ship` pre-flight) | `origin/main`, else `HEAD~1` |
| `CHROMATIC_DIFF_BASE` set but not a commit | no comparison: VRT runs |

`CHROMATIC_DRY_RUN=1` prints the decision and stops before calling Chromatic.

**Known gap:** if a visual push's Chromatic run fails and the next push is docs-only, the next run skips. The change is snapshotted on the next visual push, when TurboSnap compares against Chromatic's last build.

**Non-visual paths (always skipped):**

| Path pattern | Why skipped |
|---|---|
| `apps/studio/**` | Sanity CMS schema — no Storybook story renders schema |
| `apps/contentful-poc/**` | Next.js POC app — separate deploy, not in Storybook |
| `docs/**` | Markdown documentation |
| `.claude/**` | Claude Code session files |
| `apps/web/src/generated/**` | CI-produced stats files |
| `apps/web/scripts/**` | Build/validate scripts |
| `*.md` | Any markdown file |

**Then the story import trace (#353):** a changed script file (`.js`, `.jsx`, `.ts`, `.tsx`) left after the path filter is visual only if a story imports it, directly or through what it imports (`apps/storybook/scripts/story-reach.mjs`). A page component such as `GovernancePage.jsx` or `App.jsx` is skipped this way, and so is a file in `apps/web/src/lib/` that no story reaches (`filterModel.js`). A `lib/` helper a component renders through (`routes.js`, `formatDate.js`) runs VRT (#367). If the trace fails, every changed file counts as visual.

**Always visual (trigger Chromatic):**

- Any `*.css` file, including page CSS a story imports
- Any `*.stories.*` file
- `apps/storybook/.storybook/**` and any `*.config.*` file
- `tokens/**`
- Any other non-script file outside the skipped paths (JSON, images, lockfiles)
- A script file in `apps/web/src/components/**`, `apps/web/src/design-system/**` or `packages/design-system/src/**` that a story imports

If a push mixes visual and non-visual files, Chromatic runs (TurboSnap then narrows what's snapshotted).

---

## 3. Snapshots are opt-in

**Every story is off by default.** `apps/storybook/.storybook/preview.ts` sets `chromatic: { disableSnapshot: true }` (#353, 2026-12-14). Before that, 380 of 392 stories were captured on every build.

**Each story file with visual output turns on exactly one story:** its `Snapshot (Chromatic)` story, which renders every variant and state together. To build it from the file's own stories, use `export const Snapshot = snapshotStory(meta, { Default, Disabled })` from `@sugartown/storybook-docs`; it sets the opt-in.

```ts
export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (/* every variant × state, stacked */),
}
```

| Story | Snapshotted? |
|---|---|
| `Snapshot (Chromatic)` | Yes, one per file |
| Per-variant stories | No; they stay for Controls and docs |
| Docs, prose and audit stories (`Docs/*`, Guidelines) | No. A story file with no snapshotted story is listed under `"none"` in `apps/storybook/snapshot-allowlist.json` with a reason |
| Foundations (Colors, Icons, Typefaces) | Yes, through their own `Snapshot (Chromatic)` story, so token changes are still caught |
| A layout the Snapshot frame cannot show (full-page, a viewport) | Yes, only if listed in `apps/storybook/snapshot-allowlist.json` with a reason |

**Never set `disableSnapshot: false` on a meta.** It turns on every story in the file.

**Check:** `pnpm validate:snapshots` fails when a file turns on more than one story, or turns one on at meta level, unless the allowlist names it. `pnpm --filter storybook audit:snapshots` prints snapshots per file from a built Storybook (run `pnpm --filter storybook storybook:build` first).

---

## 4. Stories = variants. Props = everything else.

**One story per named visual variant.** Button has three variants (Primary, Secondary, Tertiary) — three stories. That is the ceiling, not the floor. States (disabled, loading), sizes, icon positions, edge cases, and content variations are explored through the Controls panel on any story — not through additional story exports.

**Dark mode is the theme toolbar, not a story.** Switch to `dark-pink-moon` in the Storybook theme dropdown. Do not add a `DarkMode` story export.

**`+ Snapshot (Chromatic)`** — a single catch-all story that renders all variant × state combinations in one frame. It is the file's only snapshotted story (§3). Named `Snapshot (Chromatic)` by convention.

| What you need to show | How to show it |
|---|---|
| Named visual variants (Primary, Secondary…) | One story per variant |
| States: disabled, loading, error | Controls panel — `disabled: true` toggle |
| Sizes | Controls panel — `size` select |
| Icon start/end | Controls panel — `icon` / `iconAfter` / `iconPosition` selects |
| Long label edge case | Controls panel — `children` text input |
| All states at once for VRT | `Snapshot (Chromatic)` story |
| Dark mode | Theme toolbar — `dark-pink-moon` |

**Icon controls** — when a component accepts a React node for an icon slot, expose it as a select with a named mapping to 5 common Lucide icons (`ArrowRight`, `Check`, `X`, `ExternalLink`, `Plus`) plus `none`. This keeps the control serialisable and lets reviewers test icon combinations without separate stories:

```ts
icon: {
  control: { type: 'select' },
  options: ['none', 'ArrowRight', 'Check', 'X', 'ExternalLink', 'Plus'],
  mapping: {
    none: undefined,
    ArrowRight: <ArrowRight size={14} aria-hidden />,
    // …
  },
}
```

**Story count audit** (SUG-191 Phase 4, completed by SUG-192 — closed 2026-07-01):

| File | Before | Now | Status |
|---|---|---|---|
| `Chip.stories.tsx` | 11 | 5 | ✅ Done — SUG-191 |
| `Media.stories.tsx` | 11 | 4 | ✅ Done — SUG-191 |
| `Grid.stories.tsx` | 10 | 3 | ✅ Done — SUG-191 |
| `DescriptionList.stories.tsx` | 9 | 2 | ✅ Done — SUG-191 |
| `CodeBlock.stories.tsx` | 13 | 3 | ✅ Done — SUG-191 |
| `Button.stories.tsx` | 12 | 4 | ✅ Done — SUG-191 |
| `Avatar.stories.tsx` | 11 | 4 | ✅ Done — SUG-191 |
| `Hero.stories.tsx` | 9 | 3 | ✅ Done — SUG-191 |
| `PageSidebar.stories.tsx` | 9 | 2 | ✅ Done — SUG-191 |
| `SidebarNav.stories.tsx` | 8 | 2 | ✅ Done — SUG-191 |
| `apps/web/src/design-system/components/callout/Callout.stories.tsx` | 7 | 3 | ✅ Done — SUG-192 |
| `apps/web/src/components/StatCard.stories.jsx` | 4 | 1 | ✅ Done — SUG-192 |
| `packages/design-system/src/components/ScoreRing/ScoreRing.stories.tsx` | 7 | 2 | ✅ Done — SUG-192 |
| `packages/design-system/src/components/FilterBar/FilterBar.stories.tsx` | 5 | 2 | ✅ Done — SUG-192 |
| `apps/web/src/design-system/components/accordion/Accordion.stories.tsx` | 5 | 2 | ✅ Done — SUG-192 |
| `apps/web/src/components/PageSections.stories.tsx` | 11 | 9 | ✅ Done — SUG-192 (one story per section *type*, not per variant — see note below) |
| **Total (16 files, SUG-191 + SUG-192)** | **142** | **51** | **−91 stories (−64.1%)** |

**PageSections is the one file that legitimately sits above 3.** It's a section-builder registry, not a single component with visual variants — each story documents a distinct section *type* (Hero, Text, CTA, Callout, Accordion, StatCard, Mermaid, CardBuilder), so one story per type plus one combined `Snapshot (Chromatic)` is the correct shape, not a violation of the rule above. Don't flag it in a future audit pass.

**Naming trap found during SUG-192** — three of the six original audit rows named the wrong file, because a differently-named or deprecated component shared the visual name:
- "Tile (StatCard)" → the *actual* live pattern is `apps/web/src/components/StatCard.stories.jsx`. `apps/web/src/design-system/components/tile/Tile.stories.tsx` is a **deprecated, unrelated** component (`Patterns/Tile`, see SUG-149) — still at 7 stories, intentionally out of scope, not a lingering violation.
- "ScoreRing" and "FilterBar" — both rows originally pointed at `apps/web/src/design-system/components/{score-ring,FilterBar}/`, which have no `.stories.tsx` at all (that's the web-adapter directory). The real story files live in `packages/design-system/src/components/`.

Before auditing a component's story count, confirm the path actually resolves and renders in Storybook — don't trust a prior audit's file reference without checking.

Chromatic VRT was not re-run to confirm these reductions produce clean diffs (credits constraint at SUG-192 close-out) — every change was verified manually in Storybook instead. See `docs/shipped/SUG-192-chromatic-story-count-audit-remainder.md` for the full before/after breakdown and the pending-Chromatic note. Full narrative for both epics: `docs/shipped/SUG-191-chromatic-snapshot-budget-optimisation.md`, `docs/shipped/SUG-192-chromatic-story-count-audit-remainder.md`.

---

## 5. Visual Tests addon: do not install

**Do not install `@chromatic-com/storybook`.** (#373, 2026-12-20)

- The addon starts Chromatic builds from the Storybook sidebar. Each build spends snapshots from the free plan, which has no overage (Budget context above).
- Those builds run outside `apps/storybook/scripts/chromatic.sh`, so they skip the skip gate (section 2) and the human approval step.
- TurboSnap limits a build to changed stories, but a first build or a config change snapshots everything (96 per full build, `pnpm --filter storybook audit:snapshots`).
- To see a visual diff, run `/st-chromatic`. It goes through the script.
- Revisit if the plan moves off the free tier. The Storybook Guide items "Install Visual Tests addon" and "Run visual tests" stay unchecked by design.

---

## Push cadence

Chromatic runs once per `git push` to `main`. The EOD-only push convention (established in session rules) is the single most effective budget lever — 3 pushes/day at 450 snapshots each burns the monthly budget in 4 days.

**Rule:** hold all commits locally during the day. One push at EOD. Chromatic runs once.

---

## Where the script lives

`apps/storybook/scripts/chromatic.sh` — the authoritative runner. Edit this file to adjust skip-gate paths or Chromatic flags. Do not put Chromatic flags directly in `package.json`.
