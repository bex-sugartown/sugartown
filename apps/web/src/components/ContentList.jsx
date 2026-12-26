/**
 * ContentList — app adapter that maps content items to the DS List (register).
 *
 * The DS List/ListItem primitive is content-agnostic; this adapter owns the
 * content concerns: which field becomes the gutter tag (see toRow), the
 * status→dot-colour map, date formatting, and href construction
 * via getCanonicalPath (URL Authority Rule). Replaces the old card-as-list-row
 * (ContentCard variant="listing") in list mode.
 *
 * SUG-167.
 */
import { List } from '../design-system'
import { getCanonicalPath, TYPE_LABELS } from '../lib/routes'
import { formatDate } from '../lib/formatDate'
import styles from './ContentList.module.css'

// Real node status enum (apps/studio/schemas/documents/node.ts) — no `active`.
const STATUS_LABELS = {
  exploring: 'Exploring',
  validated: 'Validated',
  operationalized: 'Operationalized',
  deprecated: 'Deprecated',
  evergreen: 'Evergreen',
}


function toRow(item, fallbackDocType, dateField) {
  const docType = fallbackDocType ?? item._type
  const status = item.status?.toLowerCase()
  // One meaning per list (#73). No docType means the list mixes types, so every row shows its
  // type. A list of one type shows what tells its rows apart: status (+ dot) for nodes, version
  // for release notes, first category for the rest. Category projections alias name↔title.
  const isMixed = !fallbackDocType
  const useStatus = !isMixed && docType === 'node' && status && STATUS_LABELS[status]
  const cat = item.categories?.[0]
  let tag = cat?.name ?? cat?.title
  if (isMixed) tag = TYPE_LABELS[docType]
  else if (useStatus) tag = STATUS_LABELS[status]
  else if (docType === 'releaseNote' && item.version) tag = `v${item.version}`
  return {
    key: item._id,
    tag,
    title: item.title,
    date: formatDate(item[dateField]) ?? undefined, // ledger date, e.g. "28 Apr 2026"
    href: getCanonicalPath({ docType, slug: item.slug }),
    leading: useStatus ? <span className={styles.statusDot} data-status={status} /> : null,
  }
}

// docType: the type of every row; leave it out when the list mixes types.
// dateField: which item field the date column shows (publishedAt by default; ST-275 archives
// pass the field that follows the sort). columnHeads: optional header row for the three columns.
/** @param {{ items?: any[], docType?: string, title?: string, count?: number, dateField?: string, columnHeads?: any }} props */
export default function ContentList({ items = [], docType, title, count, dateField = 'publishedAt', columnHeads }) {
  const rows = items.map((item) => toRow(item, docType, dateField))
  return <List variant="register" items={rows} title={title} count={count} columnHeads={columnHeads} />
}
