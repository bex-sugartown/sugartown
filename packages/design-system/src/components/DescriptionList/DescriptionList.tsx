import React from 'react';
import styles from './DescriptionList.module.css';

/** A label that is not plain text needs an `id`, which is used as its React key. */
export type DescriptionItem = { value: React.ReactNode } & (
  | { label: string; id?: string }
  | { label: React.ReactNode; id: string }
);

interface DescriptionListBaseProps {
  items: DescriptionItem[];
  className?: string;
}

interface StackedProps extends DescriptionListBaseProps {
  /**
   * `stacked` puts the label above the value. `cells` gives each value a label header, in a grid
   * that wraps. `rows` puts a label column beside each value.
   */
  layout?: 'stacked';
  /** Number of columns, with `layout="stacked"` only: 1, or 2 side by side. */
  columns?: 1 | 2;
  /**
   * Rules around the items, with `layout="stacked"` only. Two columns: a continuous column divider
   * and a rule at every row; an odd last item spans the full width; one column below 768px.
   * One column: a rule above the first item.
   */
  ruled?: boolean;
}

interface CellsOrRowsProps extends DescriptionListBaseProps {
  layout: 'cells' | 'rows';
  columns?: never;
  ruled?: never;
}

export type DescriptionListProps = StackedProps | CellsOrRowsProps;

export function DescriptionList({ items, layout = 'stacked', columns = 1, ruled = false, className }: DescriptionListProps) {
  return (
    <dl
      className={[
        styles.dl,
        layout === 'stacked' ? (columns === 2 ? styles.twoCol : styles.oneCol) : styles[layout],
        ruled ? styles.ruled : null,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {items.map(({ id, label, value }) => (
        <div key={id ?? String(label)} className={styles.item}>
          <dt className={styles.term}>{label}</dt>
          <dd className={styles.detail}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
