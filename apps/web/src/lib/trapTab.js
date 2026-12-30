/**
 * Keydown handler that keeps Tab inside the element it is set on (a modal).
 * Same loop as the Drawer's, for overlays that are not a Drawer.
 *
 * @param {{ key: string, shiftKey: boolean, currentTarget: Element, preventDefault: () => void }} event
 */
export function trapTab(event) {
  if (event.key !== 'Tab') return
  const focusable = Array.from(
    /** @type {NodeListOf<HTMLElement>} */ (
      event.currentTarget.querySelectorAll('a[href], button, input, [tabindex]:not([tabindex="-1"])')
    ),
  ).filter((el) => getComputedStyle(el).visibility !== 'hidden')
  const edge = event.shiftKey ? focusable[0] : focusable[focusable.length - 1]
  // The modal itself holds focus after a click on empty space; going back from it also wraps
  const atEdge = document.activeElement === edge ||
    (event.shiftKey && document.activeElement === event.currentTarget)
  if (!edge || !atEdge) return
  event.preventDefault()
  focusable[event.shiftKey ? focusable.length - 1 : 0].focus()
}
