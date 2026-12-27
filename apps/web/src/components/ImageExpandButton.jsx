import { Maximize2 } from 'lucide-react'
import styles from './PageSections.module.css'

/**
 * The corner button on an image that opens the lightbox (#335).
 * The image behind it is clickable too, so the click stops here. Without `onExpand` (a carousel
 * slide, whose wrapper handles the click) it lets the click through.
 * @param {{ onExpand?: () => void }} props
 */
export default function ImageExpandButton({ onExpand }) {
  return (
    <button
      type="button"
      className={styles.imageExpand}
      aria-label="Expand image"
      onClick={onExpand && ((e) => { e.stopPropagation(); onExpand() })}
    ><Maximize2 size={20} aria-hidden="true" /></button>
  )
}
