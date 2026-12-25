import React from 'react';
import styles from './SectionLabel.module.css';

export type SectionLabelLevel = 'h2' | 'h3' | 'h4';

interface SectionLabelBase {
  /** Heading level for the title element (or name, when title is absent). Default: 'h2'. */
  level?: SectionLabelLevel;
  className?: string;
}

interface SectionLabelFolio extends SectionLabelBase {
  /** `folio` is the three-zone row; `index` is one large letter with a line beside it. */
  variant?: 'folio';
  /** Section number, such as "§ 03". */
  number?: React.ReactNode;
  /** Decorative label — becomes the heading when title is absent. */
  name?: React.ReactNode;
  /** The semantic heading text, when present. */
  title?: React.ReactNode;
  /** Right-aligned mono kicker text. */
  kicker?: React.ReactNode;
}

interface SectionLabelIndex extends SectionLabelBase {
  variant: 'index';
  title: React.ReactNode;
  number?: never;
  name?: never;
  kicker?: never;
}

export type SectionLabelProps = SectionLabelFolio | SectionLabelIndex;

/**
 * SectionLabel — the heading row that names a section and separates it with a line.
 *
 * folio: §NN · name (mono left) | Cormorant title (centre) | mono kicker (right), over a 1px line
 * index: the title as a large pink heading, with a 2px line filling the row (A to Z lists)
 * Contract: SectionLabel.contract.md
 */
export function SectionLabel({ variant = 'folio', number, name, title, kicker, level = 'h2', className }: SectionLabelProps) {
  // When title is present it is the semantic heading; name is a decorative label.
  // When only name is present, name is the heading (at the given level).
  const TitleEl = level;
  if (variant === 'index') {
    return <TitleEl className={[styles.index, className].filter(Boolean).join(' ')}>{title}</TitleEl>;
  }
  const NameEl = title ? 'span' : level;
  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')}>
      <div className={styles.left}>
        {number && <span className={styles.number}>{number}</span>}
        {name   && <NameEl className={styles.name}>{name}</NameEl>}
      </div>
      {title  && <TitleEl className={styles.title}>{title}</TitleEl>}
      {kicker && <span className={styles.kicker}>{kicker}</span>}
    </div>
  );
}
