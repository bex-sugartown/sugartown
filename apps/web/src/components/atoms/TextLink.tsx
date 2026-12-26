import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { isExternalUrl } from '../../lib/linkUtils'
import styles from './TextLink.module.css'

export interface TextLinkProps {
  /** The link text. */
  label?: ReactNode
  /** Destination. A URL with a protocol opens in a new tab; no URL draws plain text. */
  url?: string
  /** Opens an internal page in a new tab too. */
  openInNewTab?: boolean
  /** The caller's own look, such as the footer's. */
  className?: string
}

/**
 * TextLink: a line of text that is a link, with its own colour, hover and focus.
 *
 * Uses React Router's Link for internal paths, plain <a> for external URLs.
 * External detection delegated to shared linkUtils.isExternalUrl().
 * Named TextLink so it is not confused with the design system's Link or React Router's (#511).
 */
export default function TextLink({ label, url, openInNewTab, className = '' }: TextLinkProps) {
  if (!url) {
    return <span className={`${styles.link} ${className}`}>{label}</span>
  }

  if (isExternalUrl(url) || openInNewTab) {
    return (
      <a
        href={url}
        className={`${styles.link} ${className}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label}
      </a>
    )
  }

  return (
    <RouterLink to={url} className={`${styles.link} ${className}`}>
      {label}
    </RouterLink>
  )
}
