/**
 * NodePage — renders a single Sanity `node` document (knowledge graph).
 * Route: /nodes/:slug
 */
import { useParams } from 'react-router-dom'
import { nodeBySlugQuery } from '../lib/queries'
import { useEffect } from 'react'
import { useSanityDoc, useDocHasDraft } from '../lib/useSanityDoc'
import { setPreviewDoc } from '../lib/previewDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { resolveSeo } from '../lib/seo'
import { getArchivePath } from '../lib/routes'
import { generateJsonLd } from '../lib/jsonLd'
import { seoShareImageUrl } from '../lib/shareImageUrl'
import { extractLeadHero } from '../lib/heroUtils'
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

export default function NodePage() {
  const { slug } = useParams()
  const { data: node, loading, notFound } = useSanityDoc(nodeBySlugQuery, { slug })

  // Register doc for the preview banner Studio deep-link (dev-only; no-op in prod).
  useEffect(() => {
    if (node?._id) setPreviewDoc({ id: node._id, type: 'node' })
    return () => setPreviewDoc(null)
  }, [node?._id])
  const siteSettings = useSiteSettings()
  const hasDraft = useDocHasDraft(node?._id)

  const seo = resolveSeo(node ?? null, siteSettings)

  if (loading) return <div className={styles.loadingPage}>Loading…</div>
  if (notFound || !node) return <NotFoundPage />

  // Extract leading hero — hero heading is the page title
  const { leadHero, restSections: bodySections, heroImageUrl } = extractLeadHero(node.sections)
  const restSections = withTldr(bodySections, node.tldr)
  const showMargin = hasSidebarContent({ ...node, sections: restSections })

  return (
    <main>
      <SeoHead seo={seo} heroImageUrl={heroImageUrl} jsonLd={generateJsonLd(node, siteSettings, { imageUrl: seoShareImageUrl(seo) })} />
      {leadHero && <PageSections sections={[leadHero]} docMeta={{ docType: 'node', series: node.series, partNumber: node.partNumber, date: node.publishedAt, updatedAt: node.updatedAt, status: node.status, readingTime: node.readingTime }} />}
      <div className={styles.detailPage} data-has-margin={showMargin || undefined}>

        <Ledger
          authors={node.authors}
          contentType="Node"
          contentTypeHref={getArchivePath('node')}
          publishedAt={node.publishedAt}
          status={node.status}
          readingTime={node.readingTime}
          tools={node.tools}
          categories={node.categories}
          tags={node.tags}
          inlineTerms={node.inlineTerms}
          projects={node.projects}
          draftBadge={<DraftBadge docId={node._id} hasDraft={hasDraft} />}
        />

        {restSections.length > 0 && (
          <PageSections sections={restSections} context="detail" />
        )}

        {node.citations?.length > 0 && (
          <div className={styles.detailPageFullSpan}>
            <CitationZone>
              {node.citations.map((cite, i) => (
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
          content={node.content}
          related={node.related}
          series={node.series}
          partNumber={node.partNumber}
          tools={node.tools}
          authors={node.authors}
          aiDisclosure={node.aiDisclosure}
        />

        {node.conversationLink && (
          <p className={styles.detailPageFullSpan} style={{ marginTop: '2rem' }}>
            <a
              href={node.conversationLink}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.placeholderLink}
            >
              View original conversation →
            </a>
          </p>
        )}

        <div className={styles.detailPageFullSpan}>
          <ContentNav prev={node.prev} next={node.next} docType="node" />
        </div>
      </div>
    </main>
  )
}
