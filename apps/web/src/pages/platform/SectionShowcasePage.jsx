/**
 * SectionShowcasePage — /platform/design-system/sections (SUG-121)
 *
 * Fetches the Sanity `page` doc with slug `ds-section-showcase` and renders
 * it via PageSections. The slug is a fixed lookup key — not the URL.
 *
 * Pattern: same as GovernancePage / DesignSystemRegistryPage.
 */
import { useSanityDoc } from '../../lib/useSanityDoc'
import { pageBySlugQuery } from '../../lib/queries'
import { useSiteSettings } from '../../lib/SiteSettingsContext'
import { resolveSeo } from '../../lib/seo'
import SeoHead from '../../components/SeoHead'
import PageSections from '../../components/PageSections'
import usePlatformHero from '../../components/PlatformLayout/PlatformHero'
import PageCitations from '../../components/PageCitations'
import { isHeroSection } from '../../lib/heroUtils'
import NotFoundPage from '../NotFoundPage'
import pageStyles from '../pages.module.css'

const SHOWCASE_SLUG = 'ds-section-showcase'

export default function SectionShowcasePage() {
  const { data: doc, loading, notFound } = useSanityDoc(pageBySlugQuery, { slug: SHOWCASE_SLUG })
  const siteSettings = useSiteSettings()

  // Extract heroSection settings to drive the platform hero slot.
  // heroSection is filtered out of rendered content to avoid a duplicate header.
  const heroSection = doc?.sections?.find(isHeroSection)
  const contentSections = doc?.sections?.filter(s => !isHeroSection(s)) ?? []

  usePlatformHero({
    title: heroSection?.heading ?? doc?.title ?? 'Section Module Showcase',
    subtitle: heroSection?.subheading ?? null,
  })

  if (loading) return <div className={pageStyles.loadingPage}>Loading…</div>
  if (notFound || !doc) return <NotFoundPage />

  const seo = resolveSeo(doc, siteSettings)

  return (
    <>
      <SeoHead seo={seo} />
      {contentSections.length > 0 && (
        <PageSections sections={contentSections} context="detail" />
      )}
      <PageCitations citations={doc.citations} />
    </>
  )
}
