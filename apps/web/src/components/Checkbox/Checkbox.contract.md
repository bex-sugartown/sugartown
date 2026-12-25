# Checkbox contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Checkbox`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Checkbox is the square box, with its label, that a reader ticks to say yes to one thing.

## Use for

- One yes or no answer in a form, sent with the rest of it, such as agreeing to terms.
- Several answers from a list, any number of them: one Checkbox each, in a `<fieldset>` with a `<legend>`.

## Not for

- One answer from a list: use Radio.
- A setting that changes as soon as it is touched: use Switch.
- The filters of an archive page: FilterBar draws its own boxes.
- A filter shown as a word: use Chip with `onClick`.

## Variants

One. The label is to the right of the box, and a click on it ticks the box.

Any other prop goes to the `<input>`: `checked` with `onChange` when the caller holds the value, or `defaultChecked` when it does not, and `name`, `value`, `required` and `disabled`. `className` goes on the row, for placement in a parent layout.

No page uses Checkbox on 2026-12-25. It is kept because it is the only box for a yes or no answer in a form (#506).

## States

| State | Look |
|---|---|
| Not ticked | Outlined square |
| Ticked | Pink square with a white tick |
| Focus | A pale ring around the box, not the site's focus ring (#510) |
| Disabled | The box at half opacity with the "not allowed" pointer; the label does not change (#510) |

There is no error look. The box is 16px square.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| No `label`, and no `aria-label` | unenforced: the box has no name |
| `checked` without `onChange` | unenforced: React warns, and the reader cannot change it |
| `checked` with `defaultChecked` | unenforced: React warns and uses `checked` |
| Checkbox inside Field | unenforced: Field passes `hasError`, which goes to the `<input>`, and draws a second label |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `label` | `ReactNode` | no |  | Text beside the box. |
| `id` | `string` | no |  |  |
| `className` | `string` | no | `''` | On the row, for placement in a parent layout. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
12 render sites in 2 files, counted by `pnpm ds:usage Checkbox`.
<!-- /generated:calls -->

## Sources

- SUG-174.
- Kept with no production use: #506.
- WAI-ARIA Authoring Practices, [Checkbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/).
