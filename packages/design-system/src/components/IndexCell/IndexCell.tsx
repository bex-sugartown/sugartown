import React from 'react';
import styles from './IndexCell.module.css';
import { Link } from '../../link/Link';

export type IndexCellState = 'active' | 'selected' | 'inactive';

export interface IndexCellProps {
  /**
   * Whether the cell can be chosen, is chosen, or has nothing to choose.
   * - `active`: can be chosen; pink border and darker text on hover (default)
   * - `selected`: chosen now; solid fill in the text colour, pink border on hover
   * - `inactive`: nothing to choose; faint, and disabled as a button
   */
  state?: IndexCellState;
  /** Render as button, anchor, or non-interactive span */
  as?: 'button' | 'a' | 'span';
  href?: string;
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
  href,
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

  if (Tag === 'a' && href) {
    return (
      <Link href={href} className={classNames} aria-label={ariaLabel} aria-current={ariaCurrent}>
        {children}
      </Link>
    );
  }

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
