/**
 * SeriesPage — landing page for a Sanity `series` document.
 * Route: /series/:slug
 *
 * Lists the parts of the series in part order. A series with no parts is noindex.
 */
import { useParams } from 'react-router-dom'
import { seriesBySlugQuery } from '../lib/queries'
import { useEffect } from 'react'
import { useSanityDoc } from '../lib/useSanityDoc'
import { setPreviewDoc } from '../lib/previewDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { SERIES_ROUTES } from '../lib/routes'
import { partRows, PART_COLUMNS } from '../lib/seriesRows'
import SeoHead from '../components/SeoHead'
import NotFoundPage from './NotFoundPage'
import { Breadcrumb, List, PageHeader } from '../design-system'
import pageStyles from './pages.module.css'

function buildSeriesSeo(series, siteSettings) {
  if (!series) return null
  const siteSuffix = siteSettings?.siteTitle ? ` — ${siteSettings.siteTitle}` : ''
  const title = `${series.title}${siteSuffix}`
  const description = series.description ?? null
  return {
    title,
    description,
    canonicalUrl: null,
    robots: { index: series.parts?.length > 0, follow: true },
    openGraph: { title, description, type: 'website', image: null },
  }
}

export default function SeriesPage() {
  const { slug } = useParams()
  const { data: series, loading, notFound } = useSanityDoc(seriesBySlugQuery, { slug })

  // Register doc for the preview banner Studio deep-link (dev-only; no-op in prod).
  useEffect(() => {
    if (series?._id) setPreviewDoc({ id: series._id, type: 'series' })
    return () => setPreviewDoc(null)
  }, [series?._id])
  const siteSettings = useSiteSettings()

  const seo = buildSeriesSeo(series ?? null, siteSettings)

  if (loading) return <div className={pageStyles.loadingPage}>Loading…</div>
  if (notFound || !series) return <NotFoundPage />

  const parts = series.parts ?? []

  return (
    <main className={pageStyles.entityDetailPage}>
      <SeoHead seo={seo} />

      <PageHeader
        breadcrumb={<Breadcrumb items={[{ label: 'Library', href: '/library' }, { label: 'Series', href: SERIES_ROUTES.root }]} />}
        title={series.title}
        description={series.description ?? undefined}
      />

      {parts.length > 0 ? (
        <List items={partRows(parts)} columnHeads={PART_COLUMNS} />
      ) : (
        <p className={pageStyles.archiveEmpty}>No parts in this series yet.</p>
      )}
    </main>
  )
}
