/**
 * GlossaryTermChip — a glossary term chip that opens a popover on click or tap (#386).
 *
 * The inline-mark popover (GlossaryTermAnnotation) opens on hover and is off on touch. A chip has
 * no hover affordance and must work on touch, so this one is click-driven: click or tap opens,
 * a second click, Escape or a click outside closes (Escape returns focus to the chip). The popover is
 * portalled and fixed to the chip, follows it while scrolling, and closes when it leaves the viewport.
 */
import { useState, useEffect, useRef, useId, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Chip } from '../design-system'
import { getCanonicalPath } from '../lib/routes'
import GlossaryTermPopoverBody from './GlossaryTermPopoverBody'
import styles from '../pages/GlossaryPage.module.css'

const POPOVER_WIDTH = 280 // matches .glossaryPopover in GlossaryPage.module.css
const EDGE_GAP = 8

export default function GlossaryTermChip({ term }) {
  const [pos, setPos] = useState(/** @type {{ left: number, top: number } | null} */ (null))
  const wrapRef = useRef(/** @type {HTMLSpanElement | null} */ (null))
  const popRef = useRef(/** @type {HTMLSpanElement | null} */ (null))
  const popoverId = useId()
  const shown = pos !== null

  const place = useCallback(() => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return null
    // Keep the 280px popover inside the viewport: a chip near either edge would push it off-screen.
    const half = POPOVER_WIDTH / 2 + EDGE_GAP
    const centre = rect.left + rect.width / 2
    const left = Math.min(Math.max(centre, half), Math.max(half, window.innerWidth - half))
    return { left, top: rect.top }
  }, [])

  // Move focus into the popover on open so a keyboard user reaches its link next (the popover is
  // portalled to the end of <body>); Escape returns focus to the chip.
  useEffect(() => {
    if (shown) popRef.current?.querySelector('a')?.focus({ preventScroll: true })
  }, [shown])

  useEffect(() => {
    if (!shown) return
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      setPos(null)
      wrapRef.current?.querySelector('button')?.focus()
    }
    const onPointerDown = (e) => {
      if (wrapRef.current?.contains(e.target) || popRef.current?.contains(e.target)) return
      setPos(null)
    }
    const onScroll = () => {
      const rect = wrapRef.current?.getBoundingClientRect()
      if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) setPos(null)
      else setPos(place())
    }
    const onResize = () => setPos(null)
    window.addEventListener('resize', onResize)
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('scroll', onScroll)
    }
  }, [shown, place])

  const href = getCanonicalPath({ docType: 'glossaryTerm', slug: term.slug })

  return (
    <span ref={wrapRef} style={{ display: 'inline-flex' }}>
      <Chip
        variant="tag"
        onClick={() => setPos(shown ? null : place())}
        aria-expanded={shown}
        aria-controls={shown ? popoverId : undefined}
      >
        {term.abbreviation ?? term.term}
      </Chip>
      {shown && createPortal(
        <span
          id={popoverId}
          ref={popRef}
          className={styles.glossaryPopover}
          style={{
            position: 'fixed',
            left: pos.left,
            top: pos.top,
            transform: 'translate(-50%, calc(-100% - 8px))',
            display: 'block',
          }}
          role="dialog"
          aria-label={term.term}
          onBlur={(e) => {
            // Tabbing out of the popover closes it, unless focus lands on its own chip.
            if (!popRef.current?.contains(e.relatedTarget) && !wrapRef.current?.contains(e.relatedTarget)) setPos(null)
          }}
        >
          <GlossaryTermPopoverBody
            term={term.term}
            abbreviation={term.abbreviation}
            preview={term.definitionPreview}
            href={href}
          />
        </span>,
        document.body
      )}
    </span>
  )
}
