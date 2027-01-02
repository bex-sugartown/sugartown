import React from 'react';
import styles from './Media.module.css';
import { MediaLabel } from '../MediaLabel';
import type { MediaLabelProps } from '../MediaLabel';

/**
 * Media — Sugartown Design System
 *
 * Responsive figure with optional duotone or colour overlay.
 *
 * Duotone uses canonical brand colours: #ff247d (Pink) + #2bd4aa (Seafoam).
 * The legacy #ED008E is deprecated — all gradients use the unified palette.
 *
 * Canonical CSS: artifacts/style 260118.css §st-media--duotone
 */

export interface OverlayConfig {
  /** The treatment. The same values as the `type` field of Studio's `mediaOverlay`. */
  type: 'duotone-featured' | 'duotone-subtle' | 'duotone-extreme' | 'dark-scrim' | 'greyscale' | 'color' | 'none';
  /** Renders an additional panel treatment alongside the overlay (consumed by CardBuilderSection/PageSections). */
  panel?: boolean;
  /** For the `color` type: a CSS colour. */
  overlayColor?: string;
  /** For the `color` type: opacity from 0 to 100. Defaults to 50. */
  overlayOpacity?: number;
  /** For the `color` type: a CSS blend mode. Defaults to `normal`. */
  blendMode?: string;
}

export interface MediaProps {
  /** Image source URL */
  src: string;
  /** Alt text for accessibility */
  alt: string;
  /** Optional caption below the image */
  caption?: string;
  /** Overlay configuration (duotone or colour) */
  overlay?: OverlayConfig;
  /** CSS aspect-ratio (e.g. '21/9', '16/9', '1/1') */
  aspectRatio?: string;
  /** The point to keep in view when the image is cropped, x and y from 0 to 1. Defaults to the centre. */
  hotspot?: { x: number; y: number };
  /** Zoom on hover. On by default when an overlay is set. */
  hoverScale?: boolean;
  className?: string;
  /** Intrinsic image width — rendered as <img width=""> for CLS prevention (SUG-63) */
  width?: number;
  /** Intrinsic image height — rendered as <img height=""> for CLS prevention (SUG-63) */
  height?: number;
  /** A MediaLabel laid over the image. Sugartown passes the AI-generated label here (ST-183). */
  label?: MediaLabelProps;
  /**
   * Stamped copies of the image, served instead of `src`. Each has the mark baked in and IPTC
   * metadata in the file (ST-178).
   */
  provenance?: { width: number; url: string }[];
  /** `sizes` for the provenance srcset. Defaults to the 900px article column. */
  sizes?: string;
}

/**
 * CSS custom properties for duotone presets.
 * Uses canonical #ff247d (pink) and #2bd4aa (seafoam) with alpha channels.
 */
const DUOTONE_PRESETS: Record<string, { start: string; end: string }> = {
  featured: {
    start: 'var(--st-media-duotone-featured-start, rgba(255, 36, 125, 0.70))',
    end: 'var(--st-media-duotone-featured-end, rgba(43, 212, 170, 0.50))',
  },
  subtle: {
    start: 'var(--st-media-duotone-subtle-start, rgba(255, 36, 125, 0.30))',
    end: 'var(--st-media-duotone-subtle-end, rgba(43, 212, 170, 0.25))',
  },
  extreme: {
    start: 'var(--st-media-duotone-extreme-start, rgba(255, 36, 125, 0.85))',
    end: 'var(--st-media-duotone-extreme-end, rgba(43, 212, 170, 0.70))',
  },
};

/** Split an overlay type into the treatment and, for a duotone, its preset: `duotone-subtle` is `duotone` and `subtle`. */
export function parseOverlay(overlay?: OverlayConfig): { parsedType: string | null; preset?: string; showPanel: boolean } {
  if (!overlay?.type || overlay.type === 'none') return { parsedType: null, showPanel: false };

  const showPanel = overlay.panel ?? false;
  const { type } = overlay;

  if (type === 'dark-scrim' || type === 'greyscale' || type === 'color') return { parsedType: type, showPanel };

  const preset = type.replace('duotone-', '');
  if (preset in DUOTONE_PRESETS) return { parsedType: 'duotone', preset, showPanel };

  return { parsedType: null, showPanel: false };
}

export function getOverlayStyles(overlay: OverlayConfig): React.CSSProperties {
  const { parsedType, preset } = parseOverlay(overlay);

  if (parsedType === 'duotone' && preset) {
    const { start, end } = DUOTONE_PRESETS[preset];
    const styles: Record<string, string> = {
      '--st-media-overlay-gradient': `linear-gradient(135deg, ${start}, ${end})`,
    };
    // "featured" (Studio label: Duotone) preserves image color depth
    if (preset === 'featured') {
      styles['--st-media-duotone-grayscale'] = '0%';
    }
    return styles as React.CSSProperties;
  }

  if (parsedType === 'dark-scrim') {
    return {
      '--st-media-overlay-gradient': 'var(--st-media-scrim-dark, linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.25) 50%, transparent 100%))',
    } as React.CSSProperties;
  }

  if (parsedType === 'color') {
    const alpha = (overlay.overlayOpacity ?? 50) / 100;
    return {
      '--st-media-overlay-color': overlay.overlayColor ?? 'rgba(0, 0, 0, 0.5)',
      '--st-media-overlay-opacity': String(alpha),
      '--st-media-overlay-blend': overlay.blendMode ?? 'normal',
    } as React.CSSProperties;
  }

  return {} as React.CSSProperties;
}

