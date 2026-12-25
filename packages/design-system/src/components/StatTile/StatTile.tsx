import React from 'react';
import { Link } from '../../link/Link';
import { isExternalHref } from '../../link/isExternalHref';
import styles from './StatTile.module.css';

export type StatTileValueSize = 'display' | '2xl' | 'xl' | 'lg';

export interface StatTileProps {
  /** Names the number. Drawn above it as a mono label. */
  label?: string;
  /** Label colour: `ink` (default) is the muted text colour, `brand` is pink. */
  labelColor?: 'ink' | 'brand';
  /** The number, or the short title, the tile is about. */
  value?: React.ReactNode;
  /** Size of the value. */
  valueSize?: StatTileValueSize;
  /** Small suffix after the value, such as `%`. */
  unit?: string;
  /** One mono line under the value that qualifies it. */
  sub?: string;
  /** Supporting text. Drawn in full unless `clampBody` is set. */
  body?: string;
  /** Cuts `body` to two lines. */
  clampBody?: boolean;
  /** Slot under the body for a Chip. */
  chip?: React.ReactNode;
  /** Slot under the chip for a Meter. */
  bar?: React.ReactNode;
  /** Last line, held to the bottom of the tile under a rule: a source or a date. */
  foot?: React.ReactNode;
  /** Makes the whole tile one link. An external address opens in a new tab. */
  href?: string;
  /** Draws placeholder bars in place of the label and value, with no link. */
  loading?: boolean;
  className?: string;
}

const VALUE_SIZE_CLASS: Record<StatTileValueSize, string> = {
  display: styles.valueDisplay,
  '2xl': '',
  xl: styles.valueXl,
  lg: styles.valueLg,
};

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

/**
 * StatTile — a number, or a short title, with its label (#476).
 *
 * Borderless on purpose: it sits in `Grid spacing="0"`, which draws the lines between tiles.
 */
export function StatTile({
  label,
  labelColor = 'ink',
  value,
  valueSize = '2xl',
  unit,
  sub,
  body,
  clampBody = false,
  chip,
  bar,
  foot,
  href,
  loading = false,
  className,
}: StatTileProps) {
  const labelClass = cx(styles.label, labelColor === 'brand' && styles.labelBrand);
  const valueClass = cx(styles.value, VALUE_SIZE_CLASS[valueSize]);

  if (loading) {
    return (
      <div className={cx(styles.statTile, className)}>
        <div className={labelClass}><span className={styles.skeleton} style={{ width: '50px' }} /></div>
        <div className={valueClass}><span className={styles.skeleton} style={{ width: '80%' }} /></div>
      </div>
    );
  }

  const inner = (
    <>
      {label && <div className={labelClass}>{label}</div>}
      {value != null && (
        <div className={valueClass}>
          {value}
          {unit && <span className={styles.unit}>{unit}</span>}
        </div>
      )}
      {sub && <div className={styles.sub}>{sub}</div>}
      {body && <p className={cx(styles.body, clampBody && styles.bodyClamped)}>{body}</p>}
      {chip && <div className={styles.slot}>{chip}</div>}
      {bar && <div className={styles.slot}>{bar}</div>}
      {foot && <div className={styles.foot}>{foot}</div>}
    </>
  );

  if (!href) return <div className={cx(styles.statTile, className)}>{inner}</div>;

  const linkClass = cx(styles.statTile, styles.linked, className);
  // The Link seam omits target and rel by design, so external tiles set them here, as Card does.
  return isExternalHref(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{inner}</a>
  ) : (
    <Link href={href} className={linkClass}>{inner}</Link>
  );
}
