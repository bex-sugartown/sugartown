/**
 * Which top menu item is current: the one whose own link, or one of whose menu
 * links, matches the address. The longest match wins; on a tie the first menu
 * that lists it wins, so a page listed twice (Case Studies) marks one item (#610).
 */
import { resolveNavLink } from './resolveNavUrl.js'

const trim = (path) => (path.length > 1 ? path.replace(/\/+$/, '') : path)

/** @returns {number} index into items, or -1 */
export function getActiveNavIndex(items, pathname) {
  const path = trim(pathname)
  let best = -1
  let bestLength = 0
  ;(items ?? []).forEach((item, index) => {
    for (const entry of [item, ...(item.children ?? [])]) {
      const url = resolveNavLink(entry).url
      if (!url?.startsWith('/')) continue
      const link = trim(url)
      const matches = path === link || (link !== '/' && path.startsWith(`${link}/`))
      if (matches && link.length > bestLength) {
        best = index
        bestLength = link.length
      }
    }
  })
  return best
}

/** 'page' on the item's own page, 'true' elsewhere in its section. */
export function navAriaCurrent(url, pathname, isSection) {
  if (url && trim(url) === trim(pathname)) return 'page'
  return isSection ? 'true' : undefined
}
