import React from 'react';
import styles from './IndexCell.module.css';

export type IndexCellState = 'active' | 'selected' | 'inactive';

export interface IndexCellProps {
  /**
   * Whether the cell can be chosen, is chosen, or has nothing to choose.
   * - `active`: can be chosen; pink border and darker text on hover (default)
   * - `selected`: chosen now; solid fill in the text colour, pink border on hover
   * - `inactive`: nothing to choose; faint, and disabled as a button
   */
  state?: IndexCellState;
  /** `button` for a cell that can be chosen, `span` for one that is not a control */
  as?: 'button' | 'span';
  onClick?: () => void;
  'aria-pressed'?: boolean;
  /** Marks the cell for the page being shown, in a pager. */
  'aria-current'?: 'page';
  'aria-label'?: string;
  children: React.ReactNode;
  className?: string;
}

export const IndexCell: React.FC<IndexCellProps> = ({
  state = 'active',
  as: Tag = 'button',
  onClick,
  'aria-pressed': ariaPressed,
  'aria-current': ariaCurrent,
  'aria-label': ariaLabel,
  children,
  className,
}) => {
  const classNames = [
    styles.cell,
    styles[state],
    className,
  ].filter(Boolean).join(' ');

  if (Tag === 'button') {
    return (
      <button
        type="button"
        className={classNames}
        onClick={onClick}
        disabled={state === 'inactive'}
        aria-pressed={ariaPressed}
        aria-current={ariaCurrent}
        aria-label={ariaLabel}
      >
        {children}
      </button>
    );
  }

  return (
    <span className={classNames} aria-label={ariaLabel}>
      {children}
    </span>
  );
};
