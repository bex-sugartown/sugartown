import React from 'react';
import styles from './Citation.module.css';

/* ══════════════════════════════════════════════════════
   st-citation — Knowledge Notation System
   Three exports: CitationMarker, CitationNote, CitationZone
   Typography layer — not card layer.
   ══════════════════════════════════════════════════════ */

const noteId = (index: number, idPrefix?: string) => `st-citation-${idPrefix ? `${idPrefix}-` : ''}${index}`;
const markerId = (index: number, idPrefix?: string) => `cite-ref-${idPrefix ? `${idPrefix}-` : ''}${index}`;

// ── CitationMarker ────────────────────────────────────

export interface CitationMarkerProps {
  /** The citation number, e.g. 1 */
  index: number;
  /** Keeps ids apart when one page has several numbered lists. Give the marker and its note the same value (#510). */
  idPrefix?: string;
}

/**
 * Inline superscript citation marker — renders [n] as a link to the note of the same `index`.
 * Place inline within body copy.
 */
export const CitationMarker: React.FC<CitationMarkerProps> = ({ index, idPrefix }) => {
  return (
    <sup className={styles.marker}>
      <a
        href={`#${noteId(index, idPrefix)}`}
        id={markerId(index, idPrefix)}
        role="doc-noteref"
        aria-label={`Citation ${index}`}
        className={styles.markerLink}
      >
        [{index}]
      </a>
    </sup>
  );
};


// ── CitationNote ──────────────────────────────────────

export interface CitationNoteProps {
  /** The citation number, e.g. 1 */
  index: number;
  /** The same value as on the marker (#510). */
  idPrefix?: string;
  /** The footnote text content */
  children: React.ReactNode;
}

/**
 * Single footnote line item — renders [n] + source text in monospace.
 * Place inside a CitationZone.
 */
export const CitationNote: React.FC<CitationNoteProps> = ({ index, idPrefix, children }) => {
  return (
    <p id={noteId(index, idPrefix)} className={styles.note}>
      <span className={styles.index}>[{index}]</span>
      {children}{' '}
      <a
        href={`#${markerId(index, idPrefix)}`}
        role="doc-backlink"
        aria-label={`Back to citation ${index}`}
        className={styles.backLink}
      >
        {'\u21a9'}
      </a>
    </p>
  );
};


// ── CitationZone ──────────────────────────────────────

export interface CitationZoneProps {
  /** CitationNote items */
  children: React.ReactNode;
}

/**
 * Semantic wrapper for all footnotes on a content surface.
 * Renders a dashed top border and stacks notes vertically.
 */
export const CitationZone: React.FC<CitationZoneProps> = ({ children }) => {
  return (
    // A labelled <section>, not <footer role="doc-endnotes">. The footer does not allow that role
    // (Lighthouse agent-accessibility-tree, aria-allowed-role, #84) and doc-endnote(s) are
    // deprecated in DPUB-ARIA 1.1 (axe aria-deprecated-role, #164). The label and the
    // doc-backlink links keep the footnote relationship for screen readers.
    <section className={styles.zone} aria-label="Footnotes">
      {children}
    </section>
  );
};
