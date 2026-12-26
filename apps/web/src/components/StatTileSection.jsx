import { Grid, SectionLabel, StatTile } from '../design-system'

/**
 * StatTileSection — a row of StatTiles under one SectionLabel (#476).
 *
 * Takes a list of tiles and does not know where they came from. Three sources feed it: `cardSection`
 * (stats typed in Studio), and the recently-shipped and design-system-stats trust reports.
 *
 * `tiles` are StatTile props, plus an optional `key`. `footer` is drawn under the grid, such as a row of links.
 *
 * @param {{ id?: string, number?: any, name?: any, title?: any, kicker?: any, tiles: any[] | undefined,
 *   columns?: any, accentColor?: any, footer?: React.ReactNode, className?: string }} props
 */
export default function StatTileSection({
  id,
  number,
  name,
  title,
  kicker,
  tiles,
  columns = 4,
  accentColor = 'ink',
  footer,
  className,
}) {
  if (!tiles?.length) return null
  const hasLabel = number || name || title || kicker
  return (
    <div id={id} className={className}>
      {hasLabel && <SectionLabel number={number} name={name} title={title} kicker={kicker} />}
      {/* One element, so a parent that spaces its children keeps the footer against the grid. */}
      <div>
        <Grid spacing="0" accentTop accentColor={accentColor} columns={columns} tabletColumns={2}>
          {tiles.map(({ key, ...tile }, i) => <StatTile key={key ?? i} {...tile} />)}
        </Grid>
        {footer}
      </div>
    </div>
  )
}
