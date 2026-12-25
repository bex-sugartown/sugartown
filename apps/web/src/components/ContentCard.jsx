/**
 * ContentCard — the site's one card pattern: a card model drawn in the DS Card frame (#472).
 *
 * It fills Card's slots with the status badge, image, chips, body text, category, date and
 * citations. It takes a model, never a Sanity document: `lib/cardModel.jsx` has one adapter per source.
 *
 *   <ContentCard card={fromContentItem(item, { docType: 'article' })} />
 *   <ContentCard card={fromBuilderItem(card)} variant="listing" />
 */
import { useId, useMemo } from 'react'
import { PortableText } from '@portabletext/react'
import { Card, Chip, CitationMarker, CitationNote, CitationZone, MediaLabel } from '../design-system'
import { getOverlayStyles, parseOverlay, ensureSvgFilter } from '@sugartown/design-system'
import { formatDate } from '../lib/formatDate'
import { LinkAnnotation } from './portableTextComponents'
import GlossaryTermAnnotation from './GlossaryTermAnnotation'
import styles from './ContentCard.module.css'

/** Editor-stored citation index → card-local number (1..N), so body markers match the notes. */
function buildCitationIndexMap(body) {
  const map = new Map()
  for (const block of body ?? []) {
    for (const def of block.markDefs ?? []) {
      if (def._type === 'citationRef' && def.index != null && !map.has(def.index)) map.set(def.index, map.size + 1)
    }
  }
  return map
}

/** Portable Text renderer for card bodies: styled text only, no images.
 * @returns {Partial<import('@portabletext/react').PortableTextReactComponents>} */
function makeBodyComponents(citationIndexMap, idPrefix) {
  return {
    block: {
      normal: ({ children }) => <p className={styles.bodyParagraph}>{children}</p>,
    },
    marks: {
      strong: ({ children }) => <strong>{children}</strong>,
      em: ({ children }) => <em>{children}</em>,
      code: ({ children }) => <code>{children}</code>,
      link: ({ value, children }) => (
        <LinkAnnotation value={value} className={styles.bodyLink}>{children}</LinkAnnotation>
      ),
      citationRef: ({ value, children }) => (
        <>
          {children}
          <CitationMarker index={citationIndexMap.get(value?.index) ?? value?.index ?? 1} idPrefix={idPrefix} />
        </>
      ),
      glossaryTermRef: ({ value, children }) => (
        <GlossaryTermAnnotation value={value}>{children}</GlossaryTermAnnotation>
      ),
    },
  }
}

function CardBody({ value, idPrefix }) {
  // Memoised: a new components map is a new component type to React, which would remount
  // every paragraph and mark (and reset an open glossary popover) on each re-render
  const components = useMemo(() => makeBodyComponents(buildCitationIndexMap(value), idPrefix), [value, idPrefix])
  return (
    <div className={styles.body}>
      <PortableText value={value} components={components} />
    </div>
  )
}

const OVERLAY_CLASS = {
  duotone: styles.cardDuotone,
  'dark-scrim': styles.cardDarkScrim,
  color: styles.cardColorOverlay,
  greyscale: styles.cardGreyscale,
}

function CardImage({ image, variant }) {
  const { parsedType, preset, showPanel } = parseOverlay(image.overlay)
  const hasOverlay = parsedType && parsedType !== 'none'
  const isExtreme = parsedType === 'duotone' && preset === 'extreme'
  if (isExtreme) ensureSvgFilter()

  const className = [
    styles.cardOverlay,
    hasOverlay && OVERLAY_CLASS[parsedType],
    isExtreme && styles.cardDuotoneExtreme,
    showPanel && styles.cardPanel,
  ].filter(Boolean).join(' ')
  const { hotspot } = image
  const style = {
    ...(hasOverlay ? getOverlayStyles(image.overlay) : {}),
    ...(hotspot ? { '--st-card-thumb-position': `${Math.round(hotspot.x * 100)}% ${Math.round(hotspot.y * 100)}%` } : {}),
  }
  // width and height give the browser the 16:9 ratio before the image loads, so nothing shifts
  const size = variant === 'listing' ? { width: 400, height: 225 } : { width: 1600, height: 900 }

  return (
    <div className={className} style={style}>
      <img src={image.url} alt={image.alt} loading="lazy" decoding="async" {...size} />
      {image.label && <MediaLabel frame {...image.label} interactive={false} />}
    </div>
  )
}

function ChipGroup({ label, chips }) {
  if (!chips?.length) return null
  return (
    <div className={styles.chipGroup}>
      <span className={styles.chipGroupLabel}>{label}</span>
      <ul className={styles.chipRow} aria-label={label}>
        {chips.map((chip, i) => (
          <li key={`${i}-${chip.label}`}>
            <Chip variant="tag" label={chip.label} href={chip.href} size="sm" />
          </li>
        ))}
      </ul>
    </div>
  )
}

function CardNotes({ notes, idPrefix }) {
  return (
    <div className={styles.notes}>
      <CitationZone>
        {notes.map(({ text, label, href, external }, i) => (
          <CitationNote key={i} index={i + 1} idPrefix={idPrefix}>
            {text && <span className={styles.citationPrefix}>{text} </span>}
            {href ? (
              <a
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className={styles.citationLink}
                aria-label={label}
              >
                {label}
              </a>
            ) : (
              label !== text && label
            )}
          </CitationNote>
        ))}
      </CitationZone>
    </div>
  )
}

/**
 * @param {{
 *   card: any,
 *   variant?: import('@sugartown/design-system').CardProps['variant'],
 *   density?: import('@sugartown/design-system').CardProps['density'],
 * }} props
 */
export default function ContentCard({ card, variant = 'default', density = 'default' }) {
  const { status, image, tools, tags, category, date, dateLabel, body, notes } = card
  // Every card numbers its notes from 1, so each card needs its own ids (#510)
  const idPrefix = useId()
  const hasMeta = Boolean(category || date)
  const hasNotes = notes?.length > 0
  const hasMain = tools?.length > 0 || tags?.length > 0 || Boolean(body)

  return (
    <Card
      variant={variant}
      density={density}
      href={card.href}
      title={card.title}
      eyebrow={card.eyebrow}
      showFolio={card.showFolio}
      excerpt={card.excerpt}
      badge={status && (
        // Every status dot is pink; a draft is a hollow ring (ST-424)
        <Chip variant="badge" color="pink" dotStyle={status === 'draft' ? 'outline' : 'solid'} size="sm" aria-label={`Status: ${status}`}>
          {status}
        </Chip>
      )}
      media={image && <CardImage image={image} variant={variant} />}
      footer={(hasMeta || hasNotes) && (
        <>
          {hasMeta && (
            <div className={[styles.metaRow, density === 'compact' && styles.compact].filter(Boolean).join(' ')}>
              <span className={styles.category}>{category}</span>
              {date && (
                <time className={styles.date} dateTime={date}>
                  {dateLabel ? `${dateLabel} ` : ''}{formatDate(date)}
                </time>
              )}
            </div>
          )}
          {hasNotes && <CardNotes notes={notes} idPrefix={idPrefix} />}
        </>
      )}
    >
      {hasMain && (
        <>
          {body && <CardBody value={body} idPrefix={idPrefix} />}
          <ChipGroup label="Tools" chips={tools} />
          <ChipGroup label="Tags" chips={tags} />
        </>
      )}
    </Card>
  )
}
