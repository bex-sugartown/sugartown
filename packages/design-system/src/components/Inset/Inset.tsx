import React from 'react';
import styles from './Inset.module.css';

/**
 * Inset — Sugartown Design System (ST-292)
 *
 * Prose set into the page behind a left rule. One component, two variants:
 *
 * - `quote` (default): a quotation. Renders <blockquote>, italic, muted colour,
 *   optional `citation` as <footer><cite>. Replaces the retired Blockquote
 *   component; the look is unchanged.
 * - `summary`: the TL;DR. Renders <section aria-label={label}>, a region named
 *   by its visible label, with the label in mono above roman body text one step
 *   up from body size. Fed by the `tldr` field (apps/web lib/tldr.js).
 *
 * Callout is the boxed family (info, tip, warn, danger, banner); Inset is the
 * unboxed one. Rule width, colour and inset come from the --st-blockquote-* tokens.
 */
export type InsetVariant = 'quote' | 'summary';

export interface InsetProps {
  /** `quote` (default) or `summary`. */
  variant?: InsetVariant;
  children: React.ReactNode;
  /** Summary only: the visible label, which also names the region. Default "TL;DR". */
  label?: string;
  /** Quote only: attribution, rendered as <footer><cite>. */
  citation?: string;
  className?: string;
}

export function Inset({ variant = 'quote', children, label = 'TL;DR', citation, className }: InsetProps) {
  const classNames = [styles.inset, styles[variant], className].filter(Boolean).join(' ');

  if (variant === 'summary') {
    return (
      <section className={classNames} aria-label={label}>
        <p className={styles.label}>{label}</p>
        <div className={styles.body}>{children}</div>
      </section>
    );
  }

  return (
    <blockquote className={classNames}>
      {children}
      {citation && (
        <footer className={styles.footer}>
          <cite className={styles.cite}>{citation}</cite>
        </footer>
      )}
    </blockquote>
  );
}
