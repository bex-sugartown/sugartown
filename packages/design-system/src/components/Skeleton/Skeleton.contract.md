# Skeleton contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Skeleton`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Skeleton is the grey moving shape that holds the place of a line, a block or a circle while content loads.

## Use for

- A line of text on its way: `variant="text"`.
- A picture or a panel on its way: `variant="block"`, with the `height` it will have.
- A round picture on its way: `variant="circle"`.
- A whole card: several of these in the layout the card will have.

## Not for

- A StatTile that is loading: pass its `loading` prop, which draws its own bars.
- A task that is under way, such as an upload. A Skeleton says that something is coming, not how far along it is.
- Content that failed to load, or that is empty: say so in words.

## Variants

| Variant | Size when none is set |
|---|---|
| `text` (default) | One line high, full width |
| `block` | `--st-space-8` high, full width |
| `circle` | `--st-space-6` across |

`width` and `height` take any CSS length. Set them to the size of the content, so the page does not move when it arrives. `className` is for placement in a parent layout.

No page uses Skeleton on 2026-12-25. It is kept because it is the only general loading placeholder (#485).

## States

None. A Skeleton is not a control, and screen readers skip it: `aria-hidden` is always set. The page must say that it is loading, for example with `aria-busy` on the part that waits.

With reduced motion set, the shine should stop and does not: the global rule shortens it to 0.01ms and it repeats without end (#510).

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `variant="circle"` with only one of `width` and `height` | unenforced: an oval is drawn |
| Skeletons with nothing that tells a screen reader the page is loading | unenforced: the reader hears nothing |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `variant` | `SkeletonVariant` | no | `'text'` |  |
| `width` | `string` | no |  | Width as a CSS value — defaults vary by variant |
| `height` | `string` | no |  | Height as a CSS value — defaults vary by variant |
| `className` | `string` | no |  |  |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
5 render sites in 1 files, counted by `pnpm ds:usage Skeleton`.
<!-- /generated:calls -->

## Sources

- `Skeleton.module.css`.
- Kept with no production use: #485, #506.
