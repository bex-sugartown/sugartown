/**
 * ProjectDetailPage — renders a dedicated detail page for a Sanity `project` document.
 * Route: /projects/:slug
 *
 * Header tinted with the project colour, a Ledger (ID, status, taxonomy), then one
 * ContentList per content type.
 */
import { useParams } from 'react-router-dom'
import { Breadcrumb, PageHeader } from '../design-system'
import { projectDetailQuery } from '../lib/queries'
import { useSanityDoc } from '../lib/useSanityDoc'
import { usePreviewDoc } from '../lib/previewDoc'
import { useSiteSettings } from '../lib/SiteSettingsContext'
import { generateJsonLd } from '../lib/jsonLd'
import { LIBRARY_CRUMB } from '../lib/routes'
import SeoHead from '../components/SeoHead'
import ContentList from '../components/ContentList'
import Ledger from '../components/Ledger'
import NotFoundPage from './NotFoundPage'
import styles from './ProjectDetailPage.module.css'
import pageStyles from './pages.module.css'

// ─── SEO ─────────────────────────────────────────────────────────────────────

function buildProjectSeo(project, siteSettings) {
  if (!project) return null
  const siteSuffix  = siteSettings?.siteTitle ? ` — ${siteSettings.siteTitle}` : ''
  const title       = (project.seo?.metaTitle || project.name) + siteSuffix
  const description = project.seo?.metaDescription ?? project.description ?? null
  return {
    title,
    description,
    canonicalUrl: null,
    robots: { index: true, follow: true },
    openGraph: { title, description, type: 'website', image: null },
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const { data: project, loading, notFound } = useSanityDoc(projectDetailQuery, { slug })

  usePreviewDoc(project?._id, 'project')
  const siteSettings = useSiteSettings()

  const seo = buildProjectSeo(project ?? null, siteSettings)

  if (loading) return <div className={pageStyles.loadingPage}>Loading…</div>
  if (notFound || !project) return <NotFoundPage />

  return (
    <main className={pageStyles.entityDetailPage}>
      <SeoHead seo={seo} jsonLd={generateJsonLd(project, siteSettings)} />

      <PageHeader
        breadcrumb={<Breadcrumb items={[LIBRARY_CRUMB, { label: 'Projects', href: '/projects' }]} />}
        title={project.name}
        description={project.description ?? undefined}
        tint={project.colorHex ?? undefined}
      />

      {/* ── Ledger — structured metadata (status, ID, taxonomy) */}
      <Ledger
        projectId={project.projectId}
        status={project.status}
        categories={project.categories}
        tags={project.tags}
        tools={project.tools}
      />

      {/* ── Content sections by type ──────────────────────────────── */}
      {project.articles?.length > 0 && (
        <section className={styles.contentSection}>
          <ContentList title="Articles" items={project.articles} docType="article" />
        </section>
      )}

      {project.nodes?.length > 0 && (
        <section className={styles.contentSection}>
          <ContentList title="Knowledge Nodes" items={project.nodes} docType="node" />
        </section>
      )}

      {project.caseStudies?.length > 0 && (
        <section className={styles.contentSection}>
          <ContentList title="Case Studies" items={project.caseStudies} docType="caseStudy" />
        </section>
      )}

      {!project.articles?.length && !project.nodes?.length && !project.caseStudies?.length && (
        <p className={pageStyles.archiveEmpty}>No content linked to this project yet.</p>
      )}
    </main>
  )
}
