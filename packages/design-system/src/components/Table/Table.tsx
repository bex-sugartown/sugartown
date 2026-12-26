import React, { useEffect, useRef, useState } from 'react';
import styles from './Table.module.css';

/* ── TableWrap ───────────────────────────────────────────────────────────────
 * Scroll container + caption surface.
 * Caption renders as a <div> ABOVE <table> — position:sticky on <caption>
 * element is broken cross-browser (Chrome renders it below thead stacking
 * context). The div approach is reliable and keeps sticky offset correct.
 */
export interface TableWrapProps {
  caption?: React.ReactNode;
  captionMeta?: React.ReactNode;
  /** `wide` breaks out of the text column to the full window width. */
  variant?: 'default' | 'wide';
  children: React.ReactNode;
  /** Accessible name for the scroll region. Defaults to the caption when it is a string. */
  label?: string;
}

/* A table wider than its wrap scrolls sideways. While it does, the wrap is a focusable,
 * named region so keyboard users can scroll it (WCAG 2.1.1, axe scrollable-region-focusable, #307).
 * A wrap that does not overflow adds no Tab stop. */
function useOverflowsX(ref: React.RefObject<HTMLDivElement | null>) {
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const check = () => setOverflows(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.lastElementChild) ro.observe(el.lastElementChild);
    return () => ro.disconnect();
  }, [ref]);
  return overflows;
}

export function TableWrap({ caption, captionMeta, variant, children, label }: TableWrapProps) {
  const hasCaption = !!(caption || captionMeta);
  const wrapRef = useRef<HTMLDivElement>(null);
  const overflows = useOverflowsX(wrapRef);
  const regionLabel = label ?? (typeof caption === 'string' ? caption : 'Scrollable table');

  const wrapClass = [
    styles.tableWrap,
    hasCaption ? styles.hasCaption : '',
    variant === 'wide' ? styles.wrapWide : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={wrapRef}
      className={wrapClass}
      {...(overflows ? { role: 'region', 'aria-label': regionLabel, tabIndex: 0 } : {})}
    >
      {hasCaption && (
        <div className={styles.caption}>
          <span className={styles.captionLabel}>{caption}</span>
          {captionMeta && <span className={styles.captionMeta}>{captionMeta}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

/* ── Column / Row types ──────────────────────────────────────────────────── */
export interface Column {
  key: string;
  label: React.ReactNode;
  width?: string | number;
  render?: (value: unknown, row: Record<string, unknown>) => React.ReactNode;
}

export type Row = Record<string, unknown>;

/* ── Table ────────────────────────────────────────────────────────────────────
 * Semantic <table> primitive with tone, zebra and density props.
 *
 * tone:
 *   accent  — pink accent header, zebra on by default
 *   subdued — neutral header, zebra off by default
 *
 * Caption / captionMeta live on <TableWrap>, not here.
 *
 * columns / rows:
 *   Props-driven API. When omitted, render children as <thead>/<tbody>.
 */
export interface TableProps {
  tone?: 'accent' | 'subdued';
  /** `responsive` turns rows into cards at 860px and below. `wide` is set on TableWrap. */
  variant?: 'default' | 'responsive';
  zebra?: boolean;
  columns?: Column[];
  rows?: Row[];
  density?: 'comfortable' | 'compact';
  children?: React.ReactNode;
}

export function Table({
  tone = 'accent',
  variant = 'default',
  zebra,
  columns,
  rows,
  density = 'comfortable',
  children,
}: TableProps) {
  const zebraOn = zebra ?? (tone === 'accent');

  const classNames = [
    styles.table,
    tone === 'subdued'        ? styles.toneSubdued  : styles.toneAccent,
    zebraOn && tone === 'subdued' ? styles.zebra    : '',
    variant === 'responsive'  ? styles.responsive   : '',
    density === 'compact'     ? styles.compact      : '',
    !zebraOn                  ? styles.noZebra      : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <table className={classNames}>
      {columns && rows ? (
        <>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} style={col.width ? { width: col.width } : undefined}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={rowIdx}>
                {columns.map((col, colIdx) => (
                  // data-label feeds the responsive variant's per-cell label (ST-175).
                  // The first column is the card title, so it takes none.
                  <td
                    key={col.key}
                    data-label={colIdx > 0 && typeof col.label === 'string' && col.label ? col.label : undefined}
                  >
                    {col.render ? col.render(row[col.key], row) : (row[col.key] as React.ReactNode)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </>
      ) : (
        children
      )}
    </table>
  );
}
