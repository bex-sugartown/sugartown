import React from 'react';
import styles from './Sidebar.module.css';

export type SidebarSide = 'left' | 'right';

export interface SidebarProps {
  /** Which side of the content the column is on. The dividing line goes on the edge that faces the content. */
  side?: SidebarSide;
  /** Names the column for screen readers. */
  'aria-label'?: string;
  children?: React.ReactNode;
}

/**
 * Sidebar — layout primitive.
 *
 * Provides: the side column from 1024px up, with a sticky inner panel and a dividing line.
 * Below 1024px it is hidden, and the caller draws a ContentsStrip that opens a Drawer with the
 * same content. Content is the caller's concern.
 *
 * Use for: the side column of a page, whatever it holds.
 * Not for: the list of links inside it, which is SidebarNav in the web app. (#484)
 */
export function Sidebar({ side = 'right', 'aria-label': ariaLabel, children }: SidebarProps) {
  return (
    <aside
      className={`${styles.sidebar} ${side === 'left' ? styles.sideLeft : styles.sideRight}`}
      aria-label={ariaLabel}
    >
      <div className={styles.panel}>{children}</div>
    </aside>
  );
}
