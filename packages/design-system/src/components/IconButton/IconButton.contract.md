# IconButton contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write IconButton`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

IconButton is the square or round control that holds one icon and no visible text, so its accessible name must come from `aria-label`.

## Use for

- A single action shown as an icon: close, copy, open a menu.
- A toggle that is on or off: pass `selected`; the button reports `aria-pressed`.
- A link that looks like an icon button: pass `href`; a selected link reports `aria-current="page"`.
- One option in a set of views, inside SegmentedControl with `variant="icon"`.

## Not for

- An action with a visible text label: use Button.
- A label, filter or status: use Chip.
- A control whose icon alone is ambiguous and has no `aria-label`: every IconButton needs one.

## Variants

| Variant | Prop | Look |
|---|---|---|
| Square (default) | `shape="square"` | Square, hairline border |
| Circle | `shape="circle"` | Round, same border |

Selected adds a solid fill. The element is a `<button type="button">`, or a link when `href` is set.

Any other prop passes straight to the element, such as `title` or `aria-expanded`, and TypeScript does not check it. `className` is for placement in a parent layout. No production caller passes `disabled` on 2026-12-25; it is kept because a button can be unavailable (#511).

## States

| State | Look |
|---|---|
| Rest | Hairline border, muted icon |
| Hover and focus | The ST-251 interaction contract (`docs/shipped/ST-251-ds-interaction-state-contract.md`) |
| Pressed | Pink border and the pressed shade |
| Selected | Solid fill; `aria-pressed` on a button, `aria-current="page"` on a link |
| Disabled | Button only; a link ignores `disabled` and `onClick` |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| No `aria-label` | tsc: IconButton.typetest.tsx |
| `disabled` or `onClick` with `href` | unenforced: both are ignored on a link |
| `selected` on a link without being the current page | unenforced: a link reports `aria-current` only when `selected` |

`tsc:` rows reach the components in this package (`pnpm typecheck`) and every render site in `apps/web`, `.jsx` included (`pnpm validate:ds-props`, #473). They do not reach this package's own story files, or a prop passed through an untyped spread.

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `children` | `React.ReactNode` | yes |  |  |
| `shape` | `'square' \| 'circle'` | no | `'square'` |  |
| `onClick` | `() => void` | no |  |  |
| `disabled` | `boolean` | no | `false` |  |
| `selected` | `boolean` | no |  | Toggle state. |
| `href` | `string` | no |  | Renders a link through the DS link seam instead of a button, in the same look (ST-425). |
| `className` | `string` | no | `''` |  |
| `aria-label` | `string` | yes |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
30 render sites in 5 files, counted by `pnpm ds:usage IconButton`.
<!-- /generated:calls -->

## Sources

- Interaction states: `docs/shipped/ST-251-ds-interaction-state-contract.md`.
- Link variant added in ST-425 with SegmentedControl.
