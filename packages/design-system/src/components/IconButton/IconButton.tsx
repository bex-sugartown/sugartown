import React from 'react';
import styles from './IconButton.module.css';
import { Link } from '../../link/Link';

export interface IconButtonProps {
  children: React.ReactNode;
  shape?: 'square' | 'circle';
  onClick?: () => void;
  disabled?: boolean;
  /** Toggle state. When defined, sets aria-pressed and, when true, the selected look (solid fill). */
  selected?: boolean;
  /**
   * Renders a link through the DS link seam instead of a button, in the same look (ST-425). A selected link
   * reports `aria-current="page"` instead of `aria-pressed`. `onClick` and `disabled` are ignored on a link.
   */
  href?: string;
  className?: string;
  'aria-label': string;
  [key: string]: unknown;
}

export const IconButton: React.FC<IconButtonProps> = ({
  children,
  shape = 'square',
  onClick,
  disabled = false,
  selected,
  href,
  className = '',
  ...props
}) => {
  const shapeClass = shape === 'circle' ? styles.circle : styles.square;
  const classes = [styles.iconButton, shapeClass, selected && styles.iconButtonActive, className].filter(Boolean).join(' ');

  if (href) {
    return (
      <Link href={href} className={classes} aria-current={selected ? 'page' : undefined} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      {...props}
    >
      {children}
    </button>
  );
};
