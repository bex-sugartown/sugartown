# IndexCell contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write IndexCell`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

IndexCell is the square cell that stands for one step in a row of letters, numbers or arrows.

## Use for

- One letter of an A to Z filter: pass `aria-pressed` with the state.
- One page number, or the previous or next arrow, of a pager: give the current page `aria-current="page"` and an arrow an `aria-label`.
- One choice in a compact row of single characters.

## Not for

- An action or a filter named by a word: use Button or Chip. SchemaERD draws its word filters with IndexCell today (#511).
- An icon that acts on its own: use IconButton.
- A choice between two to five named views: use SegmentedControl.
- A single cell on its own. It only reads as part of a row.

## Variants

| State | Look | Job |
|---|---|---|
| `active` (default) | Outlined, muted text | Can be chosen |
| `selected` | Solid fill in the text colour | Chosen now |
| `inactive` | Faint outline and text | Nothing to choose here |

`as` sets the element: `button` (default), `span` for a cell that is not a control, or `a` with an `href`. No production caller uses `as="a"` or `href` on 2026-12-25. `className` changes the width of a cell that holds a word or an arrow.

## States

| State | `active` | `selected` |
|---|---|---|
| Hover | Pink border, darker text | Pink border |
| Pressed | Pink border with a shade over the cell | The same |
| Focus | Focus ring | Focus ring |

An `inactive` button is disabled. The cell is 28px square.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `as="span"` with `active` or `selected` | unenforced: it looks clickable and is not |
| `as="a"` without `href` | unenforced: a `<span>` is drawn, which cannot be focused |
| `onClick` with `as="a"` or `as="span"` | unenforced: it never runs |
| `aria-pressed` with `as="a"` or `as="span"` | unenforced: it is dropped |
| `aria-current` with `as="span"` | unenforced: it is dropped |
| `state="inactive"` with `as="a"` and an `href` | unenforced: it looks unavailable, but the keyboard still reaches the link |
| A symbol or arrow as `children` without `aria-label` | unenforced: the control has no useful name |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `state` | `IndexCellState` | no | `'active'` | Whether the cell can be chosen, is chosen, or has nothing to choose. |
| `as` | `'button' \| 'a' \| 'span'` | no | `'button'` | Render as button, anchor, or non-interactive span |
| `href` | `string` | no |  |  |
| `onClick` | `() => void` | no |  |  |
| `aria-pressed` | `boolean` | no |  |  |
| `aria-current` | `'page'` | no |  | Marks the cell for the page being shown, in a pager. |
| `aria-label` | `string` | no |  |  |
| `children` | `React.ReactNode` | yes |  |  |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
15 render sites in 5 files, counted by `pnpm ds:usage IndexCell`.
<!-- /generated:calls -->

## Sources


- Callers: AlphaFilter, Pagination and SchemaERD in `apps/web/src/components`.
- Pressed and forced-colours looks: ST-252, #262.
