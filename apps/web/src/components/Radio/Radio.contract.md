# Radio contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Radio`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Radio is the round button, with its label, that stands for one answer in a set where only one can be chosen.

## Use for

- One answer from a short list in a form: one Radio each, all with the same `name`, in a `<fieldset>` with a `<legend>`.

## Not for

- Several answers from a list, or a yes or no: use Checkbox.
- A choice that changes the page at once, such as a sort order or a view: use SegmentedControl.
- A single Radio on its own. It cannot be cleared once it is chosen.
- A long list: use a `<select>`.

## Variants

One. The label is to the right of the button, and a click on it chooses the answer.

Any other prop goes to the `<input>`: `checked` with `onChange` when the caller holds the value, or `defaultChecked` when it does not, and `name`, `value`, `required` and `disabled`. `className` goes on the row, for placement in a parent layout.

No page uses Radio on 2026-12-25. It is kept because it is the only control for one answer from a list in a form (#506).

## States

| State | Look |
|---|---|
| Not chosen | Outlined circle |
| Chosen | A dot in the focus colour, with a border to match |
| Focus | A pale ring around the button, not the site's focus ring (#510) |
| Disabled | The button at half opacity with the "not allowed" pointer; the label does not change (#510) |

The arrow keys move between radios with the same `name` and choose as they go; the browser does this. There is no error look. The button is 16px across.

In forced colours (Windows high contrast) the dot is not drawn, so a chosen Radio looks the same as the others. Seen in Chromium on 2026-12-25 (#510).

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| No `label`, and no `aria-label` | unenforced: the button has no name |
| Radios in one set with different names, or none | unenforced: each can be chosen, and none can be cleared |
| `checked` without `onChange` | unenforced: React warns, and the reader cannot change it |
| Radio inside Field | unenforced: Field passes `hasError`, which goes to the `<input>`, and draws a second label |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `label` | `ReactNode` | no |  | Text beside the button. |
| `id` | `string` | no |  |  |
| `className` | `string` | no | `''` | On the row, for placement in a parent layout. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
8 render sites in 1 files, counted by `pnpm ds:usage Radio`.
<!-- /generated:calls -->

## Sources

- SUG-174.
- Kept with no production use: #506.
- WAI-ARIA Authoring Practices, [Radio group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/).
