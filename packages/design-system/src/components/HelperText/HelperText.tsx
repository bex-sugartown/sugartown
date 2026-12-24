import React from 'react';
import styles from './HelperText.module.css';

export interface HelperTextProps {
  /** Must match the control's aria-describedby value */
  id: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * HelperText: guidance under a form control.
 *
 * Kept with no production use (#485, 2026-12-24): it is guidance for a control placed outside Field.
 * Field draws its own helper text.
 */
export function HelperText({ id, children, className }: HelperTextProps) {
  return (
    <p id={id} className={[styles.helperText, className].filter(Boolean).join(' ')}>
      {children}
    </p>
  );
}
