import { useState, useEffect } from 'react'
import { NavLink, useMatch, useLocation } from 'react-router-dom'
import Drawer from '../Drawer'
import ContentsStrip from '../ContentsStrip'
import { PLATFORM_ROUTES, TRUST_LINKS, getArchivePath } from '../../lib/routes'
import useScrollspy from '../../lib/useScrollspy'
import { Sidebar } from '@sugartown/design-system'
import SidebarNav from '../../design-system/components/sidebar-nav/SidebarNav'
import styles from './PlatformSidebar.module.css'

const RELEASES_PATH = /** @type {string} */ (getArchivePath('releaseNote'))
//DEL getArchivePath('releaseNote')

const NAV_SECTIONS = [
  {
    label: 'Overview',
    to: PLATFORM_ROUTES.root,
    end: true,
  },
  {
    label: 'Governance',
    to: PLATFORM_ROUTES.governance,
    items: [
      { label: 'Recent releases', to: `${PLATFORM_ROUTES.governance}#recent-releases` },
      // A page of its own: current on the list and on every release under it (#613)
      { label: 'Release notes', to: RELEASES_PATH },
      { label: 'Roadmap', to: `${PLATFORM_ROUTES.governance}#roadmap` },
      { label: 'Release process', to: `${PLATFORM_ROUTES.governance}#release-process` },
      { label: 'Site performance', to: `${PLATFORM_ROUTES.governance}#site-performance` },
      { label: 'Code health', to: `${PLATFORM_ROUTES.governance}#code-health` },
      { label: 'Artifacts', to: `${PLATFORM_ROUTES.governance}#governance-artifacts` },
    ],
  },
  {
    label: 'Monorepo',
    to: PLATFORM_ROUTES.monorepo,
    items: [
      { label: 'Architecture', to: `${PLATFORM_ROUTES.monorepo}#workspace-topology` },
      { label: 'Build pipeline', to: `${PLATFORM_ROUTES.monorepo}#build-pipeline` },
      { label: 'Artifacts', to: `${PLATFORM_ROUTES.monorepo}#monorepo-artifacts` },
    ],
  },
  {
    label: 'CMS',
    to: PLATFORM_ROUTES.cms,
    items: [
      { label: 'Schema ERD', to: `${PLATFORM_ROUTES.cms}#schema-erd` },
      { label: 'Schema Architecture', to: `${PLATFORM_ROUTES.cms}#schema-architecture` },
      { label: 'Relationships', to: `${PLATFORM_ROUTES.cms}#relationships` },
      { label: 'Content models', to: PLATFORM_ROUTES.cmsContentModels },
      { label: 'Artifacts', to: `${PLATFORM_ROUTES.cms}#cms-artifacts` },
    ],
  },
  {
    label: 'Design System',
    to: PLATFORM_ROUTES.designSystem,
    items: [
      { label: 'Token architecture', to: `${PLATFORM_ROUTES.designSystem}#token-architecture` },
      { label: 'Component registry', to: PLATFORM_ROUTES.dsRegistry },
      { label: 'Section modules', to: PLATFORM_ROUTES.dsSections },
      { label: 'Architecture', to: `${PLATFORM_ROUTES.designSystem}#architecture-figjam` },
      { label: 'Storybook', href: TRUST_LINKS.storybook },
      { label: 'Artifacts', to: `${PLATFORM_ROUTES.designSystem}#ds-artifacts` },
    ],
  },
]

// All hash segment IDs across all sections — watched by scroll observer
const ALL_HASH_IDS = NAV_SECTIONS
  .flatMap((s) => s.items ?? [])
  .flatMap((item) => item.to?.split('#')[1] ?? [])

// ── Scroll-aware active section hook ────────────────────────────────────────
// Delegates IO-based scrollspy to useScrollspy; handles hash-seeded initial
// state so the correct link is highlighted immediately on load/navigation.
function useActiveSection() {
  const { pathname, hash } = useLocation()
  // Seed from URL hash so the correct item is active immediately on load/navigation
  const [hashId, setHashId] = useState(() => (hash ? hash.slice(1) : null))

  useEffect(() => {
    setHashId(hash ? hash.slice(1) : null)
  }, [hash])

  // resetKey=pathname so the observer re-attaches when navigating between
  // platform pages (same IDs, different DOM elements after route change).
  // The default 25% band reaches past where a jumped-to section stops, below the header (#578).
  const scrollActiveId = useScrollspy(ALL_HASH_IDS, { resetKey: pathname })

  // scrollActiveId wins once the observer fires; fall back to hash seed until then. A hash that
  // no menu item points at, such as a registry section, leaves the page's own item marked (#578).
  // A release heading can share an id with a Governance section, so nothing is watched there (#613)
  if (pathname.startsWith(RELEASES_PATH)) return null
  return scrollActiveId ?? (hashId && ALL_HASH_IDS.includes(hashId) ? hashId : null)
}

function SidebarSection({ section, activeId }) {
  const { pathname } = useLocation()
  const sectionMatch = useMatch({ path: section.to ?? '', end: false })
  const sectionActive = section.items?.length && !!sectionMatch

  // For sub-items that are full routes (no hash), scrollspy never fires — derive
  // active state from the current pathname instead.
  const under = (to) => pathname === to || pathname.startsWith(`${to}/`)
  const pageItem = section.items?.find((item) => item.to && !item.to.includes('#') && under(item.to))
  const resolvedActiveId = activeId ?? pageItem?.to ?? null
  const holdsReleases = pageItem?.to === RELEASES_PATH

  if (!section.items?.length) {
    return (
      <div className={styles.section}>
        <NavLink
          to={section.to}
          end={section.end ?? false}
          className={({ isActive }) =>
            `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
          }
        >
          {section.label}
        </NavLink>
      </div>
    )
  }

  return (
    <div className={`${styles.section} ${sectionActive ? styles.sectionActive : ''}`}>
      <NavLink
        to={section.to}
        end
        onClick={() => window.scrollTo(0, 0)}
        className={({ isActive }) =>
          `${styles.sectionLabel} ${isActive || holdsReleases ? styles.sectionLabelActive : ''}`
        }
      >
        {section.label}
      </NavLink>
      <SidebarNav
        items={section.items.map((item) => ({
          id: item.to ? item.to.split('#')[1] ?? item.to : item.href,
          label: item.label,
          // On this page a bare #id, so choosing the same link twice still scrolls to it (#509)
          href: item.href ?? (item.to.startsWith(`${pathname}#`) ? item.to.slice(pathname.length) : item.to),
          external: !!item.href,
        }))}
        activeId={resolvedActiveId}
        nested
      />
    </div>
  )
}

export default function PlatformSidebar({ stripSlotRef }) {
  const activeId = useActiveSection()
  const { pathname } = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  // This layout stays mounted from page to page, so a drawer left open would cover the page just chosen
  useEffect(() => { setDrawerOpen(false) }, [pathname])

  const navContent = (
    <nav aria-label="Platform">
      {NAV_SECTIONS.map((s) => (
        <SidebarSection key={s.label} section={s} activeId={activeId} />
      ))}
    </nav>
  )

  return (
    <>
      <ContentsStrip
        label="Platform"
        open={drawerOpen}
        onOpen={() => setDrawerOpen(true)}
        breakpoint="lg"
        slotRef={stripSlotRef}
      />
      <Drawer
        label="Platform navigation"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <div style={{ padding: '1rem' }}>
          {navContent}
        </div>
      </Drawer>
      <Sidebar
        side="left"
        aria-label="Platform navigation"
      >
        {navContent}
      </Sidebar>
    </>
  )
}
