import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import styles from './Checkbox.module.css'

export interface CheckboxProps {
  /** Text beside the box. */
  label?: ReactNode
  id?: string
  /** On the row, for placement in a parent layout. */
  className?: string
}

type InputProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | keyof CheckboxProps>

/**
 * Checkbox: a square box, with its label, for a yes or no answer. Any other prop goes to the `<input>`.
 *
 * Kept with no production use (#506, 2026-12-25): it is the only box for a yes or no answer in a form.
 * FilterBar draws its own.
 */
export default function Checkbox({ label, id, className = '', ...props }: CheckboxProps & InputProps) {
  return (
    <label className={[styles.row, className].filter(Boolean).join(' ')}>
      <input type="checkbox" id={id} className={styles.checkbox} {...props} />
      {label && <span className={styles.label}>{label}</span>}
    </label>
  )
}
