# Divider contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Divider`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Divider is the thin horizontal line that separates two parts of a text, a menu or a panel.

## Use for

- A break between two parts of a text, or a line at the end of one: `style: 'default'`.
- A lighter break within one part: `style: 'subtle'`.
- A line between items in a menu or a panel: `color="grey"`, with `spacing="none"` when the parent sets the gaps.

## Not for

- The only sign that a new section starts: use a heading. A line above the heading is optional.
- Space between blocks: the page layout sets it.
- The edge of a box, or the rows of a List or Table: use that component's own border.
- A grey line in an article: the editor's Divider block is always pink.

## Variants

| Style | Look |
|---|---|
| `default` | A pink line across its container, with space above and below |
| `subtle` | The same line at 40% opacity |

`color="grey"` draws either style in neutral grey. `spacing="none"` removes the space above and below.

## States

None. It is an `<hr>`, which a screen reader announces as a separator.

## Forbidden combinations

None.

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `value` | `{ style?: 'default' \| 'subtle'; }` | no |  | The rule's settings. |
| `color` | `'pink' \| 'grey'` | no | `'pink'` | `pink` for body text, `grey` for menus, lists and panels. |
| `spacing` | `'section' \| 'none'` | no | `'section'` | `section` leaves the page's section gap above and below; `none` when the parent sets the spacing. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
6 render sites in 5 files, counted by `pnpm ds:usage Divider`.
<!-- /generated:calls -->

## Sources


- It lives in `apps/web` because it reads the editor's `value.style` and shares its stylesheet with the text renderer (#511).
- Drawn by the two text renderers, `PageSections.jsx` and `apps/web/src/lib/portableTextComponents.jsx`, and by `DrawerNav.jsx` (#514).
- Styles: `portableTextComponents.module.css`.
