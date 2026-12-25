/**
 * SidebarNav — shared anchor-link list for sidebar nav surfaces.
 *
 * Use for: a list of navigation links, to sections of a page or to other pages, with the current one marked.
 * Not for: the side column that holds it (Sidebar). Also goes inside Drawer on small screens. (#484)
 *
 * Encapsulates: link rendering with active-state styling, useScrollspy
 * integration, optional collapsible wrapper, external-link treatment.
 *
 * Each sidebar shell (PageSidebar, PlatformSidebar, etc.) keeps its own
 * layout wrapper (sticky, gutter, breakpoint behaviour) but delegates
 * link list rendering to this component.
 */
import { useState, useEffect } from 'react'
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

export interface SidebarNavProps {
  /** The links, in order. */
  items?: SidebarNavItem[]
  /** Heading above the list. Also the accessible name when `ariaLabel` is not set. */
  label?: string
  /** The current item, when the caller decides it. Without it the list tracks scrolling. */
  activeId?: string | null
  /** Passed to `useScrollspy`. */
  scrollspyOptions?: { rootMargin?: string; resetKey?: string }
  /** Puts the list in a `<details>` element, with the label as its summary. */
  collapsible?: boolean
  /** Whether a collapsible list starts open. */
  defaultOpen?: boolean
  /** Accessible name of the `<nav>`. */
  ariaLabel?: string
}

export default function SidebarNav({
  items = [],
  label,
  activeId: externalActiveId,
  scrollspyOptions,
  collapsible = false,
  defaultOpen = true,
  ariaLabel,
}: SidebarNavProps) {
  const [open, setOpen] = useState(defaultOpen)
  useEffect(() => { setOpen(defaultOpen) }, [defaultOpen])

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
            <a
              href={item.href}
              className={`${styles.navLink} ${isSubItem ? styles.navLinkSub : ''} ${isActive ? styles.navLinkActive : ''}`}
              aria-current={isActive ? 'location' : undefined}
            >
              {item.label}
            </a>
          </li>
        )
      })}
    </ul>
  )

  const nav = (
    <nav className={styles.sidebarNav} aria-label={ariaLabel ?? label}>
      {label && <p className={styles.label}>{label}</p>}
      {list}
    </nav>
  )

  if (!collapsible) return nav

  return (
    <details
      className={styles.collapsible}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary className={styles.summary}>{label}</summary>
      <div className={styles.collapsibleInner}>{list}</div>
    </details>
  )
}
