# Card contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Card`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Card is the frame for a content surface that summarises one item: a title, an optional link to the whole item, and slots that the caller fills.

## Use for

- One item in a grid (`variant="default"`) or a row (`variant="listing"`), with `href` when the card opens the item.
- A pattern that maps content onto a card. On the site that is ContentCard, which fills the slots with chips, status, category, date and citations.

## Not for

- A label or a count: use Chip.
- The metadata panel on a detail page: `apps/web/src/components/Ledger.tsx` does that job and does not render Card.
- A number with a label: use StatTile.
- Several links standing for the card: the card has one link, the whole-card `href`. Other links belong in a slot.

## Variants

| Variant | Job |
|---|---|
| `default` | Media above the text |
| `listing` | Media at the left of the text; the excerpt stops at three lines |

Modifiers: `density="compact"` reduces padding and type; `showFolio` moves the eyebrow and badge into a strip above the header, where a badge with no room beside the eyebrow goes on its own line (#510).

Slots: `media` (one image: `default` crops it to 16:9, `listing` fills the height of the row), `badge` (a Chip badge), `children` (under the excerpt), `footer` (held at the bottom, under a full-width dashed line; with `showFolio`, a tinted strip and no line). `className` is for placement in the parent grid; no production caller passes it on 2026-12-25.

## States

| State | Look |
|---|---|
| Rest | Per variant |
| Hover | Every card, linked or not: the border changes and the image zooms. With `href`, the title is underlined too |
| Focus | With `href`: a focus ring round the card |
| Pressed | With `href`: pink border and the pressed shade over the card's background, at any size. Images, chips, the folio strip and its footer keep their own. Muted text and links take the default text colour to keep 4.5:1 |

The hit area is the title link's `::after`, not a wrapping `<a>`.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| A content prop on Card (`tags`, `status`, `date`, `thumbnailUrl` and the others removed by #472). Put the content in a slot | `tsc: Card.typetest.tsx` |
| A variant other than `default` and `listing` | `tsc: Card.typetest.tsx` |
| A link in a slot without `position: relative; z-index: 1`, on a card with `href` | unenforced: the whole-card link covers it, so it cannot be clicked |
| A wrapping link around a Card | unenforced: breaks the single whole-card link |

`tsc:` rows reach the components in this package (`pnpm typecheck`) and every render site in `apps/web`, `.jsx` included (`pnpm validate:ds-props`, #473). They do not reach this package's own story files, or a prop passed through an untyped spread.

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `variant` | `'default' \| 'listing'` | no | `'default'` | Layout. |
| `density` | `'default' \| 'compact'` | no | `'default'` | 'compact' reduces padding and type scale. |
| `title` | `string` | yes |  | The card's heading. |
| `href` | `string` | no |  | Makes the whole card a link, through the title link's ::after rather than a wrapping <a>. |
| `eyebrow` | `React.ReactNode` | no |  | Small label above the title: text, or text with links. |
| `badge` | `React.ReactNode` | no |  | Badge slot, top right: a Chip `variant="badge"`. |
| `showFolio` | `boolean` | no | `false` | Moves the eyebrow and badge into a strip above the header, and draws rules between the parts. |
| `excerpt` | `string` | no |  | Short plain-text description under the title. |
| `media` | `React.ReactNode` | no |  | Media slot: one image, with any label or overlay on it. |
| `children` | `React.ReactNode` | no |  | Main slot, under the excerpt. |
| `footer` | `React.ReactNode` | no |  | Footer slot, held at the bottom of the card under a full-width line. |
| `className` | `string` | no |  | Extra class names for layout overrides from the parent grid. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
24 render sites in 6 files, counted by `pnpm ds:usage Card`.
<!-- /generated:calls -->

## Sources

- Component notes: `packages/design-system/src/components/Card/README.md`.
- Why the API was cut from 31 props to 12: #472, and `docs/reviews/2026-12-23-card-family-audit.md`.
- Open work touching cards: #69 (Ledger density) and #40 (card image from hero). Neither changes a prop on this contract today; if one does, update this file in the same change.
