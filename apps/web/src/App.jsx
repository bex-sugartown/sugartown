import { lazy, Suspense, useEffect, useState } from 'react'
import { Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom'
import { client, urlFor } from './lib/sanity'
import { siteSettingsQuery } from './lib/queries'
import { SiteSettingsContext } from './lib/SiteSettingsContext'
import { isPreviewMode } from './lib/contentState'
import { readBuildSnapshot, SNAPSHOT_ELEMENT_IDS } from './lib/buildSnapshot'
import Header from './components/Header'
import Footer from './components/Footer'
import ConsentBanner from './components/ConsentBanner'
import PreviewBanner from './components/PreviewBanner'
import RouteErrorBoundary from './components/RouteErrorBoundary'

// Pages — the homepage stays in the entry bundle; every other route loads its own
// chunk on first visit, so the homepage does not download their code (#213).
import HomePage from './pages/HomePage'
const RootPage = lazy(() => import('./pages/RootPage'))
const ArchivePage = lazy(() => import('./pages/ArchivePage'))
const ArticlePage = lazy(() => import('./pages/ArticlePage'))
const ReleaseNotePage = lazy(() => import('./pages/ReleaseNotePage'))
const SeriesArchivePage = lazy(() => import('./pages/SeriesArchivePage'))
const SeriesPage = lazy(() => import('./pages/SeriesPage'))
const CaseStudyPage = lazy(() => import('./pages/CaseStudyPage'))
const NodePage = lazy(() => import('./pages/NodePage'))
const TaxonomyDetailPage = lazy(() => import('./pages/TaxonomyDetailPage'))
const ToolDetailPage = lazy(() => import('./pages/ToolDetailPage'))
const TaxonomyArchivePage = lazy(() => import('./pages/TaxonomyArchivePage'))
const PersonProfilePage = lazy(() => import('./pages/PersonProfilePage'))
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'))
const SiteGraphPage = lazy(() => import('./pages/SiteGraphPage'))
const PlatformLayout = lazy(() => import('./components/PlatformLayout/PlatformLayout'))
const GovernancePage = lazy(() => import('./pages/platform/GovernancePage'))
const MonorepoPage = lazy(() => import('./pages/platform/MonorepoPage'))
const CmsPage = lazy(() => import('./pages/platform/CmsPage'))
const DesignSystemPage = lazy(() => import('./pages/platform/DesignSystemPage'))

const DesignSystemRegistryPage = lazy(() => import('./pages/platform/DesignSystemRegistryPage'))
const ContentModelsPage = lazy(() => import('./pages/platform/ContentModelsPage'))
const SectionShowcasePage = lazy(() => import('./pages/platform/SectionShowcasePage'))
const SitemapPage = lazy(() => import('./pages/SitemapPage'))
const SearchPage = lazy(() => import('./pages/SearchPage'))
const TablesDevPage = lazy(() => import('./pages/dev/TablesDevPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const GlossaryArchivePage = lazy(() => import('./pages/GlossaryArchivePage'))
const GlossaryTermPage = lazy(() => import('./pages/GlossaryTermPage'))

import './App.css'
import pageStyles from './pages/pages.module.css'

// Scroll to top on route change — BrowserRouter preserves scroll position by default,
// which causes prev/next navigation (e.g. case study footer links) to land mid-page.
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

// Redirect /knowledge-graph/:slug → /nodes/:slug (SUG-81 Phase 1 URL migration).
function KnowledgeGraphSlugRedirect() {
  const { slug } = useParams()
  return <Navigate to={`/nodes/${slug}`} replace />
}

function ReleasesRedirect() {
  const { pathname, search, hash } = useLocation()
  return <Navigate to={`/platform${pathname}${search}${hash}`} replace />
}

function App() {
  const { pathname } = useLocation()
  // #236: start from the build-time snapshot so the header paints with the page instead of
  // pushing it down when the query returns; the fetch below still replaces it with live data.
  const [settingsSnapshot] = useState(() => readBuildSnapshot(SNAPSHOT_ELEMENT_IDS.siteSettings))
  const [siteSettings, setSiteSettings] = useState(settingsSnapshot ?? null)

  useEffect(() => {
    client
      .fetch(siteSettingsQuery)
      .then((data) => {
        setSiteSettings(data)
      })
      .catch((err) => {
        console.error('[App] Error fetching site settings:', err)
      })
  }, [])

  // ── Favicon: replace Vite default with Sanity siteSettings.favicon ────────
  useEffect(() => {
    if (!siteSettings?.favicon?.asset) return
    try {
      const faviconUrl = urlFor(siteSettings.favicon).width(64).height(64).url()
      const link = document.querySelector('link[rel="icon"]')
      if (link) {
        link.setAttribute('href', faviconUrl)
        link.setAttribute('type', 'image/png')
      }
    } catch {
      // urlFor may throw if asset ref is malformed — keep default favicon
    }
  }, [siteSettings])

  // Site settings can still be loading while page content renders.
  // Context provides siteSettings (null while loading) to all page components
  // for SEO resolution. Header/Footer gracefully handle null siteSettings.
  return (
    <SiteSettingsContext.Provider value={siteSettings}>
    <div className="app">
      {isPreviewMode() && <PreviewBanner />}
      <Header siteSettings={siteSettings} />
      <ScrollToTop />

      {/* #351: a failed route chunk or render error shows a fallback here, not a blank root */}
      <RouteErrorBoundary resetKey={pathname}>
      {/* #236: while a route's code loads, hold the page open so the footer stays below the fold */}
      <Suspense fallback={<div className={pageStyles.loadingPage} />}>
      <Routes>
        {/* ── Homepage ─────────────────────────────────────────────── */}
        <Route path="/" element={<HomePage />} />

        {/* ── Legacy post/blog redirects (Stage 6: post → article rename) ── */}
        <Route path="/blog" element={<Navigate to="/articles" replace />} />
        <Route path="/blog/:slug" element={<Navigate to="/articles" replace />} />
        <Route path="/posts" element={<Navigate to="/articles" replace />} />
        <Route path="/post/:slug" element={<Navigate to="/articles" replace />} />

        {/* ── Legacy WP slug redirects (percent-encoded / renamed slugs) ── */}
        {/* WP post 814 had an emoji slug that was decoded to luxury-dot-com */}
        <Route path="/articles/%f0%9f%92%8e-luxury-dot-com-%f0%9f%92%8e" element={<Navigate to="/articles/luxury-dot-com" replace />} />

        {/* ── Archive pages — driven by Sanity archivePage documents ── */}
        {/* Each archive slug is passed explicitly; 404 if doc unpublished */}
        <Route path="/articles" element={<ArchivePage archiveSlug="articles" />} />
        <Route path="/articles/:slug" element={<ArticlePage />} />

        {/* /series: every series with a published part (#396) */}
        <Route path="/series" element={<SeriesArchivePage />} />
        <Route path="/series/:slug" element={<SeriesPage />} />

        {/* Release notes moved under /platform (#613); Netlify 301s cold requests */}
        <Route path="/releases" element={<ReleasesRedirect />} />
        <Route path="/releases/:slug" element={<ReleasesRedirect />} />

        <Route path="/case-studies" element={<ArchivePage archiveSlug="case-studies" />} />
        <Route path="/case-studies/:slug" element={<CaseStudyPage />} />

        {/* /nodes is the canonical archive for Agentic Caucus Nodes (SUG-81) */}
        <Route path="/nodes" element={<ArchivePage archiveSlug="nodes" />} />
        <Route path="/nodes/:slug" element={<NodePage />} />

        {/* /library — unified archive of articles, nodes, and case studies (SUG-138) */}
        <Route path="/library" element={<ArchivePage archiveSlug="library" />} />

        {/* /glossary — term definitions, controlled vocabulary (SUG-35) */}
        <Route path="/glossary" element={<GlossaryArchivePage />} />
        <Route path="/glossary/:slug" element={<GlossaryTermPage />} />

        {/* /knowledge-graph — site-wide cross-type graph (SUG-81 Phase 3) */}
        <Route path="/knowledge-graph" element={<SiteGraphPage />} />
        <Route path="/knowledge-graph/:slug" element={<KnowledgeGraphSlugRedirect />} />

        {/* ── Taxonomy archive routes ─────────────────────────────────── */}
        <Route path="/tags" element={<TaxonomyArchivePage />} />
        <Route path="/tags/:slug" element={<TaxonomyDetailPage />} />
        <Route path="/categories" element={<TaxonomyArchivePage />} />
        <Route path="/categories/:slug" element={<TaxonomyDetailPage />} />
        <Route path="/projects" element={<TaxonomyArchivePage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/people" element={<TaxonomyArchivePage />} />
        <Route path="/people/:slug" element={<PersonProfilePage />} />
        <Route path="/tools" element={<TaxonomyArchivePage />} />
        <Route path="/tools/:slug" element={<ToolDetailPage />} />

        {/* ── Platform section ────────────────────────────────────── */}
        {/* All /platform/* routes share PlatformLayout (left rail nav).
            Right rail (PageSidebar) is suppressed via hideSidebar — left rail
            owns in-page navigation for this section. */}
        <Route path="/platform">
          <Route element={<PlatformLayout />}>
            <Route index element={<RootPage slugOverride="platform" hideSidebar />} />
            {/* /platform/schema → /platform/cms redirect (SUG-111) */}
            <Route path="schema" element={<Navigate to="/platform/cms" replace />} />
            <Route path="governance" element={<GovernancePage />} />
            <Route path="releases" element={<ArchivePage archiveSlug="releases" />} />
            <Route path="releases/:slug" element={<ReleaseNotePage />} />
            <Route path="monorepo" element={<MonorepoPage />} />
            <Route path="cms" element={<CmsPage />} />
            <Route path="design-system" element={<DesignSystemPage />} />

            <Route path="design-system/registry" element={<DesignSystemRegistryPage />} />
            <Route path="design-system/sections" element={<SectionShowcasePage />} />
            <Route path="cms/content-models" element={<ContentModelsPage />} />
          </Route>
        </Route>

        {/* ── Code-driven pages ────────────────────────────────────── */}
        <Route path="/sitemap" element={<SitemapPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/dev/tables" element={<TablesDevPage />} />

        {/* ── Root pages (page type) — must come last among /:slug ─── */}
        {/* NOTE: This catches any single-segment path not matched above.         */}
        {/* RootPage fetches by slug; if no Sanity page doc is found it renders   */}
        {/* <NotFoundPage> directly (see RootPage.jsx: if notFound || !page).     */}
        <Route path="/:slug" element={<RootPage />} />

        {/* ── 404 catch-all ─────────────────────────────────────────── */}
        {/* Catches all multi-segment paths not matched by any route above. */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Suspense>
      </RouteErrorBoundary>

      <Footer siteSettings={siteSettings} />
      <ConsentBanner />
    </div>
    </SiteSettingsContext.Provider>
  )
}

export default App
