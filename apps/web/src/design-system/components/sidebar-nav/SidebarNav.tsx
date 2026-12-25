/**
 * SidebarNav — shared anchor-link list for sidebar nav surfaces.
 *
 * Use for: a list of navigation links, to sections of a page or to other pages, with the current one marked.
 * Not for: the side column that holds it (Sidebar). Also goes inside Drawer on small screens. (#484)
 *
 * Encapsulates: link rendering with active-state styling, useScrollspy
 * integration, external-link treatment.
 *
 * Each sidebar shell (PageSidebar, PlatformSidebar, etc.) keeps its own
 * layout wrapper (sticky, gutter, breakpoint behaviour) but delegates
 * link list rendering to this component.
 */
import { Link } from '@sugartown/design-system'
import useScrollspy from '../../../lib/useScrollspy'
import styles from './SidebarNav.module.css'

export interface SidebarNavItem {
  /** DOM id of the section to watch, when the list tracks scrolling. Matched against `activeId`. */
  id: string
  label: string
  /** Link target: `#id`, or a full path. */
  href: string
  /** Opens in a new tab and shows an arrow. Never marked as current. */
  external?: boolean
  /** Indent: 2 (default), or 3 for a sub-item. */
  level?: number
}

interface SidebarNavBaseProps {
  /** The links, in order. */
  items?: SidebarNavItem[]
  /** The current item, when the caller decides it. Without it the list tracks scrolling. */
  activeId?: string | null
  /** Passed to `useScrollspy`. */
  scrollspyOptions?: { rootMargin?: string; resetKey?: string }
}

// A navigation region needs a name, so a list that draws its own <nav> must bring one (#509).
type SidebarNavNameProps =
  | {
      /** Heading above the list. Also the accessible name when `ariaLabel` is not set. */
      label: string
      /** Accessible name of the `<nav>`. */
      ariaLabel?: string
      /** The list sits inside the caller's own named `<nav>`, so it draws none. */
      nested?: false
    }
  | { label?: undefined; ariaLabel: string; nested?: false }
  | { label?: undefined; ariaLabel?: undefined; nested: true }

export type SidebarNavProps = SidebarNavBaseProps & SidebarNavNameProps

export default function SidebarNav({
  items = [],
  label,
  activeId: externalActiveId,
  scrollspyOptions,
  ariaLabel,
  nested = false,
}: SidebarNavProps) {
  const ids = items.map((item) => item.id)
  // Always call useScrollspy (rules of hooks); ignore result when activeId is controlled externally
  const scrollActiveId = useScrollspy(ids, scrollspyOptions)
  const activeId = externalActiveId !== undefined ? externalActiveId : scrollActiveId

  const list = (
    <ul className={styles.navList}>
      {items.map((item) => {
        const isActive = activeId === item.id
        const isExternal = !!item.external
        const isSubItem = item.level === 3

        if (isExternal) {
          return (
            <li key={item.href}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.navLink} ${isSubItem ? styles.navLinkSub : ''}`}
              >
                {item.label} ↗
              </a>
            </li>
          )
        }

        return (
          <li key={item.id}>
            <Link
              href={item.href}
              className={`${styles.navLink} ${isSubItem ? styles.navLinkSub : ''} ${isActive ? styles.navLinkActive : ''}`}
              aria-current={isActive ? 'location' : undefined}
            >
              {item.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )

  if (nested) return list

  return (
    <nav className={styles.sidebarNav} aria-label={ariaLabel ?? label}>
      {label && <p className={styles.label}>{label}</p>}
      {list}
    </nav>
  )
}
