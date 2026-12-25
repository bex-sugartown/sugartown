# Divider contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Divider`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Divider is the thin horizontal line that marks a change of subject within a text.

## Use for

- A break between two parts of a text, or a line at the end of one: `style: 'default'`.
- A lighter break within one part: `style: 'subtle'`.

## Not for

- The only sign that a new section starts: use a heading. A line above the heading is optional.
- Space between blocks: the page layout sets it.
- The edge of a box or a list: use that component's own border.

## Variants

| Style | Look |
|---|---|
| `default` | A tinted line across the text column, with space above and below |
| `subtle` | The same line at 40% opacity |

## States

None. It is an `<hr>`, which a screen reader announces as a separator.

## Forbidden combinations

None.

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `value` | `{ style?: 'default' \| 'subtle'; }` | no |  | The rule's settings. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
4 render sites in 3 files, counted by `pnpm ds:usage Divider`.
<!-- /generated:calls -->

## Sources


- It lives in `apps/web` because it reads the editor's `value.style` and shares its stylesheet with the text renderer (#511).
- Drawn by the two text renderers: `PageSections.jsx` and `apps/web/src/lib/portableTextComponents.jsx`.
- Styles: `portableTextComponents.module.css`.
