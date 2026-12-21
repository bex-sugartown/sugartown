# Button contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Button`, never edit them by hand.

Last verified: 2026-12-21

## Meaning

Button is the control that starts an action or goes to a place, drawn as a solid or outlined block with an uppercase label.

## Use for

- A primary action on a surface: `variant="primary"`, one per surface.
- A supporting, high-visibility action beside a primary: `variant="secondary"`.
- A low-emphasis action, or one over a dark surface: `variant="tertiary"`.
- A call to action that goes to a URL: pass `href`. Internal paths go through the DS link seam; external URLs and `openInNewTab` open in a new tab with `rel="noopener noreferrer"`.
- A form submit or reset: `type="submit"` or `type="reset"`.

## Not for

- A label, filter, toggle or status: use Chip.
- An icon-only control: use IconButton.
- A choice among a small set of views: use SegmentedControl.
- Two primary buttons on one surface: demote one to `secondary` or `tertiary`.

## Variants

| Variant | Look | Job |
|---|---|---|
| `primary` (default) | Brand pink fill, white label | The one main action |
| `secondary` | Lime fill, dark label | Supporting, high-visibility action |
| `tertiary` | Transparent, pink outline and label | Low emphasis, or over a dark surface |

Sizes: `sm`, `md` (default), `lg`. `iconBefore` and `iconAfter` take a node beside the label.

## States

| State | All variants |
|---|---|
| Rest | The variant's fill and border |
| Hover | Void fill, 2px lift, pink glow (primary); each variant's hover is in `BUTTON_SPEC.md` |
| Focus | Same as hover, plus a 2px outline |
| Disabled | `not-allowed` cursor; a link ignores `disabled` |

Per-variant token values are in `packages/design-system/src/components/Button/BUTTON_SPEC.md`.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `disabled` with `href` | unenforced: a link has no disabled state and the prop is ignored |
| `onClick` with `href` | unenforced: the click handler is not attached to a link |
| `type` with `href` | unenforced: `type` applies to a button only |
| Two `primary` buttons on one surface | unenforced: a design rule, no check |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `children` | `React.ReactNode` | yes |  |  |
| `onClick` | `() => void` | no |  |  |
| `variant` | `'primary' \| 'secondary' \| 'tertiary'` | no | `'primary'` |  |
| `size` | `'sm' \| 'md' \| 'lg'` | no | `'md'` |  |
| `disabled` | `boolean` | no | `false` |  |
| `className` | `string` | no | `''` |  |
| `iconBefore` | `React.ReactNode` | no |  |  |
| `iconAfter` | `React.ReactNode` | no |  |  |
| `href` | `string` | no |  | Destination. |
| `openInNewTab` | `boolean` | no |  | Forces external-style rendering (`target="_blank" rel="noopener noreferrer"`) even for an internal href. |
| `type` | `'button' \| 'submit' \| 'reset'` | no | `'button'` |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
41 render sites in 13 files, counted by `pnpm ds:usage Button`.
<!-- /generated:calls -->

## Sources

- Visual spec: `packages/design-system/src/components/Button/BUTTON_SPEC.md`.
- Decision (SUG-224 Phase 0, 2026-07-23): the merged Button is the only Button and owns its external-link handling.
