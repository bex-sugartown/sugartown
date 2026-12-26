# Field contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Field`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Field is the frame that joins one form control to its label, its help text and its error.

## Use for

- Every text control in a form: one Input or Textarea as its only child.
- Help the reader needs before typing: `helperText`.
- What went wrong with the value, and how to fix it: `errorMessage`.

## Not for

- Several controls under one question, such as radio buttons: use a `<fieldset>` with a `<legend>`.
- A message about the whole form: use Callout.
- A label with no control.

## Variants

| Part | Set by | Result |
|---|---|---|
| Label | `label` and `htmlFor` | The control's visible name. `htmlFor` must be the control's `id` |
| Required mark | `required` | A star after the label, and `aria-required` on the control, so screen readers say it too |
| Help | `helperText` | Text below the control, read out with it |
| Error | `errorMessage` | Text below that, announced when it appears; the control is marked invalid |

Field passes `aria-describedby`, `hasError` and `required` to its child, so set the error and `required` here and not on the control. A description the child already has is kept, and read before the help and the error. No production caller passes `helperText` on 2026-12-25; it is kept because a form that needs help text must join it to the control, which Field does (#511).

`required` does not check the value. The form does that, and sets `errorMessage`.

## States

| State | Set by |
|---|---|
| Error | `errorMessage` |

Focus and disabled belong to the control.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| More than one child, or none | unenforced: React throws an error when it draws the field |
| `htmlFor` that is not the child's `id` | unenforced: the label is not joined to the control |
| `hasError` on the child | unenforced: Field replaces it |
| `required` on the child and not on Field | unenforced: the label has no star |
| A child that takes no `hasError` prop, such as a plain `<input>` | unenforced: React warns, the error look is lost, and `aria-invalid` is not set. With `required`, it gets the browser's own check and message |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `label` | `string` | yes |  | Label text |
| `htmlFor` | `string` | yes |  | Must match the control's id |
| `helperText` | `string` | no |  | Optional guidance text below the control |
| `errorMessage` | `string` | no |  | Validation error — shown below helperText if present |
| `required` | `boolean` | no | `false` | Marks the label with a star and the control as required |
| `children` | `React.ReactNode` | yes |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
7 render sites in 2 files, counted by `pnpm ds:usage Field`.
<!-- /generated:calls -->

## Sources


- Caller: `apps/web/src/components/Form.jsx`.
