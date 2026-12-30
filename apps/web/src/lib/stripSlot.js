import { createContext } from 'react'

/**
 * The element a second trigger chip goes into, when a layout already draws a ContentsStrip (#613).
 * undefined: no strip to join, so draw one. null: the strip is not mounted yet.
 */
export const StripSlotContext = createContext(/** @type {HTMLElement | null | undefined} */ (undefined))
