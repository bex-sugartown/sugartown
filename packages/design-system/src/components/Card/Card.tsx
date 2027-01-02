import React from 'react';
import styles from './Card.module.css';
import { Link } from '../../link/Link';
import { isExternalHref } from '../../link/isExternalHref';

/**
 * Card: the frame (#472). It owns the border, the padding, the whole-card link and where each
 * slot sits. It knows nothing about statuses, chips, dates or citations: the caller passes those
 * in as slots. On the site that caller is ContentCard.
 */
export interface CardProps {
  /** Layout. `default` puts the media above the text; `listing` puts it at the left. */
  variant?: 'default' | 'listing';
  /** 'compact' reduces padding and type scale. */
  density?: 'default' | 'compact';
  /** The card's heading. Also names the whole-card link. */
  title: string;
  /**
   * Makes the whole card a link, through the title link's ::after rather than a wrapping <a>.
   * Links in the eyebrow, main and footer slots stay clickable; the media slot sits under the link.
   */
  href?: string;
  /** Small label above the title: text, or text with links. */
  eyebrow?: React.ReactNode;
  /** Badge slot, top right: a Chip `variant="badge"`. */
  badge?: React.ReactNode;
  /** Moves the eyebrow and badge into a strip above the header, and draws rules between the parts. */
  showFolio?: boolean;
  /** Short plain-text description under the title. */
  excerpt?: string;
  /** Media slot: one image, with any label or overlay on it. The frame crops it to 16:9. */
  media?: React.ReactNode;
  /** Main slot, under the excerpt. */
  children?: React.ReactNode;
  /** Footer slot, held at the bottom of the card under a full-width line. */
  footer?: React.ReactNode;
  /** Extra class names for layout overrides from the parent grid. */
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  density = 'default',
  title,
  href,
  eyebrow,
  badge,
  showFolio = false,
  excerpt,
  media,
  children,
  footer,
  className,
}) => {
  const isListing = variant === 'listing';
  const rootClasses = [
    styles.card,
    isListing && styles.variantListing,
    density === 'compact' && styles.compact,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  // External hrefs get target/rel here rather than through the Link seam, which deliberately
  // omits them (SUG-230). A builder card's link is Sanity content and can be external.
  let titleNode: React.ReactNode = title;
  if (href && isExternalHref(href)) {
    titleNode = (
      <a href={href} target="_blank" rel="noopener noreferrer" className={styles.titleLink} aria-label={title}>
        {title}
      </a>
    );
  } else if (href) {
    titleNode = (
      <Link href={href} className={styles.titleLink} aria-label={title}>
        {title}
      </Link>
    );
  }

  const content = (
    <>
      <div className={styles.header}>
        {eyebrow && !showFolio && <div className={styles.eyebrow}>{eyebrow}</div>}
        {badge && !showFolio && <span className={styles.badge}>{badge}</span>}
        <h3 className={styles.title}>{titleNode}</h3>
      </div>
      {(excerpt || children) && (
        <div className={styles.body}>
          {excerpt && <p className={styles.excerpt}>{excerpt}</p>}
          {children}
        </div>
      )}
      {footer && <div className={styles.footer}>{footer}</div>}
    </>
  );

  return (
    <article className={rootClasses}>
      {media && !isListing && <div className={styles.mediaHero}>{media}</div>}
      {showFolio && (
        <div className={styles.cardFolio}>
          {eyebrow && <div className={styles.folioLabel}>{eyebrow}</div>}
          {badge}
        </div>
      )}
      {media && isListing ? (
        <div className={styles.listingRow}>
          <div className={styles.mediaRail}>{media}</div>
          <div className={styles.listingContent}>{content}</div>
        </div>
      ) : (
        content
      )}
    </article>
  );
};
