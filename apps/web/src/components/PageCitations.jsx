/**
 * PageCitations: the numbered endnotes of a page, from a document's `citations[]`.
 * Maps the data onto CitationZone and CitationNote; draws nothing when there are none.
 * `className` adds a wrapper, for pages whose layout grid needs the full-span row.
 */
import { CitationNote, CitationZone } from '../design-system'

/** @param {{ citations?: any[] | null, className?: string }} props */
export default function PageCitations({ citations, className }) {
  if (!citations?.length) return null

  const zone = (
    <CitationZone>
      {citations.map((cite, i) => (
        <CitationNote key={cite._key ?? i} index={i + 1}>
          {cite.text}
          {cite.url && (
            <> <a href={cite.url} target="_blank" rel="noopener noreferrer">{cite.label || cite.url}</a></>
          )}
        </CitationNote>
      ))}
    </CitationZone>
  )

  return className ? <div className={className}>{zone}</div> : zone
}
