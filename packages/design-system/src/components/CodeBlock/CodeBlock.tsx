import { useEffect, useRef } from 'react';
import styles from './CodeBlock.module.css';

/**
 * CodeBlock — Sugartown Design System
 *
 * Preformatted code block with syntax highlighting via Prism.js.
 * Custom Sugartown theme: pink keywords, seafoam strings, lime comments.
 *
 * Canonical CSS: artifacts/style 260118.css §02 Canonical HTML
 */
export interface CodeBlockProps {
  /** Source code to display */
  code: string;
  /** Prism.js language identifier (e.g. 'javascript', 'css') */
  language?: string;
  /** Optional filename label (displayed above the code) */
  filename?: string;
}

/** Map of language aliases for display label */
const LANGUAGE_LABELS: Record<string, string> = {
  javascript: 'JS',
  typescript: 'TS',
  jsx: 'JSX',
  tsx: 'TSX',
  css: 'CSS',
  scss: 'SCSS',
  html: 'HTML',
  markup: 'HTML',
  json: 'JSON',
  bash: 'Bash',
  python: 'Python',
  markdown: 'Markdown',
  yaml: 'YAML',
  sql: 'SQL',
};

export function CodeBlock({
  code,
  language,
  filename,
}: CodeBlockProps) {
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!language) return;
    let cancelled = false;
    // The code is readable before this arrives, and stays so, uncolored, if it never does.
    import('./prism')
      .then(({ default: Prism }) => {
        if (!cancelled && codeRef.current) Prism.highlightElement(codeRef.current);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [code, language]);

  const langClass = language ? `language-${language}` : '';
  const label = language ? LANGUAGE_LABELS[language] ?? language : undefined;

  return (
    <div className={styles.block}>
      {(label || filename) && (
        <div className={styles.meta}>
          {filename && <span className={styles.filename}>{filename}</span>}
          {label && <span className={styles.label}>{label}</span>}
        </div>
      )}
      <pre className={styles.pre}>
        <code ref={codeRef} className={`${styles.code} ${langClass}`}>
          {code}
        </code>
      </pre>
    </div>
  );
}
