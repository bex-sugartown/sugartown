---
paths:
  - "tokens/**"
  - "**/*.css"
  - "apps/web/src/design-system/**"
  - "packages/design-system/**"
---
# Design tokens and theme files

Loads when a session reads token sources, any stylesheet, or design-system code. Moved verbatim from `CLAUDE.md` on 2026-09-04 (ST-112); rule-file edits go through the Instruction & Rule File Write Gate exactly as `CLAUDE.md` does.

## DS Component Authoring — Token-First Rule (blocking)

Applies to any CSS file `validate:tokens` scans: `apps/web/src/` (design-system and app CSS alike), `packages/design-system/src/`, and `apps/storybook/.storybook/`. A hardcoded value bypasses the token graph: the theme system cannot override it and the validator cannot audit it.

**Verify every token name exists before writing it** — `grep "token-name" apps/web/src/design-system/styles/tokens.css`. Tokens are named by concept (`--st-font-family-narrative`), not by analogy (`--st-font-family-heading`). Pre-commit catches this, but catching it there costs a correction commit.

**Headings and mono labels compose a bundle; they do not pick tokens.** Use `composes: heading2 from '@sugartown/design-system/styles/type.module.css';` (or `headingPage`, `heading1` to `heading4`, `monoLabel`) and set only colour and margin locally. Inside `packages/design-system/src/components/`, the path is `'../../styles/type.module.css'`. Focus rings use `outline: var(--st-focus-ring); outline-offset: var(--st-focus-ring-offset)`. `validate:tokens` fails a heading or label size token outside `type.module.css` (ST-227), except `--st-font-heading-4`, which is also the body text size.

**For any other typography or spacing token, verify the computed value, not just the name.** Grep the resolved value in `tokens.css` and cross-check it against `/story/foundations-typography-conventions--default` in Storybook. Record the resolved value. A mismatch needs a new semantic token before implementation begins.

