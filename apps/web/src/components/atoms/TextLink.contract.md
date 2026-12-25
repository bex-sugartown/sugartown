# TextLink contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write TextLink`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

TextLink is the text that takes the reader to another page, in this site or outside it.

## Use for

- A link in the header strip or the footer, whose text and address come from site settings: `label` and `url`.

## Not for

- A link inside body text: the text renderer draws it with LinkAnnotation.
- A call to action: use Button with `href`.
- A tag or a filter: use Chip.
- An item of the main menu: use NavigationItem.
- An action on this page: use Button.

## Variants

The kind of link follows from `url`.

| Form | Set by | Drawn as |
|---|---|---|
| Internal | A path, such as `/articles` | A router link, which does not reload the page |
| External | A URL with a protocol, `mailto:` and `tel:` included | An `<a>` that opens a new tab with `rel="noopener noreferrer"` |
| New tab | `openInNewTab` | The same as external, for a path too |
| No address | No `url` | The text alone, in the link's colour |

`className` adds the caller's own look.

## States

| State | Look |
|---|---|
| Rest | Brand text colour, no underline |
| Hover | Slightly faded |
| Focus | Focus ring |

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| `openInNewTab` without `url` | unenforced: an `<a>` with no address is drawn, which the keyboard cannot reach |
| An empty `label` | unenforced: the link has no name |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `label` | `ReactNode` | no |  | The link text. |
| `url` | `string` | no |  | Destination. |
| `openInNewTab` | `boolean` | no |  | Opens an internal page in a new tab too. |
| `className` | `string` | no | `''` | The caller's own look, such as the footer's. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
2 render sites in 2 files, counted by `pnpm ds:usage TextLink`.
<!-- /generated:calls -->

## Sources


- `isExternalUrl` in `apps/web/src/lib/linkUtils.js`.
- It lives in `apps/web` because it uses React Router and `linkUtils` (#511).
- Named TextLink, not Link, since #511. The design system has its own Link (`packages/design-system/src/link/Link.tsx`), which picks the element for other components and draws no style of its own. This contract is not about that one.
