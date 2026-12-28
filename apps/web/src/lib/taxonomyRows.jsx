/**
 * taxonomyRows.jsx: categories, projects, tools and people as rows for the DS List (#397).
 * Shared by TaxonomyArchivePage and its stories.
 */
import { Avatar } from '../design-system'
import { getCanonicalPath } from './routes'
import { formatDate } from './formatDate'
import { urlFor } from './sanity'
import styles from '../pages/TaxonomyArchivePage.module.css'

function personAvatar(doc) {
  let src
  if (doc.image?.asset) {
    try { src = urlFor(doc.image).width(80).height(80).fit('crop').url() } catch { /* initials fallback */ }
  }
  return <Avatar src={src} name={doc.name ?? '?'} size="lg" />
}

/** The mark before the label: a person's photo, or the colour dot of a category or project. */
function leadingFor(docType, doc) {
  if (docType === 'person') return personAvatar(doc)
  if (!doc.colorHex) return undefined
  return <span className={styles.itemColorDot} style={{ backgroundColor: doc.colorHex }} aria-hidden="true" />
}

/** One row per item: how many pieces are filed on it, its name, and the date of the newest piece. */
export function taxonomyRows(docType, docs) {
  return docs.map((doc) => ({
    key: doc._id,
    tag: doc.count > 0 ? `${doc.count} ${doc.count === 1 ? 'item' : 'items'}` : undefined,
    leading: leadingFor(docType, doc),
    title: doc.name,
    date: formatDate(doc.latest) ?? undefined,
    href: getCanonicalPath({ docType, slug: doc.slug }),
  }))
}

export const TAXONOMY_COLUMNS = { tag: 'Items', title: 'Title', date: 'Latest' }
