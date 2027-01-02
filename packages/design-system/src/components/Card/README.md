# Card

**Package:** `@sugartown/design-system`

Card is a frame with slots. It owns the border, padding, type scale, whole-card link and slot positions. It holds no content rules: chips, status, category, date and citations are drawn by the pattern that fills the slots. When to use it, variants, forbidden combinations and the props table are in [Card.contract.md](Card.contract.md).

## Anatomy

```
+--------------------------------------------------+
|  media slot       default: 16:9, full width      |
+--------------------------------------------------+
|  folio strip      showFolio: eyebrow and badge   |
+--------------------------------------------------+
|  header           eyebrow, badge slot, title     |
+--------------------------------------------------+
|  body             excerpt, then children         |
+- - - - - - - - - - - - - - - - - - - - - - - - - +
|  footer slot                                     |
+--------------------------------------------------+
```

With `variant="listing"` the media slot sits at the left, and the header, body and footer stack beside it.

### Layout rules

- The header and footer never shrink. The body grows to fill the space between them.
- No `min-height` on the card or its grid.
- With no footer, the body takes the footer's bottom padding.

## Media slot

Pass one image. Card sizes any `img` in the slot to fill a 16:9 box and crops it. Set `--st-card-thumb-position` on or above the image to move the crop. A wrapper around the image, for an overlay, needs `width: 100%` and `height: 100%`.

## Whole-card link

`href` puts an `::after` on the title link that covers the card. Links and buttons in the eyebrow, main and footer slots sit above it, so they keep their own clicks. Anything in the media slot sits under it. Never wrap a Card in an `<a>`: a link inside a link is invalid HTML.

An external `href` opens in a new tab with `rel="noopener noreferrer"`.

## Accessibility

- The root is an `<article>` and the title is an `<h3>`.
- The whole-card link's accessible name is the title.
- Give the `badge` Chip an `aria-label` that says what it means, such as "Status: validated".

## On the site

`apps/web/src/components/ContentCard.jsx` is the only production caller. It takes a card model, and `apps/web/src/lib/cardModel.jsx` builds that model from a content document or a card builder item.
