/**
 * ReleaseNotePage — renders a single Sanity `releaseNote` document.
 * Route: /platform/releases/:slug (inside PlatformLayout, #613)
 *
 * The note's hero heading and subheading fill the Platform band (vspec ST-613);
 * Ledger carries Version and Released, sections render through PageSections.
 */
import { useParams } from 'react-router-dom'
import { releaseNoteBySlugQuery } from '../lib/queries'
import { useSanityDoc, useDocHasDraft } from '../lib/useSanityDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { resolveSeo } from '../lib/seo'
import { getArchivePath, PLATFORM_CRUMB, TYPE_LABELS } from '../lib/routes'
import usePlatformHero from '../components/PlatformLayout/PlatformHero'
import { Breadcrumb } from '../design-system'
import { generateJsonLd } from '../lib/jsonLd'
import { seoShareImageUrl } from '../lib/shareImageUrl'
import { extractLeadHero } from '../lib/heroUtils'
import { usePreviewDoc } from '../lib/previewDoc'
import PageCitations from '../components/PageCitations'
import SeoHead from '../components/SeoHead'
import Ledger from '../components/Ledger'
import ContentNav from '../components/ContentNav'
import PageSections from '../components/PageSections'
import DraftBadge from '../components/DraftBadge'
import PageSidebar, { hasSidebarContent } from '../components/PageSidebar'
import NotFoundPage from './NotFoundPage'
import styles from './pages.module.css'

export default function ReleaseNotePage() {
  const { slug } = useParams()
  const { data: note, loading, notFound } = useSanityDoc(releaseNoteBySlugQuery, { slug })

  usePreviewDoc(note?._id, 'releaseNote')

  // Set while loading too, so the band does not arrive late and push the page down (#613)
  const { leadHero } = extractLeadHero(note?.sections)
  usePlatformHero({
    title: leadHero?.heading || note?.version || 'Release notes',
    subtitle: typeof leadHero?.subheading === 'string' ? leadHero.subheading : undefined,
  })

  if (loading) return <div className={styles.loadingPage}>Loading…</div>
  if (notFound || !note) return <NotFoundPage />

  return <ReleaseNote note={note} />
}

function ReleaseNote({ note }) {
  const siteSettings = useSiteSettings()
  const hasDraft = useDocHasDraft(note?._id)

  const seo = resolveSeo(note ?? null, siteSettings)

  const { restSections } = extractLeadHero(note.sections)
  const showMargin = hasSidebarContent({ ...note, sections: restSections })

  return (
    <div>
      <SeoHead seo={seo} jsonLd={generateJsonLd(note, siteSettings, { imageUrl: seoShareImageUrl(seo) })} />
      <div style={{ marginBottom: 'var(--st-space-4)' }}>
        <Breadcrumb items={[PLATFORM_CRUMB, { label: 'Release notes', href: getArchivePath('releaseNote') }]} />
      </div>
      <div className={styles.detailPage} data-has-margin={showMargin || undefined} data-nested>

        <Ledger
          authors={note.authors}
          contentType={TYPE_LABELS.releaseNote}
          contentTypeHref={getArchivePath('releaseNote')}
          version={note.version}
          publishedAt={note.publishedAt}
          draftBadge={<DraftBadge docId={note._id} hasDraft={hasDraft} />}
        />

        {restSections.length > 0 && (
          <PageSections sections={restSections} context="detail" />
        )}

        <PageCitations citations={note.citations} className={styles.detailPageFullSpan} />

        <PageSidebar
          sections={restSections}
          authors={note.authors}
          aiDisclosure={note.aiDisclosure}
        />

        <div className={styles.detailPageFullSpan}>
          <ContentNav prev={note.prev} next={note.next} docType="releaseNote" />
        </div>
      </div>
    </div>
  )
}
