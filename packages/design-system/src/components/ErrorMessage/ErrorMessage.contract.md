# ErrorMessage contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write ErrorMessage`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

ErrorMessage is the line below one form control, placed outside a Field, that says what is wrong with its value.

## Use for

- An error on one control: say what is wrong and how to fix it. Set `id`, the control's `aria-describedby` to the same value, and `aria-invalid` on the control.

## Not for

- An Input or a Textarea: use Field's `errorMessage`, which does all of that.
- Guidance before the reader answers: use HelperText.
- A message about the whole form: use Callout.

## Variants

One: small text in the brand colour.

No page uses ErrorMessage on 2026-12-25. It is kept for a control placed outside Field (#485). `className` is for placement in a parent layout.

## States

Draw it only while there is an error. It is announced when it appears: it has `role="alert"` with `aria-live="polite"`, the same as the error Field draws.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| An ErrorMessage with no text | unenforced: an empty alert is drawn |
| An `id` that no control names in `aria-describedby` | unenforced: a reader who comes back to the control does not hear the error |
| An error with no `aria-invalid` on the control | unenforced: the control does not say that it is wrong |
| ErrorMessage inside Field | unenforced: Field does not mark the control invalid |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `id` | `string` | yes |  | Must match the control's aria-describedby value |
| `children` | `React.ReactNode` | yes |  |  |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
0 render sites in 0 files, counted by `pnpm ds:usage ErrorMessage`.
<!-- /generated:calls -->

## Sources

- Kept with no production use: #485, #506.
- The error Field draws: `Field.tsx`.
