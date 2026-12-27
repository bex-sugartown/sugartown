/**
 * GlossaryTermPopoverBody — the inside of a glossary term popover: name, abbreviation,
 * one-paragraph definition, "Read full definition" link. Shared by the hover popover on inline
 * term marks (GlossaryTermAnnotation) and the click popover on category-page term chips
 * (GlossaryTermChip), so the markup has one source (#386).
 */
import { Link } from 'react-router-dom'
import { toPlainText } from '../lib/plainText'
import styles from '../pages/GlossaryPage.module.css'

export default function GlossaryTermPopoverBody({ term, abbreviation, preview, href }) {
  const text = toPlainText(preview)
  return (
    <>
      <span className={styles.popoverTerm}>
        {term}
        {abbreviation && <span className={styles.popoverAbbr}>{abbreviation}</span>}
      </span>
      {text && <span className={styles.popoverDefinition}>{text}</span>}
      <Link to={href} className={styles.popoverLink}>
        Read full definition →
      </Link>
    </>
  )
}
