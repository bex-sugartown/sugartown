import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import styles from './Radio.module.css'

export interface RadioProps {
  /** Text beside the button. */
  label?: ReactNode
  id?: string
  /** On the row, for placement in a parent layout. */
  className?: string
}

type InputProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | keyof RadioProps>

/**
 * Radio: a round button, with its label, for one answer in a set. Any other prop goes to the `<input>`.
 *
 * Kept with no production use (#506, 2026-12-25): it is the only control for one answer from a list in a form.
 * SegmentedControl switches a view.
 */
export default function Radio({ label, id, className = '', ...props }: RadioProps & InputProps) {
  return (
    <label className={[styles.row, className].filter(Boolean).join(' ')}>
      <input type="radio" id={id} className={styles.radio} {...props} />
      {label && <span className={styles.label}>{label}</span>}
    </label>
  )
}
