import React from 'react';
import styles from './Chip.module.css';
import { Link } from '../../link/Link';

/** Named color presets for the Chip component. */
export type ChipColor = 'pink' | 'seafoam' | 'lime' | 'violet' | 'amber' | 'grey';

/** Status values for rule-dot chips */
export type ChipStatus = 'evergreen' | 'validated' | 'exploring' | 'active' | 'draft' | 'deprecated';

/** Props every Chip takes, whatever its job. */
interface ChipBaseProps {
  /** Text label displayed inside the chip */
  label?: string;
  /** Child content. Takes precedence over `label`. Rule-dot chips use it for their text; any chip can use it for an icon or a count beside the text (ST-228). */
  children?: React.ReactNode;
  /** Status key for the semantic dot color. Only meaningful when variant="badge". */
  status?: ChipStatus;
  /** @deprecated No visual effect since ST-150: the first tag looks like every other tag. Kept so existing callers compile. */
  featured?: boolean;
  /** Selected state — a solid reversed chip (text colour as fill, canvas as label). With `color` set, the fill is that colour with a white label. */
  isActive?: boolean;
  /**
   * Named color preset from the Sugartown palette (opt-in tint).
   * Chips without `color` are neutral. On default and tag chips: tints the chip surface (border, label, light fill) via --chip-color.
   * On variant="badge": drives dot color instead of chip surface.
   */
  color?: ChipColor;
  /**
   * Optional hex colour to override the default pink accent.
   * Takes precedence over the `color` preset prop.
   */
  colorHex?: string;
  /**
   * Project dot-color mode (SUG-118). When provided, renders the rule-dot
   * chassis with a 6px circular dot at this hex color (from Sanity project.colorHex).
   * No token needed — color is injected inline via --chip-dot CSS custom property.
   */
  dotColor?: string;
  /**
   * Size variant. Defaults to 'md'. 'fluid' (ST-181) sizes the type from the nearest
   * container (`clamp(9px, 3.2cqw, 14px)`), has no minimum height, and is meant for labels laid
   * over an image inside a `container-type: inline-size` frame, such as MediaLabel.
   */
  size?: 'sm' | 'md' | 'fluid';
  /** Dark fill with white text, for chips laid over an image (ST-181). Omit for the default light chassis. */
  tone?: 'inverse';
  /** Extra class names (for external layout overrides) */
  className?: string;
  /** Accessible label when the visible text alone is insufficient */
  'aria-label'?: string;
  /**
   * For a chip that opens a drawer or menu (ST-228). When set, the button reports
   * `aria-expanded` instead of `aria-pressed`. Only meaningful with `onClick`.
   */
  'aria-expanded'?: boolean;
}

/** Interaction props. A status badge never takes them (ST-361; Friedman 2025, GOV.UK Tag: a badge is always static). */
interface ChipInteractionProps {
  /**
   * When provided, the chip renders as a link.
   * Pass a full URL. The element is resolved through the DS link seam:
   * the app's injected link component, or <a href> when none is injected.
   */
  href?: string;
  /**
   * When provided (and no href), the chip renders as a <button>.
   * Useful for filter toggles or any click-to-select interaction.
   */
  onClick?: () => void;
}

/**
 * Status badge: static. Uppercase mono, bold, with a status dot. `href` and `onClick` are a type error.
 */
interface ChipBadgeProps extends ChipBaseProps {
  /** Rule-dot status badge (SUG-88). */
  variant: 'badge';
  href?: never;
  onClick?: never;
}

/**
 * Tag, filter chip, or default chip.
 * - `tag`: display tag (no `href`/`onClick`) or link tag (`href`).
 * - `filter`: a toggle button (`onClick` + `isActive`), the same uppercase mono look as a badge (ST-361).
 * - omitted: the default color-mix chip, used for menu chips (`onClick` + `aria-expanded`).
 */
interface ChipOtherProps extends ChipBaseProps, ChipInteractionProps {
  variant?: 'tag' | 'filter';
}

export type ChipProps = ChipBadgeProps | ChipOtherProps;

/** Status dot class. The tsup build exports class names camelCased (`dotValidated`), Vite keeps them as written (`dot-validated`); try both so the dot shows in the site and in Storybook. */
function dotStatusClass(status: string): string {
  const s = styles as Record<string, string>;
  return s[`dot-${status}`] ?? s[`dot${status.charAt(0).toUpperCase()}${status.slice(1)}`] ?? '';
}

export const Chip: React.FC<ChipProps> = ({
  variant,
  status,
  featured,
  dotColor,
  label,
  children,
  href,
  onClick,
  isActive = false,
  color,
  colorHex,
  size = 'md',
  tone,
  className,
  'aria-label': ariaLabel,
  'aria-expanded': ariaExpanded,
}) => {
  const isBadge = variant === 'badge';
  const isFilter = variant === 'filter';
  const isInteractive = Boolean(href || onClick);
  const isRuleDot = isBadge || isFilter || variant === 'tag';
  const isDotColor = Boolean(dotColor);
  // When variant="badge" and color/colorHex is provided, color overrides the status dot token.
  const hasColorDot = isBadge && Boolean(color || colorHex);
  // tag + color: use the color-mix system instead of neutral ruleDot chassis
  const tagWithColor = variant === 'tag' && Boolean(color || colorHex);

  const classNames = [
    styles.chip,
    isRuleDot && !tagWithColor && styles.ruleDot,
    isBadge && styles.variantStatus,
    isFilter && styles.variantFilter,
    variant === 'tag' && styles.variantTag,
    featured && variant === 'tag' && !tagWithColor && styles.featured,
    isDotColor && styles.ruleDot,
    isDotColor && styles.dotColor,
    isInteractive && styles.interactive,
    isActive && styles.active,
    (((!isRuleDot && !isDotColor) || tagWithColor) && (color || colorHex)) && styles.tinted,
    size === 'sm' && styles.sm,
    size === 'fluid' && styles.sizeFluid,
    tone === 'inverse' && styles.toneInverse,
    // Color class: default chips, OR status chips where color overrides the dot, OR tag+color
    (!isRuleDot && !isDotColor || hasColorDot || tagWithColor) && color && styles[color as string],
    hasColorDot && styles.colorDot,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const chipStyle = isDotColor
    ? ({ '--chip-dot': dotColor } as React.CSSProperties)
    : (colorHex && (!isRuleDot || hasColorDot || tagWithColor))
      ? ({ '--chip-color': colorHex } as React.CSSProperties)
      : undefined;

  // Render dot for badge chips: use status token class unless color overrides it.
  const dotEl = (isBadge && (status || hasColorDot))
    ? <span
        className={`${styles.dot} ${!hasColorDot && status ? dotStatusClass(status) : ''}`}
        aria-hidden="true"
      />
    : isDotColor
      ? <span className={styles.dot} aria-hidden="true" />
      : null;

  const content = (isRuleDot || isDotColor)
    ? <>{dotEl}{children ?? label}</>
    : (children ?? label);

  if (href) {
    return (
      <Link href={href} className={classNames} style={chipStyle} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={classNames}
        style={chipStyle}
        aria-label={ariaLabel}
        aria-pressed={ariaExpanded === undefined ? isActive : undefined}
        aria-expanded={ariaExpanded}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={classNames} style={chipStyle} aria-label={ariaLabel}>
      {content}
    </span>
  );
};
