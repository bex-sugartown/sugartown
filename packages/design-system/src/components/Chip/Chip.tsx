import React from 'react';
import styles from './Chip.module.css';
import { Link } from '../../link/Link';

/** Named color presets for the Chip component. */
export type ChipColor = 'pink' | 'seafoam' | 'lime' | 'violet' | 'amber' | 'grey';

/** How a colour dot is drawn: a filled dot (default) or a hollow ring. */
export type ChipDotStyle = 'solid' | 'outline';

/** Where an icon sits beside the label. */
export type ChipIconPosition = 'start' | 'end';

const COLOR_PRESETS: readonly string[] = ['pink', 'seafoam', 'lime', 'violet', 'amber', 'grey'];

/** Props every Chip takes, whatever its job. */
interface ChipBaseProps {
  /** Text label displayed inside the chip */
  label?: string;
  /** Child content. Takes precedence over `label`. Rule-dot chips use it for their text; any chip can use it for an icon or a count beside the text (ST-228). */
  children?: React.ReactNode;
  /**
   * A colour for the chip's dot. Takes a preset name (`pink`, `seafoam`, `lime`, `violet`, `amber`, `grey`)
   * or any CSS colour. A dot renders whenever `color` is set; omit it for no dot (ST-424).
   */
  color?: ChipColor | string;
  /** How the dot is drawn: `solid` (default) or `outline`, a hollow ring. Only meaningful with `color`. */
  dotStyle?: ChipDotStyle;
  /** An icon beside the label, sized to the text. Pass a node, such as a lucide icon (ST-424). */
  icon?: React.ReactNode;
  /** Which side of the label the icon sits on. Defaults to `start`. */
  iconPosition?: ChipIconPosition;
  /** Selected state — a solid reversed chip (text colour as fill, canvas as label). */
  isActive?: boolean;
  /**
   * Size variant. Defaults to 'md'. 'fluid' (ST-181) sizes the type from the nearest
   * container (`clamp(9px, 3.2cqw, 14px)`), has no minimum height, and is meant for labels laid
   * over an image inside a `container-type: inline-size` frame, such as MediaLabel.
   */
  size?: 'sm' | 'md' | 'fluid';
  /** Dark fill with white text, for chips laid over an image (ST-181). Omit for the default light chassis. */
  tone?: 'inverse';
  /**
   * Whether hover lifts the chip 1px. Defaults to true. SegmentedControl passes false so a joined bar stays
   * aligned (ST-425). The pink border and glow on hover stay either way.
   */
  lift?: boolean;
  /** Extra class names (for external layout overrides) */
  className?: string;
  /** Accessible label when the visible text alone is insufficient. On a static chip it is drawn as hidden text (#510). */
  'aria-label'?: string;
  /**
   * For a chip that opens a drawer or menu (ST-228). When set, the button reports
   * `aria-expanded` instead of `aria-pressed`. Only meaningful with `onClick`.
   */
  'aria-expanded'?: boolean;
}

/** Interaction props. A badge never takes them (ST-361; Friedman 2025, GOV.UK Tag: a badge is always static). */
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
  /**
   * Radio semantics for a chip inside a radio group (SegmentedControl, ST-425). With `role="radio"` and
   * `aria-checked`, the button reports `aria-checked` instead of `aria-pressed`. Only meaningful with `onClick`.
   */
  role?: 'radio';
  'aria-checked'?: boolean;
  /** Roving tabindex for a radio group: 0 for the checked option, -1 for the rest. */
  tabIndex?: number;
  /** Marks a link chip as the current item in its group (SegmentedControl passes "page", ST-425). Omit for other links. */
  'aria-current'?: 'page';
  /** Id of the drawer or popover the chip opens. Only meaningful with `onClick` and `aria-expanded` (#510). */
  'aria-controls'?: string;
}

/**
 * Badge: static. Uppercase mono, bold, with an optional colour dot. `href` and `onClick` are a type error.
 */
interface ChipBadgeProps extends ChipBaseProps {
  /** Badge (SUG-88): static, uppercase, an outline with an optional colour dot. */
  variant: 'badge';
  href?: never;
  onClick?: never;
  role?: never;
  'aria-checked'?: never;
  tabIndex?: never;
  'aria-current'?: never;
  'aria-controls'?: never;
}

/**
 * Tag: anything selectable, or a static label.
 * - static: no `href` or `onClick`.
 * - selectable: `href` makes a link, `onClick` makes a toggle button (`isActive` marks it selected).
 */
interface ChipTagProps extends ChipBaseProps, ChipInteractionProps {
  /** The chip's job: `badge` is a static status, `tag` a label or anything selectable. Required (#511). */
  variant: 'tag';
}

export type ChipProps = ChipBadgeProps | ChipTagProps;

export const Chip: React.FC<ChipProps> = ({
  variant,
  label,
  children,
  href,
  onClick,
  role,
  'aria-checked': ariaChecked,
  tabIndex,
  'aria-current': ariaCurrent,
  lift = true,
  isActive = false,
  color,
  dotStyle = 'solid',
  icon,
  iconPosition = 'start',
  size = 'md',
  tone,
  className,
  'aria-label': ariaLabel,
  'aria-expanded': ariaExpanded,
  'aria-controls': ariaControls,
}) => {
  const isBadge = variant === 'badge';
  const isInteractive = Boolean(href || onClick);
  const hasColorDot = Boolean(color);
  const isPreset = hasColorDot && COLOR_PRESETS.includes(color as string);

  const classNames = [
    styles.chip,
    styles.ruleDot,
    isBadge && styles.variantStatus,
    !isBadge && styles.variantTag,
    isInteractive && styles.interactive,
    !lift && styles.noLift,
    isActive && styles.active,
    size === 'sm' && styles.sm,
    size === 'fluid' && styles.sizeFluid,
    tone === 'inverse' && styles.toneInverse,
    // A preset sets --chip-color through its class; any other colour goes inline as --chip-dot.
    isPreset && styles[color as string],
    hasColorDot && styles.colorDot,
    hasColorDot && dotStyle === 'outline' && styles.dotOutline,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const chipStyle = hasColorDot && !isPreset
    ? ({ '--chip-dot': color } as React.CSSProperties)
    : undefined;

  const dotEl = hasColorDot ? <span className={styles.dot} aria-hidden="true" /> : null;
  const iconEl = icon ? <span className={styles.icon} aria-hidden="true">{icon}</span> : null;

  const content = (
    <>
      {dotEl}
      {iconPosition === 'start' && iconEl}
      {children ?? label}
      {iconPosition === 'end' && iconEl}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classNames} style={chipStyle} aria-label={ariaLabel} aria-current={ariaCurrent}>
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
        role={role}
        tabIndex={tabIndex}
        aria-checked={ariaChecked}
        aria-pressed={ariaExpanded === undefined && ariaChecked === undefined ? isActive : undefined}
        aria-expanded={ariaExpanded}
        aria-controls={ariaControls}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={classNames} style={chipStyle}>
      {ariaLabel ? (
        // ARIA does not allow aria-label on a plain span, so the name is hidden text (#510)
        <>
          <span className={styles.accessibleName}>{ariaLabel}</span>
          <span className={styles.visibleContent} aria-hidden="true">{content}</span>
        </>
      ) : (
        content
      )}
    </span>
  );
};
