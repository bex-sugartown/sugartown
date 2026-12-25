# DescriptionList contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write DescriptionList`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

DescriptionList is the set of labelled values that gives the facts about one thing.

## Use for

- The facts of a page's subject, such as author, date and status.
- A value that is itself a row of chips or links: `layout="rows"`.
- A few short values side by side: `layout="cells"`, or `columns={2}`.

## Not for

- The same facts about many things: use Table.
- The whole record at the top of a detail page: use Ledger, which is built on this.
- One number to notice: use StatTile.
- Questions and answers: use Accordion.

## Variants

| Layout | Look | Fits |
|---|---|---|
| `stacked` (default) | The label above its value, in one column, or in two with `columns={2}` | Short facts in a narrow space |
| `cells` | Each value under a label header, in a grid that wraps | Several short values across the page |
| `rows` | A label column beside each value | Long values, or values made of chips |

One column has lines between its items, and `ruled` adds one above. Two columns have lines only with `ruled`, which also gives an odd last item the full width. In `rows` the label column is 88px wide and a longer label wraps; a line divides two items only when they sit side by side (#510). Below 768px a ruled two-column list becomes one column. `className` is for placement in a parent layout.

## States

None. A link or chip inside a value has its own.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `columns` with `layout="cells"` or `layout="rows"` | `tsc: DescriptionList.typetest.tsx` |
| `ruled` with `layout="cells"` or `layout="rows"` | `tsc: DescriptionList.typetest.tsx` |
| A `label` that is not text, without `id` | `tsc: DescriptionList.typetest.tsx` |
| Two text labels that are the same, without an `id` on each | unenforced: they share a React key |
| An item with an empty value | unenforced: leave the item out |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `layout` | `'cells' \| 'rows' \| 'stacked'` | no | `'stacked'` | `stacked` puts the label above the value. |
| `columns` | `1 \| 2` | no | `1` | Number of columns, with `layout="stacked"` only: 1, or 2 side by side. |
| `ruled` | `boolean` | no | `false` | Rules around the items, with `layout="stacked"` only. |
| `items` | `DescriptionItem[]` | yes |  |  |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
14 render sites in 6 files, counted by `pnpm ds:usage DescriptionList`.
<!-- /generated:calls -->

## Sources


- `cells` and `rows`: #477.
- HTML Living Standard, [the dl element](https://html.spec.whatwg.org/multipage/grouping-content.html#the-dl-element).
