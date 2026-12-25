import React from 'react';
import styles from './Input.module.css';

export type InputType = 'text' | 'email' | 'password' | 'search' | 'url' | 'tel' | 'number';

export interface InputProps {
  type?: InputType;
  id: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  /** Says the control is required (`aria-required`); set by Field. The form checks the value */
  required?: boolean;
  /** Error state — applies error border colour */
  hasError?: boolean;
  autoComplete?: string;
  'aria-describedby'?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  className?: string;
}

export function Input({
  type = 'text',
  id,
  name,
  value,
  defaultValue,
  placeholder,
  disabled = false,
  required = false,
  hasError = false,
  autoComplete,
  'aria-describedby': ariaDescribedby,
  onChange,
  onBlur,
  className,
}: InputProps) {
  return (
    <input
      type={type}
      id={id}
      name={name}
      value={value}
      defaultValue={defaultValue}
      placeholder={placeholder}
      disabled={disabled}
      // Not the native attribute: that makes an empty field `:invalid` and adds the browser's own message (#508).
      aria-required={required || undefined}
      autoComplete={autoComplete}
      aria-describedby={ariaDescribedby}
      aria-invalid={hasError || undefined}
      onChange={onChange}
      onBlur={onBlur}
      className={[styles.input, hasError && styles.error, disabled && styles.disabled, className]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
