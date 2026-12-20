---
**Epic:** ST-424 — Chip placement audit and Storybook story rulebook
**Issue:** [#424](https://github.com/bex-sugartown/sugartown/issues/424)
**Status:** In Progress
**Priority:** 🟢 Next
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** yes
**Aligned:** 2026-12-20
**Vspec:** `docs/drafts/ST-424/ST-424-chip-placement-audit-and-storybook-story-rulebook.vspec.html`
---

# ST-424 — Chip placement audit and Storybook story rulebook

Audit every place a Chip renders, name each one as a Tag or a Badge, fix the dot defects on the glossary category filter, make the Chip stories and Snapshot match that two-type model, and write the rule that tells a session how to set up stories for any component.

## Background

Chip's sidebar entries (Docs, Tag, Selectable, Fluid Inverse, Badge, Badge — Color Dot, Snapshot, Guidelines; `Colour presets` was removed by #415) follow the story file's history, not the component's types. The Snapshot (Chromatic) story repeats rows with different labels ("Rule-dot — badge", "Rule-dot — tag with dotColor, linked (project chips)") and has no row for a badge with no dot or for fluid inverse. Bex's screenshots of `/glossary` show three defects in the Categories filter: two chips ("Career Engineering", "Product & Platform Strategy") render in a larger tag-like face next to the dotted ones, "Governance" shows no visible dot, and its charcoal dot is invisible in dark mode. `GlossaryArchivePage.jsx` renders every category as `<Chip variant="filter" dotColor={c.colorHex}>`, so the open question is whether a category filter is a Badge (dot, uppercase) or a Tag, and what a category with no colour should show. #400 (closed) settled neighbours and categories but left Chip's own story list and the story-setup rule unwritten (`.claude/rules/storybook.md` has sidebar categories only).

## Objective

After this epic: (1) a vspec lists every Chip placement in `apps/web`, the DS and Storybook, each with its type (Tag or Badge), interaction (static or selectable), and modifiers (inverse, colour dot); (2) the glossary category filter follows one rule for dots, including a visible dot in both themes and a defined fallback for a category with no colour; (3) Chip's stories are `Docs`, `Tag`, `Badge`, `Snapshot (Chromatic)`, `Guidelines`, with Static versus Selectable shown inside Tag and Badge, and Inverse and Color Dot shown inside Badge; (4) `.claude/rules/storybook.md` defines what a story page shows (states and variants, not implementations), how subtitles are written, and how a new component or variant is added, with Chip as the worked example. Layers touched: React render (glossary filter, any placement the audit finds wrong), CSS (dot visibility), Storybook stories and docs, one rule file. No schema, GROQ or content change unless the activation audit finds a category with no `colorHex`, which is a separate content decision.

## Metadata plan

Not applicable, no content piece.

## Scope

- [ ] **Placement audit (Phase 0 vspec).** Table of every Chip placement with type, interaction, modifiers, page, and screenshot in light and dark. Generated from a grep of `<Chip` and `Chip` adapter use plus Storybook usage, not hand-kept — layer: vspec, tooling
- [ ] **Tag vs Badge decision per placement.** Includes the glossary category filter: Badge with dot or Tag. Each row records the call and the reason — layer: vspec
- [ ] **Glossary category filter fix.** Consistent face across all category chips, visible dot in dark mode (token or contrast-safe fallback), defined behaviour for no `colorHex` — layer: frontend, CSS
- [ ] **Fix any other placement the audit marks Drift.** Each named in the vspec before code — layer: frontend, CSS
- [ ] **Chip stories restructure.** Sidebar entries become Docs, Tag, Badge, Snapshot (Chromatic), Guidelines. Static vs Selectable inside Tag and Badge, Inverse and Color Dot inside Badge. Remove `Fluid Inverse` as a separate entry by folding its case in (`Colour presets` already went with #415). One story per variant stays the Chromatic rule (#353) — layer: Storybook stories
- [ ] **Snapshot matches stories.** One row per story case, no duplicate dot rows: show the badge with every dot colour and the no-dot badge once, plus fluid inverse and the Tag cases; drop the project-chip row that repeats Badge — Color Dot — layer: Storybook stories
- [ ] **Accurate story subtitles.** Each story's description states what it shows (a variant or state), not an implementation such as a linked project doc — layer: Storybook stories, docs
- [ ] **Story-setup rulebook.** Proposed diff to `.claude/rules/storybook.md`: variants/states vs implementations, subtitle rule, naming, snapshot parity, and the steps to add a component or variant. Shown as a diff from a scratchpad copy before any edit — layer: rule file
- [ ] **Icons in Storybook.** The Contents and Filters triggers use lucide icons through the Chip `icon` prop, and `Foundations/Icons` marks every icon production code imports as deployed, corrected from a grep of `lucide-react` imports — layer: frontend, Storybook
- [ ] **Registry and links.** Update `docs/conventions/component-registry.md` and fix every doc link to a renamed story — layer: docs

## Phases

| Phase | Ships | Gate |
|---|---|---|
| 0 Vspec | Placement audit table, Tag vs Badge calls, glossary filter design, proposed story tree, proposed rule diff | Bex signs off the vspec (Tier 1) |
| 1 Code fixes | Glossary filter and any Drift placements | None |
| 2 Stories | Restructured Chip stories, Snapshot parity, subtitles, Icons story corrected | None |
| 3 Rulebook | `.claude/rules/storybook.md` edit, registry, links | Rule diff approved (Tier 1) before the edit |

Phases 1 to 3 start in the same turn as the previous phase, unless a Gate is named.

## Acceptance Criteria

- [ ] The vspec has one row per `Chip` placement found by the recorded grep command, each with type, interaction, modifiers, light and dark screenshots.
- [ ] On `/glossary`, every category chip shares one face and shows a dot visible in light and dark; a category with no colour follows the rule the vspec states. Checked by computed colour contrast of the dot against the chip background in both themes (3:1 or better) and a screenshot per theme.
- [ ] Chip's sidebar lists exactly Docs, Tag, Badge, Snapshot (Chromatic), Guidelines, checked by listing the `Components/Chip` entries in the built Storybook.
- [ ] Every Snapshot row maps to a story case and every story case has a Snapshot row, with no row repeated under a second label.
- [ ] Each Chip story has a subtitle that names a variant or state, not a placement.
- [ ] `.claude/rules/storybook.md` carries the rulebook, approved by diff first (Instruction & Rule File Write Gate).
- [ ] `pnpm validate:snapshots`, `pnpm validate:story-titles`, `pnpm validate:registry-stories`, `pnpm --filter storybook test:a11y` and `pnpm --filter storybook build` pass, and `pnpm test:smoke` passes.
- [ ] Chromatic: one human-approved pass, or a deferral recorded (close-out step 4).

## Human QA Walkthrough — example local pages

> Activation audit: read `apps/web/src/App.jsx`, list every page-type whose CSS this epic
> can reach, and build the Human QA Walkthrough table (one example local URL per page-type,
> incl. unchanged pages as regression guards) per `docs/epic-template.md` §Human QA
> Walkthrough. Capture one real published slug per detail page-type and datestamp it.

## Technical notes

- **Content Write Gate:** does not fire unless the audit finds a category with no `colorHex`; that fix is a Studio content edit and gets its own proposal.
- **Schema changes:** none expected. If a colour fallback needs a field, stop and propose it.
- **Upstream dependencies:** blocked on #415 (removes `.tinted`, per-colour surface classes, `colorHex` and `color` on non-badge Chips). Start Phase 0 after it merges so the vspec and the `Colour presets` story fold describe the remaining API. #400 is closed; read its decisions (`docs/drafts/400-storybook-audit/400-audit.md`: SegmentedControl stays separate) before the vspec. That draft is stale on two points: #414 (`378d1c1d`) later folded DraftBadge, VersionBadge and TaxonomyChips into Chip (registry row retired), so no neighbour component remains to audit. Check `docs/backlog/` for in-flight epics touching `Chip.stories.tsx`, `Chip.module.css` or `GlossaryArchivePage.jsx` and record why each is or is not blocking.
- **Activation audits:** (1) `grep -rn "<Chip" apps packages --include=*.jsx --include=*.tsx` plus adapter use and the callers that replaced the folded components (`MetadataCard`, `FilterStrip`, `Card`, status badges from #398/#414), to build the placement table. (2) Read `packages/design-system/src/components/Chip/Chip.tsx` and `Chip.module.css` for why two glossary chips render a larger face (check `variant`, `size`, the `fluid` size and text length) and what colours the dot (`--chip-dot`). (3) Query the glossary categories: `*[_type == "category" && count(*[_type=="glossaryTerm" && references(^._id)]) > 0]{name, "hex": colorHex.hex}` and list which have no hex or a near-background hex. Do not assume the cause of the three defects before these reads.
- **Rule-file gate:** `.claude/rules/storybook.md` is a rule-defining file; show the diff before editing.
- **Visual claims:** record each element as Match, Drift or Unverified; a row read from code alone is Unverified.
- **Model & Mode:** `/model sonnet`.

## Model & Mode [REQUIRED]

`/model sonnet`: DS and story edits with an audit table; no architecture decision. The Tag vs Badge calls go to Bex through the vspec gate, not to the model.

## Non-Goals

- Changing Chip's component API or adding variants: this epic names and tests what exists. Any new variant is a separate epic.
- Folding SegmentedControl, VersionBadge or other neighbours into Chip: settled in #400.
- Changing the `Docs` and `Guidelines` page content beyond accurate subtitles and the new tree (the larger documentation pass is later work).
- Sanity content edits, unless the audit finds a colourless category (then a separate proposal).

## Related

- **Execution order:** #415, then this epic, then #417 (`validate:variant-css`, whose allowlist triage is cleaner after both).

- **GitHub:** [#424](https://github.com/bex-sugartown/sugartown/issues/424)
- **Prior work:** #400 (closed), #361 (Chip audit, shipped), #353 (Chromatic story allotment), #414, #398
- **Epic template:** `docs/epic-template.md`
