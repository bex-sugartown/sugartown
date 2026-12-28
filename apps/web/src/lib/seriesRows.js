/**
 * seriesRows.js: series data as rows for the DS List (#396). Shared by the two series pages and
 * their stories.
 */
import { getCanonicalPath, TYPE_LABELS } from './routes.js'
import { formatDate } from './formatDate.js'

/** One row per series: part count, title, date of the newest part. */
export function seriesRows(allSeries) {
  return allSeries.map((s) => ({
    key: s._id,
    tag: s.partCount === 1 ? '1 part' : `${s.partCount} parts`,
    title: s.title,
    date: formatDate(s.latest) ?? undefined,
    href: getCanonicalPath({ docType: 'series', slug: s.slug }),
  }))
}

/** One row per part, in the order given: part number and type, title, publish date. */
export function partRows(parts) {
  return parts.map((part, i) => ({
    key: part._id,
    tag: `Part ${part.partNumber ?? i + 1} · ${TYPE_LABELS[part._type] ?? part._type}`,
    title: part.title,
    date: formatDate(part.publishedAt) ?? undefined,
    href: getCanonicalPath({ docType: part._type, slug: part.slug }),
  }))
}

export const SERIES_COLUMNS = { tag: 'Parts', title: 'Title', date: 'Latest' }
export const PART_COLUMNS = { tag: 'Part', title: 'Title', date: 'Published' }
export const SERIES_LEDE = 'Longer stories told in parts, in reading order.'
