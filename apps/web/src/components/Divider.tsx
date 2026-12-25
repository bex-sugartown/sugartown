/**
 * Divider: a horizontal rule between parts of a text or a menu. Contract: Divider.contract.md.
 * It draws the `divider` block of every Portable Text renderer, and the lines in the menu Drawer.
 */
import styles from './portableTextComponents.module.css'

export interface DividerProps {
  /** The rule's settings. `style` is `default` (full strength) or `subtle` (the same rule at 40% opacity). */
  value?: { style?: 'default' | 'subtle' }
  /** `pink` for body text, `grey` for menus, lists and panels. */
  color?: 'pink' | 'grey'
  /** `section` leaves the page's section gap above and below; `none` when the parent sets the spacing. */
  spacing?: 'section' | 'none'
}

export default function Divider({ value, color = 'pink', spacing = 'section' }: DividerProps) {
  const style = value?.style || 'default'
  const className = [
    styles.divider,
    color === 'grey' ? styles.dividerGrey : '',
    style === 'subtle' ? styles.dividerSubtle : '',
    spacing === 'none' ? styles.dividerFlush : '',
  ]
    .filter(Boolean)
    .join(' ')

  return <hr className={className} />
}
