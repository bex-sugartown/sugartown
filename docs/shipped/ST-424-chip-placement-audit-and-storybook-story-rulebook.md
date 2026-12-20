---
**Epic:** ST-424 — Chip placement audit and Storybook story rulebook
**Issue:** [#424](https://github.com/bex-sugartown/sugartown/issues/424)
**Status:** Done
**Priority:** 🟢 Next
**Merge strategy:** (a) Merge-as-you-go — one commit per phase, one CHANGELOG line at end
**Visual:** yes
**Aligned:** 2026-12-20
**Vspec:** `docs/shipped/ST-424-chip-placement-audit-and-storybook-story-rulebook.vspec.html`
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

- [x] **Placement audit (Phase 0 vspec).** Table of every Chip placement with type, interaction, modifiers, page, and screenshot in light and dark. Generated from a grep of `<Chip` and `Chip` adapter use plus Storybook usage, not hand-kept — layer: vspec, tooling
- [x] **Tag vs Badge decision per placement.** Includes the glossary category filter: Badge with dot or Tag. Each row records the call and the reason — layer: vspec
- [x] **Glossary category filter fix.** Consistent face across all category chips, visible dot in dark mode (token or contrast-safe fallback), defined behaviour for no `colorHex` — layer: frontend, CSS
- [x] **Fix any other placement the audit marks Drift.** Each named in the vspec before code — layer: frontend, CSS
- [x] **Chip stories restructure.** Sidebar entries become Docs, Tag, Badge, Snapshot (Chromatic), Guidelines. Static vs Selectable inside Tag and Badge, Inverse and Color Dot inside Badge. Remove `Fluid Inverse` as a separate entry by folding its case in (`Colour presets` already went with #415). One story per variant stays the Chromatic rule (#353) — layer: Storybook stories
- [x] **Snapshot matches stories.** One row per story case, no duplicate dot rows: show the badge with every dot colour and the no-dot badge once, plus fluid inverse and the Tag cases; drop the project-chip row that repeats Badge — Color Dot — layer: Storybook stories
- [x] **Accurate story subtitles.** Each story's description states what it shows (a variant or state), not an implementation such as a linked project doc — layer: Storybook stories, docs
- [x] **Story-setup rulebook.** Proposed diff to `.claude/rules/storybook.md`: variants/states vs implementations, subtitle rule, naming, snapshot parity, and the steps to add a component or variant. Shown as a diff from a scratchpad copy before any edit — layer: rule file
- [x] **Icons in Storybook.** The Contents and Filters triggers use lucide icons through the Chip `icon` prop, and `Foundations/Icons` marks every icon production code imports as deployed, corrected from a grep of `lucide-react` imports — layer: frontend, Storybook
- [x] **Registry and links.** Update `docs/conventions/component-registry.md` and fix every doc link to a renamed story — layer: docs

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

## Close-out review

**Collaboration:** 2h 56m active across 1 day, 2026-12-20 · 29 messages from Bex · measured 2026-12-20 by `pnpm collab:time 424`.

**Code review.** `Reviewed: code-review medium 7d3e86ca^..HEAD; found 2, fixed 2, declined 0` (trailer on `d148c917`). Both nits: a doc-comment indent in `Chip.tsx`, and `??` in `GlossaryArchivePage.jsx` that would leave an empty-string `colorHex` dotless (now `||`). The design-reviewer subagent's Visual QA table was not used: it marked look-based rows Match from code alone and reported a smoke run nobody asked for. Bex approved Visual QA directly ("Visual QA approved", 2026-12-20).

### Acceptance criteria

- Placement vspec rows: met in part. The vspec carries a 39-placement matrix from a recorded scan (section 10b); screenshots are before-images of the glossary in light and dark only, not one pair per placement. Not claimed beyond that.
- `/glossary` face and dot: met. Dev render in dark: all 12 category chips at 12px/400; every coloured category has a dot; the three no-colour categories show the neutral grey dot. A 1px ring lifts the `#1e1e1e` Governance dot (1.04:1 to 3.18:1, vspec section 4). Light mode on `/glossary` was not re-rendered by me; Bex reviewed it.
- Chip sidebar: changed. It lists Docs, Default, Tag, Badge, Snapshot (Chromatic), Guidelines, checked in the built Storybook. Default is Bex's addition (one chip driven by Controls), not in the original list.
- Snapshot parity: met. Sections are shared components used by the variant story and the Snapshot, plus a Default row.
- Story subtitles: met, each doc comment starts with the variant or state.
- Rulebook: met for the first diff (approved, `96da6ef9`). The Default-row addition is not applied: Bex asked for edits to the diff; filed as #428.
- Validators and tests: met. `validate:snapshots`, `story-titles`, `registry-stories`, `tokens` and `--strict-colors` pass; `test:a11y` 964; Storybook build passes; `test:smoke` 102 passed (2.1 min); lint 0 errors.
- Chromatic: deferred to `/st-ship`, recorded on the issue.

### What didn't work

- The first vspec treated "filter" as a third chip type and tied dots to a `dotColor` prop; Bex's Phase 0 corrections (Badge static, one `color` prop, `dotStyle`, `icon`) rewrote the API before code. A broader first read of her intent would have saved three vspec rounds.
- I claimed the DS package has no icon library dependency; it depends on `lucide-react`. Corrected in the vspec.
- The prototype outline dot looked smaller than the solid one (6px border-box against 8px outer); fixed to 8px both.
- A subagent's report claimed unverified results (see Code review).

### Follow-ups

| Follow-up | Kind | Where it went |
|---|---|---|
| Retire the unused `--st-chip-dot-*` status tokens | implementation | #426 |
| Hand-drawn svg icons in 7 files to lucide | implementation | #427 |
| Default row in the Storybook rulebook | workflow-docs | #428 (diff drafted, awaiting Bex's edits) |
| ST-400 doc still in `docs/backlog/` | workflow-docs | #429 |
| Content edit: set a real `colorHex` on the three uncoloured glossary categories | implementation | declined: the neutral dot is the signed-off rule; a Sanity content write needs its own proposal |

### Friction line

The vspec drew the Tag/Badge/dot model from the old props, and Bex had to redraw it over three rounds before any code.

---

## Post-ship checks

- [ ] `/glossary` live in light and dark: every category chip has a dot and one face, the Governance dot is visible in dark: person: open https://sugartown.io/glossary in both themes.
- [ ] Chromatic: one human-approved pass for the Chip stories, after the 2026-12-14 free-plan reset is confirmed: `/st-chromatic`.
