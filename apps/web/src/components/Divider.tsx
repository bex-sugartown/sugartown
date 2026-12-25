/**
 * Divider: the horizontal rule between blocks of body text. Contract: Divider.contract.md.
 * It draws the `divider` block of every Portable Text renderer.
 */
import styles from './portableTextComponents.module.css'

export interface DividerProps {
  /** The rule's settings. `style` is `default` (a tinted rule) or `subtle` (the same rule at 40% opacity). */
  value?: { style?: 'default' | 'subtle' }
}

export default function Divider({ value }: DividerProps) {
  const style = value?.style || 'default'
  const className = [
    styles.divider,
    style === 'subtle' ? styles.dividerSubtle : '',
  ]
    .filter(Boolean)
    .join(' ')

  return <hr className={className} />
}
