/**
 * SeriesArchivePage: /series, every series that has a published part (#396).
 */
import { allSeriesQuery } from '../lib/queries'
import { useSanityList } from '../lib/useSanityDoc'
import { seriesRows, SERIES_COLUMNS, SERIES_LEDE } from '../lib/seriesRows'
import { LIBRARY_CRUMB } from '../lib/routes'
import SeoHead from '../components/SeoHead'
import { Breadcrumb, List, PageHeader } from '../design-system'
import pageStyles from './pages.module.css'

export default function SeriesArchivePage() {
  const { data, loading } = useSanityList(allSeriesQuery)

  if (loading) return <div className={pageStyles.loadingPage}>Loading…</div>

  const rows = seriesRows(data ?? [])

  return (
    <main className={pageStyles.archivePage}>
      <SeoHead title="Series — Sugartown Digital" description={SERIES_LEDE} />

      <PageHeader
        breadcrumb={<Breadcrumb items={[LIBRARY_CRUMB]} />}
        title="Series"
        count={rows.length || undefined}
        description={SERIES_LEDE}
        italic
      />

      {rows.length > 0
        ? <List items={rows} columnHeads={SERIES_COLUMNS} />
        : <p className={pageStyles.archiveEmpty}>No series found.</p>}
    </main>
  )
}
