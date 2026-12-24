import React from 'react';
import styles from './ErrorMessage.module.css';

export interface ErrorMessageProps {
  /** Must match the control's aria-describedby value */
  id: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * ErrorMessage: the error under a form control.
 *
 * Kept with no production use (#485, 2026-12-24): it is an error for a control placed outside Field.
 * Field draws its own error text.
 */
export function ErrorMessage({ id, children, className }: ErrorMessageProps) {
  return (
    <p
      id={id}
      role="alert"
      aria-live="polite"
      className={[styles.errorMessage, className].filter(Boolean).join(' ')}
    >
      {children}
    </p>
  );
}
