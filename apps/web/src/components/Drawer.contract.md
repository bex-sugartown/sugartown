# Drawer contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Drawer`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Drawer is the panel that slides in from the right edge of the screen and holds the page still until it closes.

## Use for

- The site's menu on a small screen.
- The filters of an archive page on a small screen.
- A page's side column on a small screen, when Sidebar hides it.

## Not for

- Content that fits on the page: leave it there.
- A picture at full size: use ImageLightbox.
- A message: use Callout.
- A side column on a wide screen: use Sidebar.

## Variants

One. `children` fill the panel below its heading, and the caller lays them out. The panel is 320px wide, or 85% of a narrower screen.

## States

| State | Result |
|---|---|
| Open | The panel is in view over a dimmed page, the page behind does not scroll, focus goes to the close button, and Tab stays inside the panel |
| Closed | The panel is off screen and hidden: its links leave the Tab order, screen readers do not find the dialog, and focus returns to where it was |

The close button, a click on the dimmed page and Escape all call `onClose`. The caller holds `open`, so the drawer stays open unless the caller changes it.

A closing drawer is hidden when its slide ends, after 300ms (#507). Tab skips links in a closed sub-menu.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| Two drawers open at once | unenforced: they cover each other, and Escape closes both |
| `onClose` that does not set `open` to false | unenforced: the reader cannot leave |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `label` | `string` | yes |  | The panel's visible heading and its accessible name. |
| `open` | `boolean` | yes |  | Whether the panel is shown. |
| `onClose` | `() => void` | yes |  | Called by the close button, a click on the overlay, and Escape. |
| `children` | `ReactNode` | no |  | The panel's body. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
6 render sites in 5 files, counted by `pnpm ds:usage Drawer`.
<!-- /generated:calls -->

## Sources


- It lives in `apps/web` because it uses that app's `useBodyScrollLock`, shared with ImageLightbox (#511).
- SUG-153. Callers: Header, PageSidebar, PlatformSidebar and ArchivePage.
- Scroll lock shared with ImageLightbox: #338.
- WAI-ARIA Authoring Practices, [Dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
