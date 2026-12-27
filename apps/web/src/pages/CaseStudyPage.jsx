/**
 * CaseStudyPage — renders a single Sanity `caseStudy` document.
 * Route: /case-studies/:slug
 */
import { useParams } from 'react-router-dom'
import { caseStudyBySlugQuery } from '../lib/queries'
import { useEffect } from 'react'
import { useSanityDoc, useDocHasDraft } from '../lib/useSanityDoc'
import { setPreviewDoc } from '../lib/previewDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { resolveSeo } from '../lib/seo'
import { getArchivePath } from '../lib/routes'
import { generateJsonLd } from '../lib/jsonLd'
import { seoShareImageUrl } from '../lib/shareImageUrl'
import { extractLeadHero } from '../lib/heroUtils'
import { getSidebarRowStart } from '../lib/getSidebarRowStart'
import { CitationNote, CitationZone } from '../design-system'
import SeoHead from '../components/SeoHead'
import Ledger from '../components/Ledger'
import ContentNav from '../components/ContentNav'
import PageSections from '../components/PageSections'
import DraftBadge from '../components/DraftBadge'
import PageSidebar, { hasSidebarContent } from '../components/PageSidebar'
import NotFoundPage from './NotFoundPage'
import styles from './pages.module.css'
import { withTldr } from '../lib/tldr'

export default function CaseStudyPage() {
  const { slug } = useParams()
  const { data: caseStudy, loading, notFound } = useSanityDoc(caseStudyBySlugQuery, { slug })

  // Register doc for the preview banner Studio deep-link (dev-only; no-op in prod).
  useEffect(() => {
    if (caseStudy?._id) setPreviewDoc({ id: caseStudy._id, type: 'caseStudy' })
    return () => setPreviewDoc(null)
  }, [caseStudy?._id])
  const siteSettings = useSiteSettings()
  const hasDraft = useDocHasDraft(caseStudy?._id)

  const seo = resolveSeo(caseStudy ?? null, siteSettings)

  if (loading) return <div className={styles.loadingPage}>Loading…</div>
  if (notFound || !caseStudy) return <NotFoundPage />

  // Extract leading hero — hero heading is the page title
  const { leadHero, restSections, heroImageUrl } = extractLeadHero(caseStudy.sections)
  const showMargin = hasSidebarContent({ ...caseStudy, sections: restSections })

  // Extract calloutSection (challenge block) — appended at end of sections[] via CMS
  const challengeSection = restSections.find(s => s._type === 'calloutSection') ?? null
  const nonCalloutSections = restSections.filter(s => s._type !== 'calloutSection')

  // Pull any cardSections that open the body (after hero) — render full-span above sidebar
  let leadStatCount = 0
  for (const s of nonCalloutSections) {
    if (s._type === 'cardSection') leadStatCount++
    else break
  }
  const leadStatCards = nonCalloutSections.slice(0, leadStatCount)
  const bodySections  = nonCalloutSections.slice(leadStatCount)

  // Full-span rows before the two-column split: Ledger (always) + optional
  // challenge block + each lead stat card. Sidebar starts one row past them.
  // ST-292: the TL;DR shares the challenge row (one full-span row, TL;DR above Challenge).
  const leadRows = withTldr(challengeSection ? [challengeSection] : [], caseStudy.tldr)
  const sidebarRow = getSidebarRowStart(1 + (leadRows.length > 0 ? 1 : 0) + leadStatCount)

  return (
    <main>
      <SeoHead seo={seo} heroImageUrl={heroImageUrl} jsonLd={generateJsonLd(caseStudy, siteSettings, { imageUrl: seoShareImageUrl(seo) })} />
      {leadHero && <PageSections sections={[leadHero]} docMeta={{ docType: 'caseStudy', series: caseStudy.series, partNumber: caseStudy.partNumber, date: caseStudy.publishedAt, status: caseStudy.status }} />}
      <div className={styles.detailPage} data-has-margin={showMargin || undefined} style={{ '--sidebar-row': sidebarRow }}>

        <Ledger
          authors={caseStudy.authors}
          contentType="Case Study"
          contentTypeHref={getArchivePath('caseStudy')}
          publishedAt={caseStudy.publishedAt}
          status={caseStudy.status}
          readingTime={caseStudy.readingTime}
          client={caseStudy.client}
          employer={caseStudy.employer}
          contractType={caseStudy.contractType}
          industry={caseStudy.industry}
          companySize={caseStudy.companySize}
          region={caseStudy.region}
          role={caseStudy.role}
          dateRange={caseStudy.dateRange}
          tools={caseStudy.tools}
          categories={caseStudy.categories}
          tags={caseStudy.tags}
          inlineTerms={caseStudy.inlineTerms}
          projects={caseStudy.projects}
          draftBadge={<DraftBadge docId={caseStudy._id} hasDraft={hasDraft} />}
        />

        {leadRows.length > 0 && (
          <div className={styles.challengeSummary}>
            <PageSections sections={leadRows} context="detail" />
          </div>
        )}

        {leadStatCards.length > 0 && (
          <div className={styles.outcomesFullSpan}>
            <PageSections sections={leadStatCards} context="detail" />
          </div>
        )}

        {bodySections.length > 0 && (
          <PageSections sections={bodySections} context="detail" />
        )}

        {caseStudy.citations?.length > 0 && (
          <div className={styles.detailPageFullSpan}>
            <CitationZone>
              {caseStudy.citations.map((cite, i) => (
                <CitationNote key={cite._key ?? i} index={i + 1}>
                  {cite.text}
                  {cite.url && (
                    <>
                      {' '}
                      <a href={cite.url} target="_blank" rel="noopener noreferrer">
                        {cite.label || cite.url}
                      </a>
                    </>
                  )}
                </CitationNote>
              ))}
            </CitationZone>
          </div>
        )}

        <PageSidebar
          sections={restSections}
          content={caseStudy.content}
          related={caseStudy.related}
          series={caseStudy.series}
          partNumber={caseStudy.partNumber}
          tools={caseStudy.tools}
          authors={caseStudy.authors}
          aiDisclosure={caseStudy.aiDisclosure}
        />

        <div className={styles.detailPageFullSpan}>
          <ContentNav prev={caseStudy.prev} next={caseStudy.next} docType="caseStudy" />
        </div>
      </div>
    </main>
  )
}