**Pick a divider by its job, not by its colour.** Neighbouring lines with different jobs differ in weight or texture as well as shade. (SUG-177 set the tiers; #482: two solid 1px greys, one per letter and one per term, could not be told apart.)

| Job | Line | Token |
|---|---|---|
| Sits under a page section's heading | 1px solid, drawn by `SectionLabel` itself: add no second line | `--st-color-ink` (dark: `--st-color-border-strong`) |
| Opens a list, or a group inside one (a glossary letter) | 2px solid | `--st-color-rule-section` |
| Closes a list, once at its end, never between its sections | 1px solid | `--st-color-rule-section` |
| Separates rows, none after the last | dotted (`dottedRule` from `rules.module.css`), or 1px solid where no section line is near | `--st-color-rule-accent` |
| Separates columns | 1px solid | `--st-color-rule-accent` |
| Any line inside a card or white surface | 1px solid | `--st-color-border-subtle`: never on the page background, where it is the same colour in light (1.00:1) |

**No raw colour value in a component CSS file.** Every colour resolves through a `--st-*` token reference. If the token does not exist yet, add it to `tokens.css` first, in a separate commit.

**Inline CSS custom property injection on DS components is banned.** `style={{ '--st-table-header-bg': '#fff' }}` bypasses the token graph and has to be removed every time the token is renamed. To vary a visual zone from the call site, add a `tone` value: define the prop, add the token to `tokens.json`, apply it in the component CSS.

**Fallback syntax:** `var(--st-token, <raw value>)` is banned for every value type (`#hex`, `1rem`, `12px`, `0.5`, `normal`). The only permitted form is `var(--st-token, var(--st-primitive))`. `validate:tokens` enforces this. If no matching primitive exists, add it to `tokens.css` first. If no fallback is needed, omit it.

**Token names are contracts, not descriptions.** A token used in 2+ distinct surfaces needs a name that works for all of them. A placement-specific name (`--st-card-folio-bg`) also used in FilterBar headers and Ledger label cells is renamed to the shared concept (`--st-card-label-bg`). Full rules: `docs/conventions/token-naming.md`.

**Theme files are override-only.** `theme.pink-moon.css`, `theme.shop.css`, and any future theme file may only override existing `--st-*` names with other token references. They may not introduce a colour value (hex, rgba, hsla) with no primitive anchor in `tokens.css`; add the primitive first.

**A component with chip/badge/status colour states** defines all `--st-status-<state>-{bg,fg,border}` tokens for every state in `tokens.css`, plus light-theme overrides, before the component CSS is written. Not deferrable: Card's status chips accumulated 90 hardcoded values by skipping it.

**Trace the theme cascade before using any token for a `background`.** Pink Moon's dark block overrides semantic `--st-color-bg-surface*` tokens to semi-transparent `rgba()` values rather than the solid dark primitives in `tokens.css`:

1. `tokens.css` — default value
2. `theme.pink-moon.css` light block
3. `theme.pink-moon.css` dark block — most likely to surprise

If the dark-block value is `rgba(...)`, that token produces a glassmorphism wash, not a solid surface. Use a raw primitive (`--st-color-midnight-800`) or an alias pointing straight at one. Already overridden in dark-pink-moon: `--st-color-bg-surface`, `--st-color-bg-surface-strong`, `--st-card-bg`.

## Pre-Commit Checklist for CSS Token Changes

Both `tokens.css` files are **generated** — do not edit them directly. Edit `tokens/source/tokens.json` and run `pnpm tokens:build` to regenerate both files. The pre-commit hook blocks staged changes to these files if they already carry the "Do not edit directly" header.

Whenever `tokens/source/tokens.json` is edited, or whenever any component CSS file is created or modified:

1. Run `pnpm tokens:build` to regenerate both `tokens.css` files.
2. Run `pnpm validate:tokens` from `apps/web/` and confirm **zero errors** before committing.
3. Run `pnpm validate:tokens --strict-colors` from `apps/web/` and confirm **zero hardcoded color violations** before committing.
4. Commit `tokens/source/tokens.json` + both generated `tokens.css` files together.

**Token pipeline (SUG-86):**
- Source of truth: `tokens/source/tokens.json`
- Build command: `pnpm tokens:build` (runs `sd.config.mjs` via Style Dictionary v5)
- Outputs: `apps/web/src/design-system/styles/tokens.css` + `packages/design-system/src/styles/tokens.css`
- Theme overrides (`theme.pink-moon.css`, `theme.shop.css`) remain hand-authored — they are NOT generated files, but they ARE duplicated to both the web and DS-package style dirs and **must be kept byte-identical by hand** (see Mirrored File Registry below).

`validate:tokens` catches: undefined `var(--st-*)` references, renamed tokens with lingering references, raw `var(--st-*, <value>)` fallbacks of any type.
`validate:tokens --strict-colors` catches: raw hex, rgba, or hsla values in any component or theme CSS file outside `tokens.css`.
`validate:style-mirror` catches: drift between the duplicated DS style files (theme/tokens/globals/utilities) across web ↔ DS package.

**`validate:tokens` does not check theme-file parity.** It verifies that every `var(--st-*)` reference resolves, not that the two theme files carry the same override set — a token missing from one theme still resolves via the shared `tokens.css`, so drift is invisible to it. Parity is `validate:style-mirror`'s job. (2026-06-13: the DS-package copy of `theme.pink-moon.css` had decayed to a stale subset missing 93 tokens, breaking DS components in Storybook while production looked fine.)

### Mirrored File Registry (must-be-identical pairs)

Some files exist in two locations and **must be byte-identical**. Each must have a named enforcement mechanism — never rely on "remember to mirror it":

| File(s) | Locations | Source of truth | Enforced by |
|---------|-----------|-----------------|-------------|
| `tokens.css` | `apps/web/src/design-system/styles/` ↔ `packages/design-system/src/styles/` | generated from `tokens/source/tokens.json` | `pnpm tokens:build` + pre-commit "Do not edit directly" block + `validate:style-mirror` |
| `theme.pink-moon.css`, `theme.shop.css`, `globals.css`, `utilities.css` | same two style dirs | **web copy is canonical** (hand-authored) | `validate:style-mirror` (pre-commit) |
When you edit a hand-authored mirrored file (any theme/style file), update **both** copies in the same commit, or `validate:style-mirror` will block the commit. When adding a new must-be-identical pair, register it here and wire it into `validate-style-mirror.js`. One pair was retired in SUG-224.

### Dark mode surface work — pre-flight

Before any structured-surface dark mode CSS pass (Ledger, Card, FilterBar, any component with label or folio strips), **inspect the reference component's computed values in the browser first**:

1. Open the reference component (e.g. standard `Card`) in Storybook on `dark-pink-moon` theme
2. Use DevTools to inspect computed `background-color`, `border-color`, and `color` on each visual zone (card bg, folio/label strip, body, dividers)
3. Record the exact computed values and trace them back to their tokens via `tokens.css` and `theme.pink-moon.css`

Only then write the target component's CSS. Working forward from token names without checking what they resolve to in dark theme produces glassmorphism surprises. (Ledger's dark mode took 3+ correction rounds this way.)
