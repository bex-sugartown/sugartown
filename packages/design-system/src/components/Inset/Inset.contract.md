# Inset contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Inset`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Inset is the passage set apart from the text around it by a rule down its left side.

## Use for

- A quotation: `variant="quote"`.
- The short summary at the top of an article, node, case study or page: `variant="summary"`.
- A definition that opens a glossary page: `variant="summary"` with its own `label`.

## Not for

- Advice, a warning or an aside: use Callout, which has a box.
- Code: use CodeBlock.
- Plain emphasis: use bold text.
- Indenting text for looks.

## Variants

| Variant | Look | Job | Element |
|---|---|---|---|
| `quote` (default) | Italic, muted | Someone else's words | `<blockquote>` |
| `summary` | A label above larger upright text | The point of the page in a few lines | `<section>` named by the label |

`label` is drawn above the summary and names its region, "TL;DR" by default. It is not a heading. `citation` names a quotation's source below it; no production caller passes it on 2026-12-25. `className` is for placement in a parent layout.

## States

None. An Inset is not a control.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `label` with `variant="quote"` | unenforced: ignored |
| `citation` with `variant="summary"` | unenforced: ignored |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `variant` | `InsetVariant` | no | `'quote'` | `quote` (default) or `summary`. |
| `children` | `React.ReactNode` | yes |  |  |
| `label` | `string` | no | `'TL;DR'` | Summary only: the visible label, which also names the region. |
| `citation` | `string` | no |  | Quote only: attribution, rendered as <footer><cite>. |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
13 render sites in 5 files, counted by `pnpm ds:usage Inset`.
<!-- /generated:calls -->

## Sources


- ST-292, which joined the old Blockquote and the summary.
- Rule width and colour: the `--st-blockquote-*` tokens.
