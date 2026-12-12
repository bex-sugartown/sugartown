import { useEffect } from 'react'

/**
 * useBodyScrollLock — shared body scroll lock for overlays (#338).
 *
 * Reference-counted: the first lock saves `document.body.style.overflow` and
 * sets it to `hidden`; the last unlock restores the saved value. Two overlays
 * open at once (Drawer and ImageLightbox) keep the page locked until both close,
 * in whichever order they close.
 *
 * @param {boolean} [active=true] lock while true
 */
let lockCount = 0
let savedOverflow = ''

export function lockBodyScroll() {
  if (lockCount === 0) {
    savedOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
  lockCount += 1
}

export function unlockBodyScroll() {
  if (lockCount === 0) return
  lockCount -= 1
  if (lockCount === 0) document.body.style.overflow = savedOverflow
}

export function useBodyScrollLock(active = true) {
  useEffect(() => {
    if (!active) return
    lockBodyScroll()
    return unlockBodyScroll
  }, [active])
}
