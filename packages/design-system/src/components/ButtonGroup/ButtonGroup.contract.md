# ButtonGroup contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write ButtonGroup`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

ButtonGroup is the row that sets the spacing and alignment of the buttons that belong together.

## Use for

- Two or three actions for one decision, such as Accept and Reject.
- The calls to action of a hero or a page section: `align="center"`.
- The actions of an error page.

## Not for

- A choice between views, where one stays selected: use SegmentedControl.
- A row of filters or tags: use Chip in a list.
- One button. It needs no group.
- Page layout.

## Variants

| Alignment | Result |
|---|---|
| `start` (default) | Buttons at the start of the row |
| `center` | Buttons in the middle |
| `end` | Buttons at the end; no production caller uses it on 2026-12-25 |

`wrap` is on by default, so buttons that do not fit move to a new line. `wrap={false}` keeps one line. `className` is for placement in a parent layout. ConsentBanner also uses it to keep its two buttons side by side on a small screen.

At 520px and below, the buttons stack and each takes the full width, whatever `align` and `wrap` say.

## States

None. The buttons have their own.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| More than one `variant="primary"` Button in a group | unenforced: Button allows one main action on a surface |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `children` | `React.ReactNode` | yes |  |  |
| `align` | `'start' \| 'center' \| 'end'` | no | `'start'` |  |
| `wrap` | `boolean` | no | `true` |  |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
8 render sites in 4 files, counted by `pnpm ds:usage ButtonGroup`.
<!-- /generated:calls -->

## Sources


- SUG-126 and SUG-224 Phase 3.
- Order of Button variants: `packages/design-system/src/components/Button/Button.contract.md`.
