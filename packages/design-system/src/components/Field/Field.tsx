import React from 'react';
import styles from './Field.module.css';

export interface FieldProps {
  /** Label text */
  label: string;
  /** Must match the control's id */
  htmlFor: string;
  /** Optional guidance text below the control */
  helperText?: string;
  /** Validation error — shown below helperText if present */
  errorMessage?: string;
  /** Marks the label with a star and the control as required */
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Field({
  label,
  htmlFor,
  helperText,
  errorMessage,
  required = false,
  children,
  className,
}: FieldProps) {
  const helperId = helperText ? `${htmlFor}-helper` : undefined;
  const errorId = errorMessage ? `${htmlFor}-error` : undefined;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const control = React.Children.only(children) as React.ReactElement<any>;
  // The child's own description comes first, then Field's help and error.
  const describedBy =
    [control.props['aria-describedby'], helperId, errorId].filter(Boolean).join(' ') || undefined;
  const controlWithProps = React.cloneElement(control, {
    'aria-describedby': describedBy,
    hasError: Boolean(errorMessage),
    // Only when set, so Field never clears a child's own `required`.
    ...(required && { required: true }),
  });

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label htmlFor={htmlFor} className={styles.label}>
        {label}
        {required && <span className={styles.required} aria-hidden="true"> *</span>}
      </label>
      {controlWithProps}
      {helperText && (
        <p id={helperId} className={styles.helperText}>
          {helperText}
        </p>
      )}
      {errorMessage && (
        <p id={errorId} role="alert" aria-live="polite" className={styles.errorMessage}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
