# HelperText contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write HelperText`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

HelperText is the line of guidance below one form control placed outside a Field.

## Use for

- What the reader needs to know before answering, such as a format or why it is asked: set `id`, and the control's `aria-describedby` to the same value.

## Not for

- An Input or a Textarea: use Field's `helperText`, which joins the two for you.
- What went wrong: use ErrorMessage.
- The name of the control: use Label.
- Advice about the whole form: use Callout.

## Variants

One: small, muted text.

No page uses HelperText on 2026-12-25. It is kept for a control placed outside Field (#485). `className` is for placement in a parent layout.

## States

None.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| An `id` that no control names in `aria-describedby` | unenforced: a screen reader does not read the text with the control |
| HelperText inside Field | unenforced: Field joins only its own help text to the control |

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
0 render sites in 0 files, counted by `pnpm ds:usage HelperText`.
<!-- /generated:calls -->

## Sources

- Kept with no production use: #485, #506.
- The help text Field draws: `Field.tsx`.
