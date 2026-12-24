/**
 * CardBuilderSection — EPIC-0160
 *
 * An editor-built section of cards from `cardBuilderSection` data: the heading and the layout.
 * Grid and list cards are drawn by ContentCard through the fromBuilderItem adapter (#472);
 * tile layout is a grid of StatTiles.
 *
 * Grid layout: max 3 columns, column count derived from card count.
 *   1 card → 1 col, 2 or 4 cards → 2 cols, 3/5/6+ → 3 cols.
 */
import { useMemo } from 'react'
import { SectionLabel, Grid, StatTile } from '../design-system'
import { useStats } from '../lib/stats'
import { preprocessPortableText, hasStatsTokens } from '../lib/portableTextStatsVars'
import { fromBuilderItem } from '../lib/cardModel'
import ContentCard from './ContentCard'
import styles from './CardBuilderSection.module.css'

/**
 * Extract plain text from a PortableText block array (first paragraph only).
 * Used to populate the StatTile body prop in tile layout.
 */
function ptToText(blocks) {
  if (!blocks) return undefined
  const text = blocks
    .filter((b) => b._type === 'block')
    .map((b) => b.children?.map((c) => c.text ?? '').join('') ?? '')
    .join(' ')
    .trim()
  return text || undefined
}

/**
 * Compute grid column count from card count.
 * 1 → 1 col, 2 or 4 → 2 cols, 3/5/6+ → 3 cols.
 */
function getGridCols(count) {
  if (count === 1) return 1
  if (count === 2 || count === 4) return 2
  return 3
}

/**
 * CardBuilderSection — page section renderer.
 * Receives { heading, layout, cards[] } from the GROQ projection.
 */
export default function CardBuilderSection({ section }) {
  const { heading, layout = 'grid' } = section
  // #311: card bodies take {{stats}} tokens, like every other PT section. Hook before the early return.
  const stats = useStats(hasStatsTokens(...(section.cards ?? []).map((card) => card.body)))
  const cards = useMemo(
    () =>
      section.cards?.map((card) => {
        const body = card.body ? preprocessPortableText(card.body, stats) : card.body
        return body === card.body ? card : { ...card, body }
      }),
    [section.cards, stats],
  )

  if (!cards?.length) return null

  if (layout === 'tile') {
    return (
      <section className={styles.section} id={section._sectionId}>
        {heading && <SectionLabel name={heading} />}
        <Grid spacing="0" accentTop accentColor="ink">
          {cards.map((card, index) => (
            <StatTile
              key={card._key || index}
              label={card.eyebrow || undefined}
              value={card.title}
              body={ptToText(card.body)}
              labelColor="brand"
            />
          ))}
        </Grid>
      </section>
    )
  }

  const isGrid = layout !== 'list'
  const layoutClass = isGrid ? styles.grid : styles.list
  const gridStyle = isGrid ? { '--grid-cols': getGridCols(cards.length) } : undefined

  return (
    <section className={styles.section} id={section._sectionId}>
      {heading && <h2 className={styles.heading}>{heading}</h2>}
      <div className={layoutClass} style={gridStyle}>
        {cards.map((card, index) => (
          <ContentCard key={card._key || index} card={fromBuilderItem(card)} variant={isGrid ? 'default' : 'listing'} />
        ))}
      </div>
    </section>
  )
}
