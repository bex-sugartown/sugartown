# Button contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Button`, never edit them by hand.

Last verified: 2026-12-30

## Meaning

Button is the control that starts an action or goes to a place, drawn as a solid or outlined block with an uppercase label.

## Use for

- The main action on a surface: `variant="primary"`.
- A supporting, high-visibility action beside a primary: `variant="secondary"`.
- A low-emphasis action, or one over a dark surface: `variant="tertiary"`.
- A call to action that goes to a URL: pass `href`. Internal paths go through the DS link seam; external URLs and `openInNewTab` open in a new tab with `rel="noopener noreferrer"`.
- A form submit or reset: `type="submit"` or `type="reset"`.

## Not for

- A label, filter, toggle or status: use Chip.
- An icon-only control: use IconButton.
- A choice among a small set of views: use SegmentedControl.

## Variants

| Variant | Look | Job |
|---|---|---|
| `primary` (default) | Brand pink fill, white label | The one main action |
| `secondary` | Lime fill, dark label | Supporting, high-visibility action |
| `tertiary` | Transparent; maroon outline and label in light, lime in dark | Low emphasis, or over a dark surface |

`onClick` runs on a button and on a link; a link still navigates. `aria-*` and `data-*` attributes pass through to the element. Any other prop not in the table below is a type error, and `pnpm typecheck` applies that to `.jsx` callers.

Sizes: `sm`, `md` (default), `lg`. No production caller passes `size="lg"` or `type="reset"`: `lg` is kept as the top step of the scale, and `reset` because it is one of the element's own types (#511). `iconBefore` and `iconAfter` take a node beside the label.

## States

| State | All variants |
|---|---|
| Rest | The variant's fill and border |
| Hover | Darker pink fill (`primary`), brighter lime fill (`secondary`), grey outline and label (`tertiary`) |
| Pressed | The hover look plus the pressed shade |
| Focus | Focus ring only |
| Disabled | 45% opacity; a link ignores `disabled` |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `disabled` with `href` | unenforced: a link has no disabled state and the prop is ignored |
| `openInNewTab` without `href` | unenforced: ignored, because a button goes nowhere |
| `type` with `href` | unenforced: `type` applies to a button only |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `children` | `React.ReactNode` | yes |  |  |
| `onClick` | `() => void` | no |  | Called on click, on a button and on a link. |
| `variant` | `'primary' \| 'secondary' \| 'tertiary'` | no | `'primary'` |  |
| `size` | `'sm' \| 'md' \| 'lg'` | no | `'md'` |  |
| `disabled` | `boolean` | no | `false` |  |
| `className` | `string` | no | `''` |  |
| `style` | `React.CSSProperties` | no |  | Inline layout styles from the parent, such as `flex: 1` in a row of buttons. |
| `iconBefore` | `React.ReactNode` | no |  |  |
| `iconAfter` | `React.ReactNode` | no |  |  |
| `href` | `string` | no |  | Destination. |
| `openInNewTab` | `boolean` | no |  | Forces external-style rendering (`target="_blank" rel="noopener noreferrer"`) even for an internal href. |
| `type` | `'button' \| 'submit' \| 'reset'` | no | `'button'` |  |
| `aria-pressed` | `boolean` | no |  | Marks a button as chosen or not, in a list where one of them is selected (#612). |
| `aria-expanded` | `boolean` | no |  | A button that opens and closes something: whether it is open, and the id of what it opens (#609). |
| `aria-controls` | `string` | no |  |  |
| `aria-label` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
45 render sites in 17 files, counted by `pnpm ds:usage Button`.
<!-- /generated:calls -->

## Sources

- Looks and states: `Button.module.css`. 
- Decision (SUG-224 Phase 0, 2026-07-23): the merged Button is the only Button and owns its external-link handling.
