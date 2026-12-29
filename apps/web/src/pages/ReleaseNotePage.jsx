/**
 * ReleaseNotePage — renders a single Sanity `releaseNote` document.
 * Route: /releases/:slug
 *
 * Same shell as ArticlePage (vspec ST-147): hero heading is the page title,
 * Ledger carries Version and Released, sections render through PageSections.
 */
import { useParams } from 'react-router-dom'
import { releaseNoteBySlugQuery } from '../lib/queries'
import { useSanityDoc, useDocHasDraft } from '../lib/useSanityDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { resolveSeo } from '../lib/seo'
import { getArchivePath, TYPE_LABELS } from '../lib/routes'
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
  const siteSettings = useSiteSettings()
  const hasDraft = useDocHasDraft(note?._id)

  const seo = resolveSeo(note ?? null, siteSettings)

  if (loading) return <div className={styles.loadingPage}>Loading…</div>
  if (notFound || !note) return <NotFoundPage />

  const { leadHero, restSections, heroImageUrl } = extractLeadHero(note.sections)
  const showMargin = hasSidebarContent({ ...note, sections: restSections })

  return (
    <main>
      <SeoHead seo={seo} heroImageUrl={heroImageUrl} jsonLd={generateJsonLd(note, siteSettings, { imageUrl: seoShareImageUrl(seo) })} />
      {leadHero && <PageSections sections={[leadHero]} docMeta={{ docType: 'releaseNote', date: note.publishedAt }} />}
      <div className={styles.detailPage} data-has-margin={showMargin || undefined}>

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
    </main>
  )
}
