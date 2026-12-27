import React from 'react'
/**
 * Pages/EntityDetailPage — entity detail page templates.
 *
 * Documents the folio + content-sections layout used by:
 *   PersonProfilePage  — /people/:slug
 *   ToolDetailPage     — /tools/:slug
 *   ProjectDetailPage  — /projects/:slug
 *
 * Each story renders the folio anatomy (thumbnail/avatar + identity block)
 * and the related-content grid that follows.
 *
 * Props supported by EntityShell:
 *   colorHex  — renders a full-width accentBar (project pattern)
 *   metadata  — renders a Ledger below the heading block
 *   folio     — renders the avatar/thumbnail + identity block (person/tool pattern)
 *
 * Production routes:
 *   /people/:slug    → PersonProfilePage.jsx
 *   /tools/:slug     → ToolDetailPage.jsx
 *   /projects/:slug  → ProjectDetailPage.jsx
 */
import { MemoryRouter } from 'react-router-dom'
import { EntityDetailPageDocsPage } from './EntityDetailPageDocs'
import { Globe, Mail } from 'lucide-react'
import { Breadcrumb, Chip, PageHeader, Avatar } from '../design-system'
import Ledger from './Ledger'
import ContentList from './ContentList'
import { mockArticles, mockCaseStudies, mockNodes } from './__fixtures__/mockContentCards'
import profileStyles from '../pages/PersonProfilePage.module.css'
import pageStyles from '../pages/pages.module.css'
import sectionStyles from './PageSections.module.css'

import { snapshotStory } from '@sugartown/storybook-docs'
function withRouter(StoryFn) { return React.createElement(MemoryRouter, null, React.createElement(StoryFn)) }

const meta = {
  title: 'Pages/EntityDetailPage',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withRouter],
};
export default meta;

// ─── Shared shell ─────────────────────────────────────────────────────────────

/** @param {{ breadcrumbs: any[], colorHex?: string, heading: string, description?: any, media?: any, metadata?: any, sections: any[], italic?: boolean, children?: any }} props */
function EntityShell({ breadcrumbs, colorHex, heading, description, media, metadata, sections, italic, children }) {
  return (
    <main className={pageStyles.entityDetailPage}>
      <PageHeader
        breadcrumb={<Breadcrumb items={breadcrumbs} />}
        media={media}
        title={heading}
        italic={italic}
        description={description}
        tint={colorHex ?? undefined}
      >
        {children}
      </PageHeader>

      {metadata && (
        <Ledger {...metadata} />
      )}

      <div className={sectionStyles.detailContext}>
        {sections.map((section) => (
          <section key={section.title}>
            <ContentList title={section.title} items={section.items} docType={section.docType} />
          </section>
        ))}
      </div>
    </main>
  )
}

// ─── Person Folio ─────────────────────────────────────────────────────────────

export const PersonFolio = {
  name: 'Person Folio (/people/:slug)',
  render: () => (
    <EntityShell
      breadcrumbs={[{ label: 'Library', href: '/library' }, { label: 'People', href: '/people' }]}
      media={<Avatar name="Bex Walton" size="xl" />}
      heading="Bex Walton"
      description="Design engineer and content strategist. Builds systems that make the gap between design intent and implementation reality smaller."
      colorHex="var(--st-color-seafoam-300)"
      italic
      metadata={{
        titles: ['Design Engineer', 'Content Architect'],
        expertise: [
          { _id: 'c1', name: 'Design Engineering', slug: 'design-engineering' },
          { _id: 'c2', name: 'Design Systems', slug: 'design-systems' },
        ],
      }}
      sections={[
        { title: 'Case Studies', docType: 'caseStudy', items: mockCaseStudies },
        { title: 'Articles', docType: 'article', items: mockArticles },
        { title: 'Knowledge Nodes', docType: 'node', items: mockNodes },
      ]}
    >
      <ul className={profileStyles.socialLinks} aria-label="Social profiles">
        <li><Chip variant="tag" size="sm" label="Website" icon={<Globe />} href="https://example.com" /></li>
        <li><Chip variant="tag" size="sm" label="Email" icon={<Mail />} href="mailto:hello@example.com" /></li>
      </ul>
    </EntityShell>
  ),
}

// ─── Tool Folio ───────────────────────────────────────────────────────────────

export const ToolFolio = {
  name: 'Tool Folio (/tools/:slug)',
  render: () => (
    <EntityShell
      breadcrumbs={[{ label: 'Library', href: '/library' }, { label: 'Tools & Platforms', href: '/tools' }]}
      media={<Avatar name="Sanity" size="xl" />}
      heading="Sanity"
      description="Headless CMS with a real-time collaborative editing experience and a developer-first content lake architecture."
      colorHex="var(--st-color-midnight-300)"
      metadata={{
        contentType: 'Tool',
        contentTypeHref: '/tools',
        tags: [{ _id: 't2', name: 'CMS', slug: 'cms' }, { _id: 't3', name: 'Headless', slug: 'headless' }],
      }}
      sections={[
        { title: 'Articles', docType: 'article', items: mockArticles },
      ]}
    />
  ),
}

// ─── Project Detail ───────────────────────────────────────────────────────────
// Production ProjectDetailPage has no folio/thumbnail — just heading, accentBar,
// Ledger, then content sections. Mirrors /projects/mini-repo.

export const ProjectDetail = {
  name: 'Project Detail (/projects/:slug)',
  render: () => (
    <EntityShell
      breadcrumbs={[{ label: 'Library', href: '/library' }, { label: 'Projects', href: '/projects' }]}
      colorHex="#00B4A6"
      heading="Mini Repo"
      description="A minimal monorepo scaffold with pnpm workspaces, Turbo, and a shared design system. Reference implementation for new Sugartown sub-projects."
      metadata={{
        contentType: 'Project',
        contentTypeHref: '/projects',
        status: 'live',
        categories: [{ _id: 'c1', name: 'Design Engineering', slug: 'design-engineering', colorHex: '#FF247D' }],
        tags: [{ _id: 't1', name: 'Design Systems', slug: 'design-systems' }, { _id: 't2', name: 'Monorepo', slug: 'monorepo' }],
        tools: [{ _id: 'tool1', name: 'Storybook', slug: 'storybook' }],
      }}
      sections={[
        { title: 'Articles', docType: 'article', items: mockArticles },
        { title: 'Knowledge Nodes', docType: 'node', items: mockNodes },
      ]}
    />
  ),
}

// ─── Guidelines ───────────────────────────────────────────────────────────────

export const Guidelines = {
  name: 'Guidelines',
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    actions: { disable: true },
  },
  render: () => <EntityDetailPageDocsPage />,
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { PersonFolio, ToolFolio, ProjectDetail, Guidelines })
