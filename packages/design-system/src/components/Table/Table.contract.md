# Table contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Table`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Table is the grid of rows and columns that lets a reader look up or compare values.

## Use for

- Records that share the same fields, such as releases or registry rows: pass `columns` and `rows`.
- A table whose cells are already markup, such as one written by an editor: pass `<thead>` and `<tbody>` as `children`.
- A titled table: put the title in TableWrap's `caption`, and a count or date in `captionMeta`.
- A table read on a phone: `variant="responsive"` on Table.

## Not for

- Facts about one thing, each with a label: use DescriptionList.
- One number and its label: use StatTile.
- Page layout: use CSS grid.
- A list of links to content: use Card or a listing.

## Variants

Always put a Table inside a TableWrap. TableWrap draws the border, the caption and the sideways scroll; Table draws the rows.

| Variant | Set on | Result |
|---|---|---|
| `default` | Both | Full width of its container; scrolls sideways when the columns do not fit |
| `responsive` | Table | At 860px and below, the header row is hidden and each row becomes a card. The first cell is the card's title; each other cell shows its column name |
| `wide` | TableWrap | Breaks out of the text column to the full window width |

`variant="wide"` on Table alone changes nothing: TableWrap draws it.

| Modifier | Values | Result |
|---|---|---|
| `tone` | `accent` (default), `subdued` | A pink header with striped rows, or a neutral header with plain rows |
| `zebra` | On for `accent`, off for `subdued` | Row stripes, whatever the tone |
| `density` | `comfortable` (default), `compact` | `compact` tightens the body cells; the header row keeps its padding |
| `layout` | `auto` (default), `fixed` | `fixed` sizes the columns from the header, not from the content |

With `variant="responsive"` and `columns`, the column names on the cards come from each text `label`. With `children`, put a `data-label` on every `<td>` after the first.

`layout`, `style` and `className` have no production caller on 2026-12-25. `className` and `style` go on the element, for placement in a parent layout.

## States

| State | Result |
|---|---|
| Row hover | A tinted row. It is a reading aid: a row is not a control |
| Columns wider than the wrap | TableWrap becomes a focusable region named by `label`, or by `caption` when it is text, or "Scrollable table" |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| Table without TableWrap | unenforced: the table has no border and cannot scroll |
| `columns` without `rows`, or `rows` without `columns` | unenforced: `children` are drawn instead |
| `columns` and `rows` with `children` | unenforced: `children` are ignored |
| `variant="wide"` on Table and not on TableWrap | unenforced: it has no effect |
| `variant="responsive"` with `children` that have no `data-label` | unenforced: the cards lose their column names |

## Props

<!-- generated:props -->
### Table

| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `tone` | `'accent' \| 'subdued'` | no | `'accent'` |  |
| `variant` | `'default' \| 'responsive' \| 'wide'` | no | `'default'` |  |
| `zebra` | `boolean` | no |  |  |
| `columns` | `Column[]` | no |  |  |
| `rows` | `Row[]` | no |  |  |
| `layout` | `'auto' \| 'fixed'` | no | `'auto'` |  |
| `density` | `'comfortable' \| 'compact'` | no | `'comfortable'` |  |
| `children` | `React.ReactNode` | no |  |  |
| `className` | `string` | no |  |  |
| `style` | `React.CSSProperties` | no |  |  |

### TableWrap

| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `caption` | `React.ReactNode` | no |  |  |
| `captionMeta` | `React.ReactNode` | no |  |  |
| `variant` | `'default' \| 'wide'` | no |  |  |
| `children` | `React.ReactNode` | yes |  |  |
| `className` | `string` | no |  |  |
| `label` | `string` | no |  | Accessible name for the scroll region. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
Table: 21 render sites in 8 files; TableWrap: 21 render sites in 8 files, counted by `pnpm ds:usage Table`, `pnpm ds:usage TableWrap`.
<!-- /generated:calls -->

## Sources


- Column names on responsive cards: ST-175.
- The focusable scroll region: #307, WCAG 2.1.1.
- TableBlock in `apps/web/src/components/portableTextComponents.jsx` maps an editor's table to this component.
