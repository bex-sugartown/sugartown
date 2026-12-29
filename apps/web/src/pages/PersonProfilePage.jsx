/**
 * PersonProfilePage — renders a dedicated profile page for a Sanity `person` document.
 * Route: /people/:slug
 *
 * Linear stack: folio head (avatar + identity), bio, Ledger (titles and skills), then content
 * lists with case studies first (#397).
 */
import { useParams } from 'react-router-dom'
import { PortableText } from '@portabletext/react'
import { ExternalLink } from 'lucide-react'
import { Breadcrumb, Avatar, Chip, PageHeader } from '../design-system'
import { detailPTComponents as sharedPTComponents } from '../lib/portableTextComponents'
import { personProfileQuery } from '../lib/queries'
import { useSanityDoc } from '../lib/useSanityDoc'
import { usePreviewDoc } from '../lib/previewDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { urlFor } from '../lib/sanity'
import { generateJsonLd } from '../lib/jsonLd'
import { LIBRARY_CRUMB } from '../lib/routes'
import { SOCIAL_ICONS } from '../lib/socialIcons'
import SeoHead from '../components/SeoHead'
import ContentList from '../components/ContentList'
import Ledger from '../components/Ledger'
import DraftBadge from '../components/DraftBadge'
import NotFoundPage from './NotFoundPage'
import styles from './PersonProfilePage.module.css'
import pageStyles from './pages.module.css'

// Reader-facing name per platform; the icons are shared with SocialLink.
const PLATFORM_LABELS = {
  linkedin:  'LinkedIn',
  github:    'GitHub',
  x:         'X',
  twitter:   'Twitter/X',
  instagram: 'Instagram',
  youtube:   'YouTube',
  facebook:  'Facebook',
  dribbble:  'Dribbble',
  behance:   'Behance',
  bluesky:   'Bluesky',
  mastodon:  'Mastodon',
  website:   'Website',
  email:     'Email',
  rss:       'RSS',
}

function buildPersonSeo(person, siteSettings) {
  if (!person) return null
  const title = `${person.shortName || person.name}${siteSettings?.siteTitle ? ` — ${siteSettings.siteTitle}` : ''}`
  const description = person.headline ?? null
  return {
    title,
    description,
    canonicalUrl: null,
    robots: { index: true, follow: true },
    openGraph: { title, description, type: 'profile', image: null },
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PersonProfilePage() {
  const { slug } = useParams()
  const { data: person, loading, notFound } = useSanityDoc(personProfileQuery, { slug })

  usePreviewDoc(person?._id, 'person')
  const siteSettings = useSiteSettings()

  const seo = buildPersonSeo(person ?? null, siteSettings)

  if (loading) return <div className={pageStyles.loadingPage}>Loading…</div>
  if (notFound || !person) return <NotFoundPage />

  // While there is one person, /people redirects here, so a People crumb would link to this page.
  const trail = [LIBRARY_CRUMB]
  if (person.personCount > 1) trail.push({ label: 'People', href: '/people' })

  const displayName = person.shortName || person.name
  const hasArticles    = person.articles?.length > 0
  const hasNodes       = person.nodes?.length > 0
  const hasCaseStudies = person.caseStudies?.length > 0
  const hasBio         = person.bio?.length > 0

  let avatarUrl = null
  if (person.image?.asset) {
    try {
      avatarUrl = urlFor(person.image).width(176).height(176).fit('crop').url()
    } catch { /* malformed asset ref */ }
  }

  return (
    <main className={styles.profilePage}>
      <SeoHead seo={seo} jsonLd={generateJsonLd(person, siteSettings)} />

      {/* ── Folio ─────────────────────────────────────────────────── */}
      <section className={styles.profileFolio}>
        <PageHeader
          breadcrumb={<Breadcrumb items={trail} />}
          media={<Avatar src={avatarUrl ?? undefined} name={displayName} size="xl" />}
          italic
          eyebrow={person.headline || undefined}
          title={
            <>
              {person.name}
              {person.shortName && (
                <span className={styles.profileShortName}> ({person.shortName})</span>
              )}
              <DraftBadge docId={person._id} />
            </>
          }
        >
          {(person.location || person.pronouns) && (
            <p className={styles.profileMeta}>
              {[person.location, person.pronouns].filter(Boolean).join(' · ')}
            </p>
          )}

          {person.socialLinks?.length > 0 && (
            <ul className={styles.socialLinks} aria-label="Social profiles">
              {person.socialLinks.map((link, i) => {
                const label = link.label || PLATFORM_LABELS[link.platform] || 'Link'
                const IconComponent = SOCIAL_ICONS[link.platform] || ExternalLink
                return (
                  <li key={i}>
                    <Chip variant="tag" size="sm" label={label} icon={<IconComponent color="currentColor" />} href={link.url} />
                  </li>
                )
              })}
            </ul>
          )}
        </PageHeader>

        {hasBio && (
          <div className={styles.profileBio}>
            <div className={pageStyles.detailContent}>
              <PortableText value={person.bio} components={sharedPTComponents} />
            </div>
          </div>
        )}
      </section>

      {(person.titles?.length > 0 || person.expertise?.length > 0) && (
        <section className={styles.contentSection}>
          <Ledger titles={person.titles} expertise={person.expertise} />
        </section>
      )}

      {/* ── Content sections ─────────────────────────────────────── */}
      {hasCaseStudies && (
        <section className={styles.contentSection}>
          <ContentList title="Case Studies" items={person.caseStudies} docType="caseStudy" />
        </section>
      )}

      {hasArticles && (
        <section className={styles.contentSection}>
          <ContentList title="Articles" items={person.articles} docType="article" />
        </section>
      )}

      {hasNodes && (
        <section className={styles.contentSection}>
          <ContentList title="Knowledge Nodes" items={person.nodes} docType="node" />
        </section>
      )}

      {!hasArticles && !hasNodes && !hasCaseStudies && (
        <p className={pageStyles.archiveEmpty}>No content attributed yet.</p>
      )}
    </main>
  )
}
