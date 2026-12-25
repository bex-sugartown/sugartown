import React, { useState, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './Accordion.module.css';

/**
 * Accordion — Sugartown Design System
 *
 * Expand/collapse component using CSS grid-row animation.
 * Supports single-expand (one panel open at a time) or multi-expand mode.
 * Full a11y: aria-expanded, aria-controls, role="region", keyboard nav.
 *
 * SUG-99: ink top rule + hairline dividers + pink open chevron as base design.
 * `numbered` prop adds Q.NN prefix column and Cormorant question text.
 */

export interface AccordionItem {
  /** Unique identifier for this item */
  id: string;
  /** Content rendered in the trigger button */
  trigger: React.ReactNode;
  /** Content revealed when expanded */
  content: React.ReactNode;
}

export interface AccordionProps {
  /** Array of accordion items. Absent or empty renders nothing. */
  items?: AccordionItem[];
  /** Allow multiple items open at once (default: false — single-expand) */
  multi?: boolean;
  /** Ids of the items open at the start. Without `multi`, only the first one opens. */
  defaultOpen?: string[];
  /** Render Q.NN prefix column with Cormorant question text */
  numbered?: boolean;
  /** Prefix character for numbered items, e.g. 'Q' → Q.01 */
  numberPrefix?: string;
  /** Level of the heading around each question: one below the heading above the accordion. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

export function Accordion({
  items,
  multi = false,
  defaultOpen = [],
  numbered = false,
  numberPrefix = 'Q',
  headingLevel = 3,
}: AccordionProps) {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set(multi ? defaultOpen : defaultOpen.slice(0, 1)));
  const Heading = `h${headingLevel}` as const;
  const baseId = useId();

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(multi ? prev : []);
      if (prev.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Empty/absent collections render nothing rather than throwing on items.map.
  // Deliberately below the hooks — an early return above useState/useId would
  // break the Rules of Hooks. Matches the web copy, which is canonical here
  // (SUG-231 Phase 2).
  if (!items || items.length === 0) return null;

  return (
    <div className={styles.accordion}>
      {items.map((item, index) => {
        const isOpen = openIds.has(item.id);
        const triggerId = `${baseId}-trigger-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div
            key={item.id}
            className={`${styles.item} ${isOpen ? styles.itemOpen : ''}`}
          >
            <Heading className={styles.heading}>
              <button
                id={triggerId}
                type="button"
                className={`${styles.trigger} ${numbered ? styles.triggerNumbered : ''}`}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
              >
                {numbered && (
                  <span className={styles.qNumber}>
                    {numberPrefix}.{String(index + 1).padStart(2, '0')}
                  </span>
                )}
                <span className={styles.triggerLabel}>{item.trigger}</span>
                <ChevronDown
                  size={20}
                  className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                  aria-hidden="true"
                />
              </button>
            </Heading>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={`${styles.panel} ${isOpen ? styles.panelOpen : ''}`}
            >
              <div className={styles.panelInner}>{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
