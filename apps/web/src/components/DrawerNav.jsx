import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { resolveNavLink } from '../lib/resolveNavUrl'
import { getActiveNavIndex, navAriaCurrent } from '../lib/navSection'
import { isExternalUrl } from '../lib/linkUtils'
import Divider from './Divider'
import SocialLink from './atoms/SocialLink'
import styles from './Drawer.module.css'

const MENU_LINE = <Divider color="grey" spacing="none" value={{ style: 'subtle' }} />

/**
 * DrawerNav — nav-specific content for the mobile Drawer.
 *
 * Extracted from Drawer so the Drawer shell can accept arbitrary children.
 * Rendered by Header.jsx inside <Drawer>.
 */
export default function DrawerNav({
  items, cta, themeToggle, footerColumns, socialLinks, copyrightText, siteTitle,
  onClose,
}) {
  const [expandedIndex, setExpandedIndex] = useState(-1)
  const { pathname } = useLocation()
  const activeIndex = getActiveNavIndex(items, pathname)

  // The footer columns repeat the main items for the page footer; here both lists are in one panel (#672)
  const topUrls = new Set((items ?? []).map((item) => resolveNavLink(item).url))
  const footerItems = (footerColumns ?? [])
    .flatMap((column) => column.items ?? [])
    .filter((item) => !topUrls.has(resolveNavLink(item).url))

  const toggleAccordion = (index) => {
    setExpandedIndex(prev => prev === index ? -1 : index)
  }

  const handleLinkClick = () => onClose()

  function renderLink(url, label, openInNewTab, className) {
    if (!url) return <span className={className}>{label}</span>
    if (isExternalUrl(url) || openInNewTab) {
      return (
        <a href={url} className={className} target="_blank" rel="noopener noreferrer" onClick={handleLinkClick}>
          {label}
        </a>
      )
    }
    return (
      <NavLink
        to={url}
        className={({ isActive }) => `${className} ${isActive ? styles.active : ''}`}
        end={url === '/'}
        onClick={handleLinkClick}
      >
        {label}
      </NavLink>
    )
  }

  // A top item is current for its whole section, so it cannot use NavLink's own match.
  function renderTopLink(url, label, openInNewTab, index) {
    const ariaCurrent = navAriaCurrent(url, pathname, index === activeIndex)
    const className = `${styles.navItem} ${ariaCurrent ? styles.active : ''}`
    if (!url) return <span className={className} aria-current={ariaCurrent}>{label}</span>
    if (isExternalUrl(url) || openInNewTab) return renderLink(url, label, openInNewTab, className)
    return (
      <Link to={url} className={className} aria-current={ariaCurrent} onClick={handleLinkClick}>
        {label}
      </Link>
    )
  }

  return (
    <>
      <nav className={styles.navList} aria-label="Main">
        {items?.map((item, index) => {
          const { url, openInNewTab } = resolveNavLink(item)
          const hasChildren = item.children && item.children.length > 0
          const isExpanded = expandedIndex === index
          const isLast = index === (items?.length ?? 0) - 1

          if (!hasChildren) {
            return (
              <div key={index}>
                <div className={styles.navItemRow}>
                  {renderTopLink(url, item.label, openInNewTab, index)}
                </div>
                {!isLast && MENU_LINE}
              </div>
            )
          }

          return (
            <div key={index}>
              <div className={styles.navItemRow}>
                <div className={styles.accordionHeader}>
                  {renderTopLink(url, item.label, openInNewTab, index)}
                  <button
                    className={`${styles.accordionToggle} ${isExpanded ? styles.accordionToggleOpen : ''}`}
                    onClick={() => toggleAccordion(index)}
                    aria-expanded={isExpanded}
                    aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${item.label} submenu`}
                  >
                    <ChevronDown size={20} aria-hidden="true" />
                  </button>
                </div>

                <div className={`${styles.accordionPanel} ${isExpanded ? styles.accordionPanelOpen : ''}`}>
                  <div className={styles.accordionInner}>
                    {item.children.map((child, childIndex) => {
                      const { url: childUrl, openInNewTab: childNewTab } = resolveNavLink(child)
                      return (
                        <div key={childIndex}>
                          {renderLink(childUrl, child.label, childNewTab, styles.childItem)}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
              {!isLast && MENU_LINE}
            </div>
          )
        })}
      </nav>

      <div className={styles.drawerFooter}>
        {cta && <div className={styles.footerCta}>{cta}</div>}
        {MENU_LINE}
        {footerItems.length > 0 && (
          <div className={styles.footerLinks}>
            {footerItems.map((item, index) => {
              const { url, openInNewTab } = resolveNavLink(item)
              return (
                <span key={index}>
                  {renderLink(url, item.label, openInNewTab, styles.footerLink)}
                </span>
              )
            })}
          </div>
        )}
        {socialLinks && socialLinks.length > 0 && (
          <div className={styles.footerSocial}>
            <span className={styles.footerSocialLabel}>Connect</span>
            <div className={styles.footerSocialIcons}>
              {socialLinks.map((social, index) => (
                <SocialLink key={index} platform={social.icon} url={social.url} label={social.label} />
              ))}
            </div>
          </div>
        )}
        {MENU_LINE}
        <div className={styles.footerBottom}>
          {themeToggle}
          {copyrightText && (
            <span className={styles.footerCopyright}>
              &copy; {new Date().getFullYear()} {siteTitle}
            </span>
          )}
        </div>
      </div>
    </>
  )
}
