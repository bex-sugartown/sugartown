---
paths:
  - "apps/storybook/**"
  - "packages/storybook-docs/**"
  - "**/*.stories.*"
  - "packages/design-system/**"
---
# Storybook and DS documentation

Loads when a session reads Storybook config, stories, or the DS documentation helpers. Moved verbatim from `CLAUDE.md` on 2026-09-04 (ST-112); rule-file edits go through the Instruction & Rule File Write Gate exactly as `CLAUDE.md` does.

## Sidebar categories

**Every story title starts with one of six categories.** Place a story by its job, not by the package its source lives in.

| Category | Holds |
|---|---|
| Foundations | tokens, colours, typography, icons, layout primitives |
| Components | base components: question 4 of the variant test below (Chip, Button, Card, Form fields) |
| Patterns | content adapters and patterns: questions 3 and 5 of the variant test below (ContentCard, Pagination, StatTileSection) |
| Regions | Header, Footer, Hero, Preheader, ConsentBanner |
| Pages | page templates |
| Docs | Welcome, Contributing, Contracts, Story Template |

There is no `Legacy/` category. Delete a deprecated component or file it under its job. (#400, #413)

## Story pages: what each one shows

**A story page shows one variant of a component, or one state of it. It never shows an implementation.** An implementation is a place the component is used: the project chips on Ledger, the category filter on `/glossary`. Those are shown by the consuming component's own stories. (ST-424: Chip's entries followed the file's history and mixed variants, modifiers and a project-chip row.)

**The sidebar entries under a component are, in this order:**

| Entry | Shows |
|---|---|
| Docs | the autodocs page: props table and Controls, with the Default story as its one live example |
| Default | the component's single implementation, driven by Controls so any prop combination can be tried (Chip: `Default`) |
| one entry per variant | that variant in every state it has (for Chip: `Tag`, `Badge`) |
| Snapshot (Chromatic) | the Default instance, then every variant and state once, one row per story case |
| Contract | the component's `<Name>.contract.md` rendered by `ContractPage` (`@sugartown/storybook-docs`): meaning, use for, not for, variants, states, forbidden combinations, props. Edit the contract file, never the story. Every component with a contract file has this entry (#432) |
| Guidelines | the usage doc, for what the contract does not hold |

**A variant changes what the component is** (Chip `tag` and `badge`). **A state or modifier changes how one variant looks** (static or selectable, selected, inverse, colour dot). A state or modifier is a labelled section inside its variant's story, never its own sidebar entry.

**A new variant gets a new story. A new state or modifier gets a new section in an existing story.** Add the section to the variant's story, then to the Snapshot (below).

**The content of the `Guidelines` story** (its 14 sections, column rules and Do/Don't format) is specified in `docs/conventions/storybook-section-rules.md`. This file decides which entries a component has and how they are named and ordered, and wins where the two disagree. (#433)

### The Default story

**Every component has a `Default` story: one instance of the component whose props are all set from Controls.** It is the example autodocs shows on the Docs page, so a reader can change any prop and see the result. It is not a variant (below). Source: `docs/conventions/storybook-section-rules.md` section 02 (Live Preview: the first story in the file is the one shown). Without a Default first, the Docs page opens on whatever story comes first, such as a lineup that the Controls cannot change (Chip, ST-424).

| Rule | Detail |
|---|---|
| Position | The first story export in the file. Autodocs takes the first story as its primary story. |
| Content | `args` only, with no `render` function and no sections. The component renders from `args`, so the Controls act on it. |
| Starting args | The smallest working instance: the label or children, the most common variant, the default size. Chip: `{ label: 'Chip', variant: 'tag', size: 'md' }`. |
| Controls | Every control shows a visible result when it changes: §Which props get a control, below. |
| Subtitle | "Default, one {component} driven by the Controls: ..." naming the props to try. |
| Snapshot | One row labelled "Default", before the variant rows. |
| Layout | `layout: 'centered'`. |

A component with no variants still has Default, and Default is then its only story before Snapshot and Guidelines.

### Which props get a control

**A Controls panel holds only choices that change what the reader sees: no raw object editors, and no text box for a value that changes nothing.** This covers every story, not only Default. Set it in `argTypes` with the helpers from `@sugartown/storybook-docs`. (#515)

| Kind of prop | Control | How |
|---|---|---|
| A closed set of values | Dropdown or radio listing them all | `options` |
| Text, numbers, booleans that show | Text box, number, toggle | Storybook's own default |
| Lists and data objects | Dropdown of named examples | `examples({ 'Three links': [...] }, 'description')`; the starting arg is `example('Three links')` |
| Icons and other content slots | Dropdown of named examples, icons taken from production code | the same (Chip: AlignLeft, ListFilter, Check, X, ChevronDown) |
| Functions (`onChange`, `onBlur`, `onClose`) | None; the call is logged in the Actions panel | `noControl('description')`, and `fn()` in `args` |
| `className`, `style`, `id`, `name`, `aria-*` | None; the row stays in the props table with its description | `noControl('description')` |

A list or object prop that Default does not need gets `noControl` with a description, and its own story shows it.

### The variant test: when a component gets no story file

**Ask these five questions in order. The first yes decides whether a component gets a Storybook entry, and where.** (#414 and #482 removed nine entries that failed it.)

| # | Question | Tier | Entry |
|---|---|---|---|
| 1 | Does it draw nothing? (SeoHead) | Behaviour only | None |
| 2 | Is what it draws one instance of a base component, with only fixed props, behaviour or placement added? (ThemeToggle, ContentsStrip, MediaLabel) | Base component + logic | None. A look the base component's stories lack is added there, as a section and a Snapshot row. With no logic, delete the component and pass the props at the call site |
| 3 | Does it map content data onto one base component, with output that differs by content type? (ContentCard, ContentList) | Content adapter | Patterns, for the mapping only |
| 4 | Does it have its own look and do one job that is the same wherever it is put? (Chip, Card, Drawer) If an existing base component already does that job, it is a variant of that one (`react.md` §Component choice gate, variant-first rule) | Base component | Components |
| 5 | Does it arrange parts, or its own markup, to do a page's job or show one kind of content? (Pagination, StatTileSection, KnowledgeGraph) | Pattern | Patterns |

A base component may contain others through slots or props (Card holds Chips) and is still a base component. Do not decide by counting the components inside.

**A layout or variant is a section in its component's story, never its own sidebar entry.** (#472: CardListing was an entry for `variant="listing"`.)

**A component with no entry still says what it does and what checks it.** When a tier 1 or 2 component is created or next edited, its source file starts with three lines: `Renders:` (the base component, or nothing), `Adds:` (the logic), `Checked by:` (the test, or the title of the parent story).

State which question decided it in the commit message that adds or removes the component.

### Story subtitles

**A story's subtitle, the doc comment above its export, is one sentence that starts with the variant or state it shows.** Write "Badge, static and selectable: ..." and not "Used for the project chips". It names props and looks, never a page or a consumer. Check the subtitle against the story after any rename.

### Snapshot parity

**The Snapshot (Chromatic) story has one row per story case, labelled with the story's own words, and no case appears twice under two labels.** Add the row in the same commit as the case. A row with no story, or a story with no row, is a defect. Before closing a story change, list the row labels and the story sections side by side and confirm they match.

### Adding a component or variant

1. List the component's variants (props that change what it is) and the states each has. Write them in the epic doc or the commit message before any story file changes.
2. Apply the variant test (above). If the component gets an entry, create the `Default` story first, then one story per variant. Put each state or modifier in it as a labelled section.
3. Write each story's subtitle.
4. Add the Snapshot (Chromatic) story with one row per case, in the same order as the stories.
5. Update the registry row (`docs/conventions/component-registry.md`) and run `pnpm validate:snapshots`, `pnpm validate:story-titles` and `pnpm validate:registry-stories`.

## DS Documentation Authoring — Pre-Authoring Gates (blocking)

Full rules and rationale: `docs/conventions/usage-doc-style-guide.md`.

### Gate 1 — API stability (hard stop)

Before writing any section of a Guidelines helper or usage doc beyond Overview:

- Is the component's prop API frozen for this release cycle? No pending renames, no deprecated props without confirmed replacements, no open decisions about adding or removing props?

If **no**: write the Overview section only. Mark detail sections `<!-- PENDING: API not frozen -->`. Do not write Usage Guidelines, Accessibility, or Token sections until the API is stable.

A doc written during an API redesign will contradict itself within the same session. See SUG-152 Chip docs failure.

### Gate 2 — Template lock (hard stop before any content)

Before writing content for a component doc, present a structure table and wait for explicit sign-off:

| Section | Applicable? | Scope (one sentence) |
|---------|-------------|----------------------|
| Overview | Yes | … |
| Usage Guidelines | Yes/No | … |
| Accessibility | Yes/No | … |
| Design Tokens | Yes/No | … |

Wait for "yes", "looks good", or equivalent before writing section content.

**Response mechanism:** a select-list gate per `docs/conventions/human-gate-conventions.md` — present the structure table, then ask via a single select option rather than requiring a typed word.

### Gate 3 — Framework-agnostic constraint

Component docs describe prop API and visual behaviour only. Do not reference:
- Sanity field names (`project.colorHex`, `colorHex` as a CMS field)
- Schema type names or document types
- CMS lifecycle vocabulary (draft, published, versioned)

Use the **prop name**, not the data source. `dotColor` is a component concern. `project.colorHex` is a data concern — exclude it.

### Section dependency map

When writing a new component helper (`helpers/*Docs.tsx`), add a comment block at the top of the component function declaring cross-section fact dependencies. Update it when any referenced section changes:

```tsx
// Section dependencies:
// Overview lists the four modes → Usage Guidelines §Tag and §Badge must match exactly
// Usage Guidelines §dot rule → Accessibility §color-not-only-signal must reference it
// Design Tokens table → Overview deprecation callout must reference the same token names
```

When the Overview is updated, treat this map as a checklist — every downstream section that references the same fact must be reviewed in the same edit.

### Storybook — build-time globals must be frozen

Any `__VARIABLE__` injected by `vite.config.js` `define:` that changes at build time (dates, commit SHAs, env-specific values, **version numbers**) **must be overridden to a fixed sentinel in Storybook's `viteFinal` define block**. Otherwise Chromatic will diff the story on every build even when nothing visual changed.

**Freeze every instance, not just the one that prompted the fix.** `apps/web/vite.config.js`'s `define` block currently has two build-time globals, and Storybook's `viteFinal` must freeze both:
```ts
// apps/storybook/.storybook/main.ts — viteFinal
viteConfig.define = {
  ...viteConfig.define,
  __BUILD_DATE__: JSON.stringify('2026-01-01'),
  __APP_VERSION__: JSON.stringify('0.0.0-storybook'),
}
```

When a `define:` entry is added to `apps/web/vite.config.js`, check whether it produces visible output in any story. If it does, add the freeze in the same commit, and re-check every *existing* entry at the same time.

### Storybook coverage requirement

Every new or modified component that has visual output must be seen in a Storybook story before close-out: its own, or the parent story named by the variant test. That file's `Snapshot (Chromatic)` story must show the default state, all meaningful variants, and at least one edge case (long text, missing fields, empty arrays). A component without one is invisible to Chromatic VRT.

**Snapshots are off by default; each story file turns on one.** `apps/storybook/.storybook/preview.ts` sets `chromatic: { disableSnapshot: true }` for every story. Each story file with visual output has one `Snapshot (Chromatic)` story with `chromatic: { disableSnapshot: false }` that shows every variant and state in one frame (`snapshotStory(meta, { ...stories })` from `@sugartown/storybook-docs` builds it). Turn on a second story only for what that frame cannot show, such as a full-page layout or a viewport, and list it in `apps/storybook/snapshot-allowlist.json` with the reason. `pnpm validate:snapshots` fails on any other snapshotted story. (#353, 2026-12-14: 380 snapshots per full build before, 88 after.) Count with `pnpm --filter storybook audit:snapshots` after a Storybook build.

**One story per variant, not one per case.** Show a variant's widths, states and surfaces together in one story; the other stories stay for Controls and docs.

**Dark mode is a shipping AC, not a follow-up.** Before close-out, confirm in Storybook — not by assumption — that every story renders correctly on both `default` and `dark-pink-moon`. "Untested" in the registry's dark mode column is a blocking state, and a component entered that way needs an open issue before the epic closes.

**After `storybook upgrade`, revert the agent skills it installs.** Run `git status` and discard what Storybook added outside its own packages: `.claude/skills/{component-docs,storybook-setup,storybook-upgrade,test-stories,ui-review,write-stories}`, `.agents/`, `AGENTS.md`, `skills-lock.json`, and the `<!-- BEGIN:storybook-skills -->` section of `CLAUDE.md`. The CLI has no flag to skip them (`--skip-automigrations` skips every migration), so the revert is the opt-out. Declined 2026-12-15 (#372): `write-stories` tells agents to write one story per state, against the one-Snapshot-per-file rule above; the other five duplicate `pnpm test:a11y`, `/st-ship` Chromatic, the design-reviewer and the Atomic Reuse Gate. Each is still runnable on request, for example `npx storybook tools docs list` from `apps/storybook`.
