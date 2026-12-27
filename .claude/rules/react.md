---
paths:
  - "apps/web/src/**/*.jsx"
  - "apps/web/src/**/*.js"
  - "apps/web/src/**/*.tsx"
  - "packages/design-system/**/*.tsx"
---
# React, routing and new JSX surfaces

Loads when a session reads app or design-system component code. Moved verbatim from `CLAUDE.md` on 2026-09-04 (ST-112); rule-file edits go through the Instruction & Rule File Write Gate exactly as `CLAUDE.md` does.

### React hooks — Outlet context pre-flight

Before adding `useOutletContext()`, `useContext()`, or any new hook to a component that already has conditional early returns (`if (loading) return`, `if (notFound) return`, template guards, etc.):

1. **Scan the component for all early returns** — list them.
2. **Confirm all hook calls appear before the first early return** — hooks must be called unconditionally on every render.
3. If the hook's _logic_ depends on data that isn't available yet (e.g. `leadHero` before the page loads), put the guard inside the hook's callback or effect — not around the hook call itself.

A hooks-order violation renders a blank page with a cryptic "change in order of Hooks" warning. The fix is always to move the hook up.

## URL Authority Rule (blocking)

All internal URLs must be built via `getCanonicalPath({ docType, slug })` from `apps/web/src/lib/routes.js`. This applies everywhere — components, pages, config maps, and constants.

**Specifically prohibited:**
- Hard-coded path strings like `'/ai-ethics'` or `'/contact'` outside of `routes.js`
- A `LEGAL_LINKS`, `NAV_LINKS`, or similar constant array inside a component file that contains path strings
- Any `to="..."` or `href="..."` with a literal path that isn't derived from `getCanonicalPath()` or a registered route constant

**The only exception:** redirects in `App.jsx` that explicitly map legacy routes (e.g. `/blog → /articles`). These are route definitions, not link targets.

A utility link set (e.g. the footer legal row) registers its paths as named constants in `routes.js` and imports them, rather than defining them inline.

### Component choice gate (blocking — fires before any new JSX surface)

Run this audit **before writing any JSX or CSS** when any of these is true:

- A new block, container, or layout surface is needed.
- A new component file would render or restyle an existing DS primitive (a badge, chip, pill, or card surface).
- A new CSS class would set the look a primitive already owns (the background, border, colour or type of a badge, chip or card).

For the last two the answer is usually a prop on the primitive. Write the candidate table in the commit message, one row per candidate. (#398: five hand-built status badges sat beside `Chip variant="badge"`; #414: three components only rendered Chip.)

1. **Name the candidate existing components.** List every DS or app-level component that could plausibly render this content — Card, Callout, StatTile, Ledger, blockquote, etc. If the content is prose/text, explicitly check Callout and blockquote before inventing a new container.
2. **State why each candidate doesn't fit** (or why it does). One sentence per candidate. If a candidate covers 80%+ of the use case, extend it — do not fork: a prop for a look, a slot for content, or a source adapter (a function that maps the new data onto the pattern's model) for a new data source.
3. **State the layer, the slots and the name.** Layer: a primitive owns look and holds no content knowledge; a pattern fills a primitive's slots; an adapter maps data and draws nothing. Slots: name each and what fills it. Name: what it does, never a content type or a layout. (#472: Card, a primitive, had `status`, `tools` and `kpiLink`; BuilderCard was a second pattern where an adapter was enough.)
4. **If no existing component fits**, stop — this triggers the Phase 0 hard-stop (`CLAUDE.md` §Phase 0 visual spec gate). Produce the vspec there; don't restate that process here.

**The gate is not optional for "small" blocks.** A coloured callout container, a stat grid wrapper, a challenge summary card all require the audit. Novelty of the visual format decides whether it fires, not size.

**Variant-first rule (hard stop):** A visual variation of an existing DS primitive is ALWAYS a prop on that primitive — never a new component. "Same component, different header color" is `tone="subdued"`, not `<RoadmapTable>`. "Same component, different label position" is `captionSide="bottom"`, not `<LabeledTable>`. If you find yourself writing a new component that renders an `<table>` (or any other primitive's root element), stop. Define the prop on the DS primitive, then compose from it. A component that wraps or reimplements a primitive without extending it is a fork.

**A collection shown as rows is the DS `List`, in a spec and in code.** Each row opens one item: a label, a title and a date, with `columnHeads` naming the columns. Never hand-build the `<ul>`. If a row needs something List lacks, add a List prop. Exceptions: the A to Z layouts (`/tags`, `/glossary`), `/sitemap`, and small lists inside a page (sidebar, footer, chips, sources). (#396 and #397 were each drawn first with a different row style.)

**A wrapper that only renders one primitive with fixed props is a fork too.** It needs no component file and no story: the call site passes the props, and the case is a row in the primitive's `Snapshot`. A wrapper stays only for logic the primitive does not have (gating, data shaping), with the three-line file header and no story of its own. Test, header and story rule: `.claude/rules/storybook.md` §The variant test.

**When you remove a component, search the page stylesheets for leftover copies of its look** (`git grep` its class names and its main declaration in `apps/web/src/**/*.css`), and delete the ones nothing reads. (#482: an unused copy of LetterSectionHeader sat in `TaxonomyArchivePage.module.css`.)

Example audit (correct):
```
New block: challenge summary
Candidates checked:
- Callout (aside): covers prose + left accent. Missing: label + coloured bg. → 80% fit — extend via prop.
- Card: covers bg + border. Missing: left accent, no title slot. → 60% fit.
Decision: Extend Callout with a label prop, or use it as-is and add label via SectionLabel above.
Vspec: not required — extending existing component.
```

### DS change protocol (blocking: before changing a DS primitive's props, variants or meaning)

**Before the first edit, run `pnpm ds:usage <Component>` and write the whole target API in the issue.** One list holds every prop, variant or default that is added, renamed or removed. (Chip's API changed six times in five days: #398, #399, #415, #361, #425, #424, each fixing the call sites of the one before.)

1. Run `pnpm ds:usage <Component>` and paste the render-site count and prop table into the issue.
2. Write the target API: the props and variants after the change, each removal and rename on the same list. When features move from a primitive into a pattern, also set the pattern's prop ceiling: fewer than the primitive had (#472: Card 31 to 12, ContentCard 3). A change that alters what a visitor sees also needs the Phase 0 vspec (`CLAUDE.md` §Phase 0 visual spec gate).
3. Make an illegal combination a type error, not a sentence in a doc (#361: a status badge given `href` fails `tsc`).
4. Change every call site in the same PR. The PR body lists before and after computed styles for each distinct call site: one per variant, size and surface the component appears in (#415 measured 41 chips across the Chip and Card stories, in both themes).
5. If a second API change turns up midway, stop, amend the list in the issue, then continue. Do not ship it as a follow-up commit.

A deprecation names its removal issue (`@deprecated #N`).
