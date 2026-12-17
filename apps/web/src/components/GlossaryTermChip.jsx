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

export default function GlossaryTermChip({ term }) {
  const [pos, setPos] = useState(null)
  const wrapRef = useRef(null)
  const popRef = useRef(null)
  const popoverId = useId()
  const shown = pos !== null

  const place = useCallback(() => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return null
    return { left: rect.left + rect.width / 2, top: rect.top }
  }, [])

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
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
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
