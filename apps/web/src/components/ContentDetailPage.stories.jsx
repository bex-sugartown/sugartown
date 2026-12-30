import React from 'react'
/**
 * Pages/ContentDetailPage — content item detail page templates.
 *
 * Documents the shared shell layout used by ArticlePage, NodePage,
 * CaseStudyPage and ReleaseNotePage. Each story shows the structural
 * anatomy: a hero whose heading is the page title and whose eyebrow links
 * to the type's archive (#393), then the Ledger, the body in the main
 * column and PageSidebar (TOC + related) in the right rail.
 *
 * These are layout documentation stories. They use static fixtures to
 * demonstrate the shell — not live Sanity data.
 *
 * Production routes:
 *   /articles/:slug      → ArticlePage.jsx
 *   /nodes/:slug         → NodePage.jsx
 *   /case-studies/:slug  → CaseStudyPage.jsx
 *   /platform/releases/:slug → ReleaseNotePage.jsx
 */
import { MemoryRouter } from 'react-router-dom'
import { HeroSection } from './PageSections'
import Ledger from './Ledger'
import PageSidebar from './PageSidebar'
import pageStyles from '../pages/pages.module.css'

import { snapshotStory } from '@sugartown/storybook-docs'
function withRouter(StoryFn) { return React.createElement(MemoryRouter, null, React.createElement(StoryFn)) }

const meta = {
  title: 'Pages/ContentDetailPage',
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withRouter],
};
export default meta;

// The lead hero every content page opens with. `docType` sets the eyebrow: the type label, linked to its archive.
/** @param {{ docType: string, date: string, heading: string, subheading?: string }} props */
const LeadHero = ({ docType, date, heading, subheading }) => (
  <HeroSection
    section={{
      _type: 'heroSection',
      heading,
      subheading,
      imageWidth: 'full-width',
      backgroundImage: { asset: { _id: 'image-hero-platform-mock' }, hotspot: { x: 0.5, y: 0.4 }, alt: '' },
      imageTreatment: { type: 'duotone-extreme', panel: true },
      _meta: { docType, date },
    }}
  />
)

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockAuthors = [{ _id: 'p1', name: 'Bex Walton', slug: 'bex-walton' }]
const mockCategories = [{ _id: 'c1', name: 'Design Engineering', slug: 'design-engineering', colorHex: '#FF247D' }]
const mockTags = [{ _id: 't1', name: 'Design Systems', slug: 'design-systems' }, { _id: 't2', name: 'CSS', slug: 'css' }]
const mockTools = [{ _id: 'tool1', name: 'Sanity', slug: 'sanity' }, { _id: 'tool2', name: 'Storybook', slug: 'storybook' }]

// Static PortableText blocks — gives PageSidebar something to build a TOC from
const mockContent = [
  { _type: 'block', _key: 'b1', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 's1', marks: [], text: 'Most designers encounter structured content through a CMS. Fewer understand why the structure itself is the design decision — the field names, the constraints, the relationships between document types.' }] },
  { _type: 'block', _key: 'b2', style: 'h2', markDefs: [], children: [{ _type: 'span', _key: 's2', marks: [], text: 'The schema is the design spec' }] },
  { _type: 'block', _key: 'b3', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 's3', marks: [], text: 'When you define a field as a reference rather than a string, you are encoding a governance decision. That decision will outlast the UI built on top of it by several years, at minimum.' }] },
  { _type: 'block', _key: 'b4', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 's4', marks: [], text: 'Content modelling is not a backend concern. It is an information architecture decision that happens to live in a database.' }] },
  { _type: 'block', _key: 'b5', style: 'h2', markDefs: [], children: [{ _type: 'span', _key: 's5', marks: [], text: 'What changes when you get the structure right' }] },
  { _type: 'block', _key: 'b6', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 's6', marks: [], text: 'Filters work. Relationships are navigable. Taxonomy is consistent. The archive page can sort by anything.' }] },
]

const ArticleBody = () => (
  <div className={pageStyles.detailContent}>
    <p>Most designers encounter structured content through a CMS. Fewer understand why the structure itself is the design decision — the field names, the constraints, the relationships between document types.</p>
    <h2>The schema is the design spec</h2>
    <p>When you define a field as a reference rather than a string, you are encoding a governance decision. That decision will outlast the UI built on top of it by several years, at minimum.</p>
    <p>Content modelling is not a backend concern. It is an information architecture decision that happens to live in a database. Designers who understand this build better systems than those who treat it as someone else&apos;s problem.</p>
    <h2>What changes when you get the structure right</h2>
    <p>Filters work. Relationships are navigable. Taxonomy is consistent. The archive page can sort by anything. The detail page can surface related items without a manual editorial step. The search index has something to work with.</p>
    <p>None of these are engineering wins. They are design wins expressed through data structure.</p>
  </div>
)

const NodeBody = () => (
  <div className={pageStyles.detailContent}>
    <p>The commit message said &ldquo;fix: CSS token validator — check both mirrors.&rdquo; The model had caught something I had missed: the validator was only auditing one of the two generated <code>tokens.css</code> files.</p>
    <h2>What happened</h2>
    <p>A token was renamed in <code>tokens/source/tokens.json</code>. The build regenerated both output files. The validator ran against the web app file. Passed. The design system package file still had the old reference. Silent failure, deferred until Chromatic ran.</p>
    <p>I had written the validator. I had not noticed it only watched one door. The model noticed on the second read-through of the script.</p>
    <h2>What I took from this</h2>
    <p>Validators are only as good as their scope. A script that checks one file and reports &ldquo;zero errors&rdquo; is not a clean bill of health. It is a partial audit with a misleading exit code.</p>
  </div>
)

