# Callout contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Callout`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Callout is the boxed note that pulls one point out of the text around it, with a label beside it.

## Use for

- Background a reader can skip: `variant="info"`.
- Advice that makes the task easier: `variant="tip"`.
- Something that could go wrong: `variant="warn"`.
- Something that will cause loss or harm: `variant="danger"`.
- A message about the whole page or site, in one strip: `variant="banner"`.

## Not for

- A quotation, or the short summary at the top of an article: use Inset.
- An error on a form control: use Field's `errorMessage`.
- A section of ordinary content. A page where most text sits in callouts has none that stand out.
- A status on an item: use Chip.

## Variants

| Variant | Look | Job |
|---|---|---|
| `info` (default) | Pink top rule | Background |
| `tip` | Violet top rule | Advice |
| `warn` | Orange top rule | Risk |
| `danger` | Maroon top rule | Loss or harm |
| `banner` | A flat strip, with the label beside the text and above it on narrow screens | A message about the page or site |

The first four have a label column. `title` is the label. Without one the label is the variant's name. With one, only the colour shows the variant, so word the title to say what kind of point it is. `number` adds a folio above the label. `banner` has no default label, and draws `title` only when it is set.

The body goes in `children`. `content` is a shorthand that wraps the body in a paragraph, and no production caller passes it.

## States

None. A Callout is not a control. The first four variants are an `<aside>` with `role="note"`. `banner` has `role="status"`, so a screen reader may announce it when it appears. `role` and `ariaLabel` replace these when the job differs: the cookie banner is a named region.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `variant="banner"` with `number` | unenforced: the number is not drawn |
| `content` with `children` | unenforced: `children` are ignored |
| `role="region"` without `ariaLabel` | unenforced: a region needs a name |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `variant` | `CalloutVariant` | no | `'info'` | Colour variant. |
| `number` | `React.ReactNode` | no |  | Folio number rendered above the label, e.g. §01. |
| `title` | `string` | no |  | Label text. |
| `content` | `React.ReactNode` | no |  | Body text convenience — wrapped in a <p>. |
| `children` | `React.ReactNode` | no |  | Body content. |
| `role` | `string` | no |  | ARIA role override. |
| `ariaLabel` | `string` | no |  | Accessible name, e.g. with `role="region"`. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
24 render sites in 9 files, counted by `pnpm ds:usage Callout`.
<!-- /generated:calls -->

## Sources


- Row format: SUG-99, and SUG-231 Phase 3, which made the package copy the only one.
- `role` and `ariaLabel`: SUG-202.