/**
 * SVG duotone filter — true colour remap via feComponentTransfer.
 * Maps shadow→pink (#ff247d), highlight→seafoam (#2bd4aa).
 */
let svgFilterInjected = false;
const SVG_FILTER_ID = 'st-duotone-extreme';
/** The filter's markup, for a page built to HTML before any script runs. */
export const EXTREME_FILTER_MARKUP = `
  <filter id="${SVG_FILTER_ID}" color-interpolation-filters="sRGB">
    <feColorMatrix type="saturate" values="0" />
    <feComponentTransfer>
      <feFuncR type="table" tableValues="1.0 0.17" />
      <feFuncG type="table" tableValues="0.14 0.83" />
      <feFuncB type="table" tableValues="0.49 0.67" />
    </feComponentTransfer>
  </filter>
`;
export function ensureSvgFilter(): void {
  if (svgFilterInjected || typeof document === 'undefined') return;
  svgFilterInjected = true;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  svg.innerHTML = EXTREME_FILTER_MARKUP;
  document.body.appendChild(svg);
}

export function Media({
  src,
  alt,
  caption,
  overlay,
  aspectRatio,
  hotspot,
  hoverScale,
  className,
  width,
  height,
  label,
  provenance,
  sizes,
}: MediaProps) {
  if (!src) return null;

  const { parsedType, preset } = parseOverlay(overlay);
  const isDuotone = parsedType === 'duotone';
  const isExtremeSvg = isDuotone && preset === 'extreme';
  const isColorOverlay = parsedType === 'color';
  const isDarkScrim = parsedType === 'dark-scrim';
  const isGreyscale = parsedType === 'greyscale';
  const hasOverlay = isDuotone || isDarkScrim || isColorOverlay || isGreyscale;
  const shouldScale = hoverScale ?? hasOverlay;

  if (isExtremeSvg) ensureSvgFilter();

  const frameClassNames = [
    styles.frame,
    isDuotone ? styles.duotone : '',
    isExtremeSvg ? styles.duotoneExtreme : '',
    isDarkScrim ? styles.darkScrim : '',
    isGreyscale ? styles.greyscale : '',
    isColorOverlay ? styles.colorOverlay : '',
    shouldScale ? styles.hoverScale : '',
  ]
    .filter(Boolean)
    .join(' ');

  const frameStyle: React.CSSProperties = {
    ...(aspectRatio ? { aspectRatio } : {}),
    ...(overlay ? getOverlayStyles(overlay) : {}),
  };

  // Translate Sanity hotspot (x, y: 0–1) to CSS object-position for object-fit: cover.
  // Defaults to center when no hotspot is defined.
  const imgStyle: React.CSSProperties = hotspot
    ? { objectPosition: `${(hotspot.x * 100).toFixed(1)}% ${(hotspot.y * 100).toFixed(1)}%` }
    : {};

  // Stamped copies replace the Sanity image URL: that CDN strips embedded metadata.
  const stamped = provenance?.length
    ? [...provenance].sort((a, b) => a.width - b.width)
    : null;
  const imageSrc = stamped ? (stamped.find((p) => p.width >= 960) ?? stamped[stamped.length - 1]).url : src;
  const imageSrcSet = stamped ? stamped.map((p) => `${p.url} ${p.width}w`).join(', ') : undefined;

  const image = (
    <img
      src={imageSrc}
      {...(imageSrcSet ? { srcSet: imageSrcSet, sizes: sizes ?? '(min-width: 900px) 900px, 100vw' } : {})}
      alt={alt}
      className={styles.image}
      style={imgStyle}
      {...(width ? { width } : {})}
      {...(height ? { height } : {})}
      loading="lazy"
      decoding="async"
    />
  );

  const picture = label ? (
    <div className={styles.labelFrame}>
      {image}
      <MediaLabel {...label} />
    </div>
  ) : (
    image
  );
  const figureClass = [styles.figure, className].filter(Boolean).join(' ');

  // With a caption the treatment and the crop go on a frame inside the figure, so neither touches the caption (#510).
  if (caption) {
    return (
      <figure className={figureClass}>
        <div className={frameClassNames} style={frameStyle}>{picture}</div>
        <figcaption className={styles.caption}>{caption}</figcaption>
      </figure>
    );
  }

  return (
    <figure className={`${figureClass} ${frameClassNames}`} style={frameStyle}>
      {picture}
    </figure>
  );
}
