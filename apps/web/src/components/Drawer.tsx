import { useEffect, useRef, useCallback } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
import { X } from 'lucide-react'
import { useBodyScrollLock } from '../lib/useBodyScrollLock'
import styles from './Drawer.module.css'

export interface DrawerProps {
  /** The panel's visible heading and its accessible name. */
  label: string
  /** Whether the panel is shown. The caller holds this state. */
  open: boolean
  /** Called by the close button, a click on the overlay, and Escape. */
  onClose: () => void
  /** The panel's body. */
  children?: ReactNode
}

/**
 * Drawer — generic slide-out panel shell (SUG-153).
 *
 * Owns: focus trap, body scroll lock, overlay, Escape close, slide transition,
 * close button. Content is the caller's concern (children).
 *
 * Used by Header (wraps DrawerNav) and PageSidebar / PlatformSidebar (sidebar content).
 */
export default function Drawer({ children, label, open, onClose }: DrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  // Shared, reference-counted lock: closing the drawer never unlocks a page an open lightbox still holds (#338)
  useBodyScrollLock(open)

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null
      requestAnimationFrame(() => closeButtonRef.current?.focus())
    } else {
      previousFocusRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  const handleTabTrap = useCallback((e: ReactKeyboardEvent) => {
    if (e.key !== 'Tab' || !drawerRef.current) return
    // A link in a closed sub-menu is hidden and cannot take focus, so it cannot be an end of the loop (#507)
    const focusable = Array.from(
      drawerRef.current.querySelectorAll<HTMLElement>('a[href], button, [tabindex]:not([tabindex="-1"])')
    ).filter((el) => getComputedStyle(el).visibility !== 'hidden')
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }, [])

  return (
    <>
      <div
        className={`${styles.overlay} ${open ? styles.overlayVisible : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={drawerRef}
        className={`${styles.drawer} ${open ? styles.drawerOpen : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onKeyDown={handleTabTrap}
      >
        <div className={styles.drawerHeader}>
          <p className={styles.drawerLabel}>{label}</p>
          <button
            ref={closeButtonRef}
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </>
  )
}
