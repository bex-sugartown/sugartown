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

/** The label column: a project's ID (#67), or how many pieces are filed on anything else. */
function tagFor(docType, doc) {
  if (docType === 'project') return doc.projectId ?? undefined
  if (!(doc.count > 0)) return undefined
  return `${doc.count} ${doc.count === 1 ? 'item' : 'items'}`
}

/** One row per item: its label, its name, and the date of the newest piece filed on it. */
export function taxonomyRows(docType, docs) {
  return docs.map((doc) => ({
    key: doc._id,
    tag: tagFor(docType, doc),
    leading: leadingFor(docType, doc),
    title: doc.name,
    date: formatDate(doc.latest) ?? undefined,
    href: getCanonicalPath({ docType, slug: doc.slug }),
  }))
}

/** Column heads for the rows above. */
export function taxonomyColumns(docType) {
  return { tag: docType === 'project' ? 'Project' : 'Items', title: 'Title', date: 'Latest' }
}
