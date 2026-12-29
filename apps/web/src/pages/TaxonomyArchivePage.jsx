/**
 * TaxonomyArchivePage — listing page for all items of a taxonomy type.
 *
 * Routes:
 *   /people      → list all person docs
 *   /categories  → list all category docs
 *   /tags        → list all tag docs
 *   /projects    → list all project docs
 *   /tools       → list all tool docs
 *
 * Tags is an A to Z grid. The other four are rows in the DS List: item count (#397), or the project
 * ID on /projects (#67), then name and date of the newest piece. While exactly one person is published, /people goes to that profile.
 */
import { useMemo, useState } from 'react'
import { useLocation, Link, Navigate } from 'react-router-dom'
import { useSanityList } from '../lib/useSanityDoc'
import { getCanonicalPath, LIBRARY_CRUMB } from '../lib/routes'
import { taxonomyRows, taxonomyColumns } from '../lib/taxonomyRows'
import {
  allPersonsQuery,
  allCategoriesQuery,
  allTagsQuery,
  allProjectsQuery,
  allToolsQuery,
} from '../lib/queries'
import AlphaFilter from '../components/AlphaFilter'
import NotFoundPage from './NotFoundPage'
import styles from './TaxonomyArchivePage.module.css'
import { Breadcrumb, List, PageHeader } from '../design-system'
import pageStyles from './pages.module.css'

// ─── Archive config keyed by URL path segment ─────────────────────────────────

const ARCHIVE_CONFIG = {
  people: {
    title: 'People',
    docType: 'person',
    query: allPersonsQuery,
  },
  categories: {
    title: 'Categories',
    docType: 'category',
    lede: 'The top-level taxonomy. Each category gathers articles and knowledge nodes that share a working domain.',
    query: allCategoriesQuery,
  },
  tags: {
    title: 'Tags',
    docType: 'tag',
    lede: 'Free-form descriptors. Tags cross-cut categories — a piece can belong to one category and many tags.',
    query: allTagsQuery,
    layout: 'flat-grid',
  },
  projects: {
    title: 'Projects',
    docType: 'project',
    query: allProjectsQuery,
  },
  tools: {
    title: 'Tools & Platforms',
    docType: 'tool',
    query: allToolsQuery,
  },
}

// ─── Flat 3-col grid (Tags) ───────────────────────────────────────────────────

/** The letter a name files under; anything that is not A to Z files under "#". */
function letterOf(name) {
  const first = name.charAt(0)
  return /[A-Za-z]/.test(first) ? first.toUpperCase() : '#'
}

function FlatGrid({ list }) {
  const [filterLetter, setFilterLetter] = useState(null)

  const sorted = useMemo(
    () => [...list].sort((a, b) => a.name.localeCompare(b.name)),
    [list]
  )

  const activeLetters = useMemo(() => {
    const s = new Set()
    sorted.forEach((doc) => {
      s.add(letterOf(doc.name))
    })
    return s
  }, [sorted])

  const filtered = useMemo(() => {
    if (!filterLetter) return sorted
    return sorted.filter((doc) => letterOf(doc.name) === filterLetter)
  }, [sorted, filterLetter])

  // Split alphabetical list into 3 balanced columns
  const columns = useMemo(() => {
    if (filterLetter) return [filtered]
    const third = Math.ceil(filtered.length / 3)
    return [
      filtered.slice(0, third),
      filtered.slice(third, third * 2),
      filtered.slice(third * 2),
    ].filter((col) => col.length > 0)
  }, [filtered, filterLetter])

  return (
    <>
      <div className={styles.indexGroup}>
        <AlphaFilter
          activeLetters={activeLetters}
          filterLetter={filterLetter}
          onSelect={(l) => setFilterLetter(l === filterLetter ? null : l)}
        />
      </div>
      <div className={filterLetter ? styles.indexGridSingle : styles.indexGrid}>
        {columns.map((col, i) => (
          <ul key={i} className={styles.indexList}>
            {col.map((doc) => (
              <li key={doc._id}>
                <Link to={getCanonicalPath({ docType: 'tag', slug: doc.slug })} className={styles.listItem}>
                  <span className={styles.listItemInner}>
                    <span className={styles.listItemLabel}>{doc.name}</span>
                    {doc.description && (
                      <span className={styles.listItemSub}>{doc.description}</span>
                    )}
                  </span>
                  {doc.count > 0 && (
                    <span className={styles.listItemCount}>{doc.count}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </>
  )
}

// ─── Page component ───────────────────────────────────────────────────────────

export default function TaxonomyArchivePage() {
  const location = useLocation()
  const pathSegment = location.pathname.split('/')[1] ?? ''
  const config = ARCHIVE_CONFIG[pathSegment]

  const { data: items, loading } = useSanityList(config?.query ?? null, {})

  if (!config) return <NotFoundPage />

  if (loading) {
    return <div className={pageStyles.loadingPage}>Loading…</div>
  }

  const list = items ?? []

  // `replace` keeps /people out of the history, so Back returns to the page before it.
  if (config.docType === 'person' && list.length === 1) {
    return <Navigate to={getCanonicalPath({ docType: 'person', slug: list[0].slug })} replace />
  }

  return (
    <main className={pageStyles.archivePage}>
      <PageHeader
        breadcrumb={<Breadcrumb items={[LIBRARY_CRUMB]} />}
        title={config.title}
        count={list.length > 0 ? list.length : undefined}
        description={config.lede ?? undefined}
        italic
      />

      {list.length === 0 ? (
        <p className={pageStyles.archiveEmpty}>
          No {config.title.toLowerCase()} found.
        </p>
      ) : config.layout === 'flat-grid' ? (
        <FlatGrid list={list} />
      ) : (
        <List items={taxonomyRows(config.docType, list)} columnHeads={taxonomyColumns(config.docType)} />
      )}
    </main>
  )
}
