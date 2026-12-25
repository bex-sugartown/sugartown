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

- An action or a filter named by a word: use Button or Chip.
- An icon that acts on its own: use IconButton.
- A choice between two to five named views: use SegmentedControl.
- A single cell on its own. It only reads as part of a row.

## Variants

| State | Look | Job |
|---|---|---|
| `active` (default) | Outlined, muted text | Can be chosen |
| `selected` | Solid fill in the text colour | Chosen now |
| `inactive` | Faint outline and text | Nothing to choose here |

`as` sets the element: `button` (default), or `span` for a cell that is not a control. A span with nothing to say takes `aria-hidden`. `className` changes the width of a cell that holds an arrow.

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
| `onClick`, `aria-pressed` or `aria-current` with `as="span"` | `tsc: IndexCell.typetest.tsx` |
| `aria-hidden` on a button | `tsc: IndexCell.typetest.tsx` |
| A symbol or arrow as `children` without `aria-label` | unenforced: the control has no useful name |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `as` | `'button' \| 'span'` | no | `'button'` | `button` for a cell that can be chosen, `span` for one that is not a control |
| `onClick` | `() => void` | no |  |  |
| `aria-pressed` | `boolean` | no |  |  |
| `aria-current` | `'page'` | no |  | Marks the cell for the page being shown, in a pager. |
| `aria-hidden` | `boolean` | no |  | Hides a cell with nothing to choose from screen readers. |
| `state` | `IndexCellState` | no | `'active'` | Whether the cell can be chosen, is chosen, or has nothing to choose. |
| `aria-label` | `string` | no |  |  |
| `children` | `React.ReactNode` | yes |  |  |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
14 render sites in 4 files, counted by `pnpm ds:usage IndexCell`.
<!-- /generated:calls -->

## Sources


- Callers: AlphaFilter and Pagination in `apps/web/src/components`.
- Pressed and forced-colours looks: ST-252, #262.
