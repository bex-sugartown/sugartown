# Input contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Input`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Input is the box where a reader types one line of text.

## Use for

- A short answer, such as a name: `type="text"`.
- An answer with a known form: `type="email"`, `url`, `tel`, `number` or `search`, which gives a phone the right keyboard. `password` hides what is typed.
- An answer the browser may already know: `autoComplete`.

## Not for

- More than one line: use Textarea.
- A choice from a known set: use Radio, Checkbox or SegmentedControl.
- An input on its own. Put it in a Field, which gives it a name.

## Variants

| Type | Production use on 2026-12-25 |
|---|---|
| `text` (default) | The contact form |
| `email` | The contact form |
| `password`, `search`, `url`, `tel`, `number` | None |

Pass `value` with `onChange` when the caller holds the text, or `defaultValue` when it does not. `placeholder` is an example, never the label. `placeholder`, `defaultValue` and `onBlur` have no production caller on 2026-12-25; they are the element's own, kept as they are (#511).

## States

| State | Look |
|---|---|
| Hover | Stronger border |
| Focus | Border in the focus colour. In forced colours (Windows high contrast), a 2px outline as well |
| Required | No change of its own; Field draws the star. `aria-required` is set by Field |
| Error | Pink border and `aria-invalid`; set by Field. The border stays on hover. It is the same pink as focus, so Field's message is what says there is an error |
| Disabled | Half opacity and the "not allowed" pointer; no hover change |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| Input without a Field or a label for its `id` | unenforced: the box has no name |
| `value` with `defaultValue` | unenforced: React warns and uses `value` |
| `value` without `onChange` | unenforced: the reader cannot type |
| `required` as the only check | unenforced: it tells the reader, and does not stop the form being sent |
| `placeholder` in place of a label | unenforced: it goes when the reader types |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `type` | `InputType` | no | `'text'` |  |
| `id` | `string` | yes |  |  |
| `name` | `string` | no |  |  |
| `value` | `string` | no |  |  |
| `defaultValue` | `string` | no |  |  |
| `placeholder` | `string` | no |  |  |
| `disabled` | `boolean` | no | `false` |  |
| `required` | `boolean` | no | `false` | Says the control is required (`aria-required`); set by Field. |
| `hasError` | `boolean` | no | `false` | Error state — applies error border colour |
| `autoComplete` | `string` | no |  |  |
| `aria-describedby` | `string` | no |  |  |
| `onChange` | `React.ChangeEventHandler<HTMLInputElement, Element>` | no |  |  |
| `onBlur` | `React.FocusEventHandler<HTMLInputElement>` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
7 render sites in 2 files, counted by `pnpm ds:usage Input`.
<!-- /generated:calls -->

## Sources


- Caller: `apps/web/src/components/Form.jsx`.