const CaseStudyBody = () => (
  <div className={pageStyles.detailContent}>
    <p>Three years of post-launch content had accrued in a schema designed for a different editorial model. What began as a blog became a knowledge base. What began as a knowledge base became a product catalogue. The schema never kept up.</p>
    <h2>The constraint</h2>
    <p>We could not take the site down. We could not migrate in a single batch. We could not rebuild the front end simultaneously. The migration had to happen in production, incrementally, while the editorial team continued publishing.</p>
    <h2>The approach</h2>
    <p>We ran document type by document type, oldest first. Each type got a new schema, a migration script, a routing test, and a sign-off from an editor before the old type was retired. Fourteen types, eleven weeks, zero downtime.</p>
  </div>
)

const ReleaseNoteBody = () => (
  <div className={pageStyles.detailContent}>
    <h2>What changed</h2>
    <p>Archive pages share one width. Every list opens and closes with the same line, and the filter panel keeps its place while results change.</p>
    <h2>Fixes</h2>
    <p>The table of contents marks the section on screen again after a jump. Images load at the size they are drawn.</p>
  </div>
)

// The sections the contents list is built from: a release note keeps its body in sections, not in `content`
const mockReleaseSections = [
  { _type: 'textSection', _key: 'r1', heading: 'What changed', content: [] },
  { _type: 'textSection', _key: 'r2', heading: 'Fixes', content: [] },
]

// ─── Article Shell ────────────────────────────────────────────────────────────

export const ArticleShell = {
  name: 'Article Shell (/articles/:slug)',
  render: () => (
    <main>
      <LeadHero
        docType="article"
        date="2026-05-15"
        heading="What Structured Content Actually Means for Designers"
      />
      <div className={pageStyles.detailPage} data-has-margin>
        <Ledger
          authors={mockAuthors}
          contentType="Article"
          contentTypeHref="/articles"
          publishedAt="2026-05-15T09:00:00Z"
          status="evergreen"
          tools={mockTools}
          categories={mockCategories}
          tags={mockTags}
        />
        <ArticleBody />
        <PageSidebar content={mockContent} />
      </div>
    </main>
  ),
}

// ─── Node Shell ───────────────────────────────────────────────────────────────

export const NodeShell = {
  name: 'Node Shell (/nodes/:slug)',
  render: () => (
    <main>
      <LeadHero
        docType="node"
        date="2026-04-10"
        heading="The Validator Said Zero Errors. It Was Watching the Wrong Door."
      />
      <div className={pageStyles.detailPage} data-has-margin>
        <Ledger
          contentType="Node"
          contentTypeHref="/nodes"
          publishedAt="2026-04-10T10:00:00Z"
          status="evergreen"
          categories={[{ _id: 'c2', name: 'Design Engineering', slug: 'design-engineering' }]}
          tags={[{ _id: 't3', name: 'CSS', slug: 'css' }]}
          tools={mockTools}
        />
        <NodeBody />
        <PageSidebar content={mockContent} />
      </div>
    </main>
  ),
}

// ─── Case Study Shell ─────────────────────────────────────────────────────────

export const CaseStudyShell = {
  name: 'Case Study Shell (/case-studies/:slug)',
  render: () => (
    <main>
      <LeadHero
        docType="caseStudy"
        date="2026-02-02"
        heading="Rebuilding the Content Model for a Global Media Brand"
      />
      <div className={pageStyles.detailPage} data-has-margin>
        <Ledger
          authors={mockAuthors}
          contentType="Case Study"
          contentTypeHref="/case-studies"
          categories={[{ _id: 'c1', name: 'Content Strategy', slug: 'content-strategy' }]}
          tags={[{ _id: 't4', name: 'CMS', slug: 'cms' }]}
          projects={[{ _id: 'proj1', name: 'Media Rebuild', slug: 'media-rebuild', colorHex: '#D4A853' }]}
          status="live"
        />
        <CaseStudyBody />
        <PageSidebar content={mockContent} />
      </div>
    </main>
  ),
}

// ─── Release Note Shell ───────────────────────────────────────────────────────

export const ReleaseNoteShell = {
  name: 'Release Note Shell (/platform/releases/:slug)',
  render: () => (
    <main>
      <LeadHero
        docType="releaseNote"
        date="2026-09-19"
        heading="v0.36.0"
        subheading="One width for every archive, and a contents list that keeps its place."
      />
      <div className={pageStyles.detailPage} data-has-margin>
        <Ledger
          authors={mockAuthors}
          contentType="Release Note"
          contentTypeHref="/platform/releases"
          version="0.36.0"
          publishedAt="2026-09-19T09:00:00Z"
        />
        <ReleaseNoteBody />
        <PageSidebar sections={mockReleaseSections} authors={mockAuthors} />
      </div>
    </main>
  ),
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { ArticleShell, NodeShell, CaseStudyShell, ReleaseNoteShell })
