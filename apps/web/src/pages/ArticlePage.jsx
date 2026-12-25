/**
 * ArticlePage — renders a single Sanity `article` document.
 * Route: /articles/:slug
 */
import { Maximize2 } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { PortableText } from '@portabletext/react'
import { detailPTComponents as sharedPTComponents } from '../lib/portableTextComponents'
import { preprocessPortableText, hasStatsTokens } from '../lib/portableTextStatsVars'
import { useStats } from '../lib/stats'
import { decodePortableText } from '../lib/htmlUtils'
import { markGlossaryFirstOccurrences } from '../lib/glossaryFirstOccurrence'
import { articleBySlugQuery } from '../lib/queries'
import { useSanityDoc, useDocHasDraft } from '../lib/useSanityDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { resolveSeo } from '../lib/seo'
import { urlFor } from '../lib/sanity'
import { getArchivePath } from '../lib/routes'
import { generateJsonLd } from '../lib/jsonLd'
import { seoShareImageUrl } from '../lib/shareImageUrl'
import { extractLeadHero } from '../lib/heroUtils'
import { useState, useEffect, useMemo } from 'react'
import { setPreviewDoc } from '../lib/previewDoc'
import { CitationNote, CitationZone, Media } from '../design-system'
import { aiMediaProps } from '../lib/provenance'
import ImageLightbox from '../components/ImageLightbox'
import SeoHead from '../components/SeoHead'
import Ledger from '../components/Ledger'
import ContentNav from '../components/ContentNav'
import PageSections from '../components/PageSections'
import DraftBadge from '../components/DraftBadge'
import PageSidebar, { hasSidebarContent } from '../components/PageSidebar'
import NotFoundPage from './NotFoundPage'
import styles from './pages.module.css'
import sectionStyles from '../components/PageSections.module.css'
import { withTldr } from '../lib/tldr'

function ArticleInlineImage({ value }) {
  const [lightboxOpen, setLightboxOpen] = useState(false)

  if (!value?.asset) return null
  const imgSrc = urlFor(value.asset).width(900).auto('format').url()

  return (
    <>
      <figure
        className={`${styles.inlineImage} ${styles.inlineImageClickable}`}
        onClick={() => setLightboxOpen(true)}
      >
        <Media
          src={imgSrc}
          alt={value.alt ?? ''}
          overlay={value.overlay}
          {...aiMediaProps(value)}
          className={styles.inlineImageImg}
        />
        <button
          type="button"
          className={sectionStyles.imageExpand}
          aria-label="Expand image"
          onClick={(e) => { e.stopPropagation(); setLightboxOpen(true) }}
        ><Maximize2 size={20} aria-hidden="true" /></button>
        {value.caption && (
          <figcaption className={styles.inlineImageCaption}>{value.caption}</figcaption>
        )}
      </figure>
      {lightboxOpen && (
        <ImageLightbox
          images={[value]}
          initialIndex={0}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  )
}

/** @satisfies {Partial<import('@portabletext/react').PortableTextReactComponents>} */
const portableTextComponents = {
  ...sharedPTComponents,
  types: {
    ...sharedPTComponents.types,
    richImage: ({ value }) => <ArticleInlineImage value={value} />,
  },
}

export default function ArticlePage() {
  const { slug } = useParams()
  const { data: post, loading, notFound } = useSanityDoc(articleBySlugQuery, { slug })

  // Register doc for the preview banner Studio deep-link (dev-only; no-op in prod).
  useEffect(() => {
    if (post?._id) setPreviewDoc({ id: post._id, type: 'article' })
    return () => setPreviewDoc(null)
  }, [post?._id])
  const siteSettings = useSiteSettings()
  const hasDraft = useDocHasDraft(post?._id)
  // Decode first: the token check must see the text PortableText will render (#317).
  const rawContent = post?.content
  const content = useMemo(() => (rawContent ? decodePortableText(rawContent) : null), [rawContent])
  const stats = useStats(hasStatsTokens(content))

  const seo = resolveSeo(post ?? null, siteSettings)

  if (loading) return <div className={styles.loadingPage}>Loading…</div>
  if (notFound || !post) return <NotFoundPage />

  // Extract leading hero — hero heading is the page title
  const { leadHero, restSections: bodySections, heroImageUrl } = extractLeadHero(post.sections)
  const restSections = withTldr(bodySections, post.tldr)
  const showMargin = hasSidebarContent({ ...post, sections: restSections })

  return (
    <main>
      <SeoHead seo={seo} heroImageUrl={heroImageUrl} jsonLd={generateJsonLd(post, siteSettings, { imageUrl: seoShareImageUrl(seo) })} />
      {leadHero && <PageSections sections={[leadHero]} docMeta={{ docType: 'article', date: post.publishedAt, updatedAt: post.updatedAt, status: post.status, readingTime: post.readingTime }} />}
      <div className={styles.detailPage} data-has-margin={showMargin || undefined}>

        <Ledger
          authors={post.authors}
          contentType="Article"
          contentTypeHref={getArchivePath('article')}
          publishedAt={post.publishedAt}
          status={post.status}
          readingTime={post.readingTime}
          tools={post.tools}
          categories={post.categories}
          tags={post.tags}
          inlineTerms={post.inlineTerms}
          projects={post.projects}
          draftBadge={<DraftBadge docId={post._id} hasDraft={hasDraft} />}
        />

        {restSections.length > 0 && (
          <PageSections sections={restSections} context="detail" />
        )}

        {post.content && (
          <div className={styles.detailContent}>
            <PortableText value={markGlossaryFirstOccurrences(preprocessPortableText(content, stats))} components={portableTextComponents} />
          </div>
        )}

        {post.citations?.length > 0 && (
          <div className={styles.detailPageFullSpan}>
            <CitationZone>
              {post.citations.map((cite, i) => (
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
          content={post.content}
          related={post.related}
          series={post.series}
          partNumber={post.partNumber}
          tools={post.tools}
          authors={post.authors}
          aiDisclosure={post.aiDisclosure}
        />

        <div className={styles.detailPageFullSpan}>
          <ContentNav prev={post.prev} next={post.next} docType="article" />
        </div>
      </div>
    </main>
  )
}
