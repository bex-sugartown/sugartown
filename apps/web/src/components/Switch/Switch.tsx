import { useId } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import styles from './Switch.module.css'

export interface SwitchProps {
  /** Text on the left. */
  label?: ReactNode
  /** A smaller line under the label. */
  hint?: ReactNode
  /** On the row, for placement in a parent layout. */
  className?: string
}

type InputProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | keyof SwitchProps>

/**
 * Switch: a sliding control, with its label, for a setting that is on or off. Any other prop goes to the `<input>`.
 *
 * Kept with no production use (#506, 2026-12-25): it is the only control for a setting that takes effect
 * at once.
 */
export default function Switch({ label, hint, className = '', ...props }: SwitchProps & InputProps) {
  const id = useId()

  return (
    <label className={[styles.row, className].filter(Boolean).join(' ')}>
      <div className={styles.labelGroup}>
        {label && <span className={styles.labelText}>{label}</span>}
        {hint && <span className={styles.hint}>{hint}</span>}
      </div>
      <input type="checkbox" role="switch" id={id} className={styles.input} {...props} />
      <span className={styles.track} aria-hidden="true" />
    </label>
  )
}
