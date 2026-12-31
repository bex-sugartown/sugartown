import { useState, useEffect, useRef } from 'react'
import { resolveNavLink } from '../lib/resolveNavUrl'
import { getActiveNavIndex } from '../lib/navSection'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { urlFor } from '../lib/sanity'
import { Button, Container, IconButton } from '../design-system'
import { Menu, Search } from 'lucide-react'
import NavigationItem from './atoms/NavigationItem'
import Drawer from './Drawer'
import DrawerNav from './DrawerNav'
import Preheader from './Preheader'
import ThemeToggle from './ThemeToggle'
import styles from './Header.module.css'
import { mapCtaStyle } from '../lib/ctaVariant'
import { SEARCH_PATH } from '../lib/routes'


export default function Header({ siteSettings }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const headerRef = useRef(/** @type {HTMLElement | null} */ (null))
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    const update = () => {
      document.documentElement.style.setProperty('--st-header-height', `${el.offsetHeight}px`)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [siteSettings])

  if (!siteSettings) return null

  const { siteLogo, siteTitle, primaryNav, headerCta, preheader, footerColumns, socialLinks, copyrightText } = siteSettings

  const activeNavIndex = getActiveNavIndex(primaryNav?.items, pathname)

  const ctaElement = headerCta?.url ? (
    <Button
      variant={mapCtaStyle(headerCta.style)}
      href={headerCta.url}
      openInNewTab={headerCta.openInNewTab}
      className={styles.headerCtaButton}
    >
      {headerCta.label || headerCta.internalTitle}
    </Button>
  ) : null

  return (
    <>
      {preheader && <Preheader preheader={preheader} />}

      <header ref={headerRef} className={`${styles.header}${scrolled ? ` ${styles.scrolled}` : ''}`}>
        <Container size="site" className={styles.inner}>
          {siteLogo?.asset && (
            <RouterLink to="/" className={styles.logoLink}>
              <img
                src={urlFor(siteLogo.asset).width(360).url()}
                alt={siteLogo.alt || `Logo: ${siteTitle || 'Home'}`}
                width={180}
                height={73}
                className={styles.logoImage}
              />
            </RouterLink>
          )}

          {/* Desktop nav */}
          {primaryNav?.items && primaryNav.items.length > 0 && (
            <nav className={styles.nav} aria-label="Main">
              {primaryNav.items.map((item, index) => {
                const {url, openInNewTab} = resolveNavLink(item)
                return (
                  <NavigationItem
                    key={index}
                    current={index === activeNavIndex}
                    label={item.label}
                    url={url}
                    openInNewTab={openInNewTab}
                    children={item.children}
                  />
                )
              })}
            </nav>
          )}

          <div className={styles.cta}>
            {ctaElement}
            <IconButton
              shape="circle"
              href={SEARCH_PATH}
              selected={pathname === SEARCH_PATH}
              aria-label="Search"
              title="Search"
            >
              <Search size={18} aria-hidden="true" />
            </IconButton>
            <ThemeToggle className={styles.headerThemeToggle} />

            {/* Hamburger — mobile only */}
            <button
              className={styles.hamburger}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              type="button"
            >
              <Menu size={24} aria-hidden="true" />
            </button>
          </div>
        </Container>
      </header>

      {/* Mobile drawer */}
      <Drawer label="Navigation menu" open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <DrawerNav
          items={primaryNav?.items}
          cta={ctaElement}
          themeToggle={<ThemeToggle />}
          footerColumns={footerColumns}
          socialLinks={socialLinks}
          copyrightText={copyrightText}
          siteTitle={siteTitle}
          onClose={() => setMobileOpen(false)}
        />
      </Drawer>
    </>
  )
}
