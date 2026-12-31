import { useContext, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AlignLeft } from 'lucide-react'
import { Chip } from '../design-system'
import styles from './ContentsStrip.module.css'
import { StripSlotContext } from '../lib/stripSlot'

/**
 * ContentsStrip — sticky trigger chip for the sidebar drawer (SUG-153).
 *
 * Rendered by PageSidebar and PlatformSidebar below their breakpoint.
 * Fixed directly below the header; hidden above the breakpoint via CSS.
 *
 * The header is sticky and sits below the banner and preheader at scroll 0, so its bottom edge is
 * not a constant. The strip follows the header's bottom edge instead of assuming the header is at
 * the top of the viewport (#266).
 *
 * One strip holds both triggers on a page with two drawers (#613): the layout's strip takes a
 * `slotRef`, and a strip drawn inside it puts its chip into that slot.
 */
export default function ContentsStrip({ label, open, onOpen, breakpoint = 'lg', slotRef = undefined }) {
  const slot = useContext(StripSlotContext)
  const ref = useRef(/** @type {HTMLDivElement | null} */ (null))

  useEffect(() => {
    if (slot !== undefined) return
    let frame = 0
    const place = () => {
      frame = 0
      // Looked up each time: on a fresh load the header is not on the page yet (#644)
      const header = document.querySelector('header')
      if (!ref.current || !header) return
      ref.current.style.top = `${Math.max(0, Math.round(header.getBoundingClientRect().bottom))}px`
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(place) }
    place()
    // The header and the banner above it arrive without a scroll or resize
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [slot])

  const chip = (
      <Chip
        variant="tag"
        icon={<AlignLeft />}
        isActive={open}
        onClick={onOpen}
        aria-expanded={open}
        aria-label={`Open ${label}`}
      >
        {label}
      </Chip>
  )

  if (slot !== undefined) return slot && createPortal(chip, slot)

  return (
    <div ref={ref} className={`${styles.strip} ${breakpoint === 'md' ? styles.bpMd : styles.bpLg}`}>
      {chip}
      {slotRef && <div ref={slotRef} className={styles.slot} />}
    </div>
  )
}
