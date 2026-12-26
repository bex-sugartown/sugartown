# Label contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Label`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Label is the caption that names one form control placed outside a Field.

## Use for

- A control that Field cannot hold, such as a `<select>` or a group of two controls: one Label for each control, with `htmlFor` set to its `id`.

## Not for

- An Input or a Textarea: use Field, which draws its own label and joins the help and the error too.
- A Checkbox, Radio or Switch: they draw their own label.
- A question over several controls: use a `<fieldset>` with a `<legend>`.
- A small heading over a section: use SectionLabel.

## Variants

| Form | Set by | Result |
|---|---|---|
| Plain | `htmlFor` and `children` | Small capitals in the text colour |
| Required | `required` | A pink star after the text |

The star is for the eye only: screen readers skip it. Set `required` or `aria-required` on the control as well.

No page uses Label on 2026-12-25. It is kept for a control placed outside Field (#485). `className` is for placement in a parent layout.

## States

None of its own. A click on the label moves focus to the control.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `htmlFor` that is not the control's `id` | unenforced: the control has no name, and a click does nothing |
| `required` with nothing on the control | unenforced: a screen reader does not say that it is required |
| Label inside Field | unenforced: the control gets two names |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `htmlFor` | `string` | yes |  | ID of the associated form control |
| `required` | `boolean` | no | `false` | Marks the field as required — adds a visual indicator |
| `children` | `React.ReactNode` | yes |  |  |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
3 render sites in 1 files, counted by `pnpm ds:usage Label`.
<!-- /generated:calls -->

## Sources

- Kept with no production use: #485, #506.
- The label Field draws: `Field.tsx`.
