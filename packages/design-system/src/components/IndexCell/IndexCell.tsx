import React from 'react';
import styles from './IndexCell.module.css';

export type IndexCellState = 'active' | 'selected' | 'inactive';

interface IndexCellBaseProps {
  /**
   * Whether the cell can be chosen, is chosen, or has nothing to choose.
   * - `active`: can be chosen; pink border and darker text on hover (default)
   * - `selected`: chosen now; solid fill in the text colour, pink border on hover
   * - `inactive`: nothing to choose; faint, and disabled as a button
   */
  state?: IndexCellState;
  'aria-label'?: string;
  children: React.ReactNode;
  className?: string;
}

interface IndexCellButtonProps extends IndexCellBaseProps {
  /** `button` for a cell that can be chosen, `span` for one that is not a control */
  as?: 'button';
  onClick?: () => void;
  'aria-pressed'?: boolean;
  /** Marks the cell for the page being shown, in a pager. */
  'aria-current'?: 'page';
  'aria-hidden'?: never;
}

interface IndexCellSpanProps extends IndexCellBaseProps {
  as: 'span';
  /** Hides a cell with nothing to choose from screen readers. A button is never hidden (#510). */
  'aria-hidden'?: boolean;
  onClick?: never;
  'aria-pressed'?: never;
  'aria-current'?: never;
}

export type IndexCellProps = IndexCellButtonProps | IndexCellSpanProps;

export const IndexCell: React.FC<IndexCellProps> = ({
  state = 'active',
  as: Tag = 'button',
  onClick,
  'aria-pressed': ariaPressed,
  'aria-current': ariaCurrent,
  'aria-label': ariaLabel,
  'aria-hidden': ariaHidden,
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
    <span className={classNames} aria-label={ariaLabel} aria-hidden={ariaHidden}>
      {children}
    </span>
  );
};
