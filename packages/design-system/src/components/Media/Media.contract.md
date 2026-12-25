# Media contract

Contract format: `docs/briefs/design-system/ds-backbone-prd.md` §4. Props and Call sites are generated: run `pnpm validate:contracts -- --write Media`, never edit them by hand.

Last verified: 2026-12-25

## Meaning

Media is the figure that shows one image, with an optional colour treatment, caption and label over it.

## Use for

- An image in body text or a page section: `src` and `alt`, with `width` and `height` so the page does not move as it loads.
- An image with a brand treatment: `overlay`.
- An image cropped to a shape: `aspectRatio`, with `hotspot` for the point to keep in view.
- An AI-made image: `label` for the mark over it, and `provenance` for the stamped copies.

## Not for

- A person's picture: use Avatar.
- An image that opens at full size: the caller opens ImageLightbox when the image is clicked.
- A diagram drawn from text: use MermaidDiagram in the web app.
- An icon: use the icon set.

## Variants

`overlay.type` sets the treatment.

| Overlay | Look |
|---|---|
| None, or `none` | The image as it is |
| `duotone-featured` | A pink to seafoam gradient over the image's own colours |
| `duotone-subtle` | A light gradient over a grey image |
| `duotone-extreme` | The image redrawn in pink and seafoam only |
| `dark-scrim` | Dark at the bottom, clear at the top |
| `greyscale` | No colour |
| `color` | One colour over the image, at `overlayOpacity` from 0 to 100 |

`overlay.panel` is not drawn here. The caller reads it to draw a panel behind text placed over the image.

Older names still work: `duotone` with `duotonePreset`, `duotone-standard`, `greyscale-panel`, `color` for `overlayColor` and `opacity` for `overlayOpacity`. Do not use them in new code.

`bleed`, `hoverScale` and `sizes` have no production caller on 2026-12-25. `className` is for placement in a parent layout.

## States

An image with a treatment zooms in slowly on hover; `hoverScale={false}` stops it, and so does a reader's reduced-motion setting. A `greyscale` image returns to full colour on hover. Media is not a control. It draws nothing without a `src`. The image loads only when it is near the screen.

## Forbidden combinations

| Combination | Enforced by |
|---|---|
| Empty `alt` on an image that carries meaning | unenforced: `pnpm validate:content` checks published images |
| `duotonePreset="custom"` without `customGradient` | unenforced: the standard gradient is drawn |
| `overlayColor` or `overlayOpacity` with any type but `color` | unenforced: ignored |
| `blendMode` with any type but `color` | unenforced: ignored |
| `sizes` without `provenance` | unenforced: ignored |
| `caption` with `aspectRatio` | unenforced: the caption is cut off (#510) |
| `caption` with a duotone, `dark-scrim` or `color` treatment | unenforced: the treatment covers the caption (#510) |

## Props

<!-- generated:props -->
| Prop | Type | Required | Default | Note |
|---|---|---|---|---|
| `src` | `string` | yes |  | Image source URL |
| `alt` | `string` | yes |  | Alt text for accessibility |
| `caption` | `string` | no |  | Optional caption below the image |
| `overlay` | `OverlayConfig` | no |  | Overlay configuration (duotone or colour) |
| `aspectRatio` | `string` | no |  | CSS aspect-ratio (e.g. '21/9', '16/9', '1/1') |
| `hotspot` | `{ x: number; y: number; }` | no |  | The point to keep in view when the image is cropped, x and y from 0 to 1. |
| `hoverScale` | `boolean` | no |  | Zoom on hover. |
| `className` | `string` | no |  |  |
| `bleed` | `boolean` | no |  | Full-bleed mode — zero border-radius and no margin. |
| `width` | `number` | no |  | Intrinsic image width — rendered as <img width=""> for CLS prevention (SUG-63) |
| `height` | `number` | no |  | Intrinsic image height — rendered as <img height=""> for CLS prevention (SUG-63) |
| `label` | `MediaLabelProps` | no |  | A MediaLabel laid over the image. |
| `provenance` | `{ width: number; url: string; }[]` | no |  | Stamped copies of the image, served instead of `src`. |
| `sizes` | `string` | no |  | `sizes` for the provenance srcset. |
<!-- /generated:props -->

## Call sites

<!-- generated:calls -->
24 render sites in 5 files, counted by `pnpm ds:usage Media`.
<!-- /generated:calls -->

## Sources


- `parseOverlay` and `getOverlayStyles` in `Media.tsx`.
- `label` and `provenance`: ST-178, ST-183, and `aiMediaProps` in `apps/web/src/lib/provenance.js`.
