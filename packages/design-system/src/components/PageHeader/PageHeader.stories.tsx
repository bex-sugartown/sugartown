/**
 * PageHeader — Patterns/PageHeader
 *
 * Full-width identity band at the top of archive, entity, and taxonomy pages.
 * Lives in Page's header slot, above the main content container.
 *
 * Page-type coverage:
 * | Archive            | breadcrumb, title, count, description, italic            |
 * | Person folio       | breadcrumb, media, title, description, tint, italic      |
 * | Entity folio       | breadcrumb, media, title, description, tint              |
 * | Taxonomy detail    | breadcrumb, title, count, description                    |
 * | Any                | + actions                                                |
 *
 * H1 italic rule (Typography Conventions story):
 *   italic=true  — archive masteheads, person folios
 *   italic=false — entity folios (project, tool), taxonomy detail pages
 *
 * SUG-157 | SUG-224 Phase 5 (promoted from apps/web)
 */

import React from 'react';
import { PageHeader } from './PageHeader';
import type { Meta } from '@storybook/react';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import Breadcrumb from '../Breadcrumb/Breadcrumb';
import { DescriptionList } from '../DescriptionList/DescriptionList';
import {
  DocSection,
  OverviewItem,
  NotItem,
  DoItem,
  DontItem,
  DoDontGrid,
  DoGroup,
  DontGroup,
  A11yItem,
  TokenGroup,
  TokenRow,
  RelatedCard,
  ChangelogEntry,
  ChangelogItem,
  docStyles,
  AiGeneratedFooter,
  example,
  examples,
  noControl,
  snapshotStory,
} from '@sugartown/storybook-docs'

// ─── Named examples for the slots ─────────────────────────────────────────────

const PERSON_TEXT =
  'Design engineer and content strategist. Builds systems that make the gap between design intent and implementation reality smaller.'
const ARCHIVE_TEXT = 'Writing on design engineering, content strategy, and the systems that hold them together.'

const TINTS = {
  None:     undefined,
  Seafoam:  'var(--st-color-seafoam-300)',
  Midnight: 'var(--st-color-midnight-300)',
  Pink:     'var(--st-color-pink-300)',
  Maroon:   'var(--st-color-maroon-300)',
  Lime:     'var(--st-color-lime-300)',
}

const MEDIA = {
  None:         undefined,
  'Avatar, xl': <Avatar name="Bex Walton" size="xl" />,
  'Avatar, lg': <Avatar name="Bex Walton" size="lg" />,
}

const BREADCRUMBS = {
  None:        undefined,
  'One link':  <Breadcrumb items={[{ label: 'People', href: '/people' }]} />,
  'Two links': <Breadcrumb items={[{ label: 'Library', href: '/library' }, { label: 'People', href: '/people' }]} />,
}

const ACTIONS = {
  None:   undefined,
  Button: <Button variant="tertiary" size="sm">Edit</Button>,
}

const TRAILING = {
  None: undefined,
  'Line of text': (
    <p style={{ fontFamily: 'var(--st-font-family-ui)', fontSize: '0.8125rem', color: 'var(--st-color-text-muted)', margin: '0' }}>
      San Francisco Bay Area · she/her/hers
    </p>
  ),
  Link: (
    <a href="https://figma.com" target="_blank" rel="noopener noreferrer" style={{ fontFamily: 'var(--st-font-family-mono)', fontSize: 'var(--st-font-size-xs)', color: 'var(--st-color-link-default)', textDecoration: 'none' }}>
      figma.com
    </a>
  ),
}

const METADATA = {
  None: undefined,
  'Description list': (
    <DescriptionList
      ruled
      columns={2}
      items={[
        { label: 'Role', value: 'Design Engineer' },
        { label: 'Location', value: 'San Francisco Bay Area' },
        { label: 'Pronouns', value: 'she/her/hers' },
        { label: 'Availability', value: 'Open to contract' },
      ]}
    />
  ),
}

// ─── Meta ─────────────────────────────────────────────────────────────────────

const meta: Meta<typeof PageHeader> = {
  title: 'Patterns/PageHeader',
  component: PageHeader,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Full-width identity band at the top of archive, entity, and taxonomy pages. Accepts a structured content node (e.g. DescriptionList) via the metadataCard slot rendered below the identity block.',
      },
    },
  },
  argTypes: {
    title:        { control: 'text', description: 'Page title, rendered as the H1.' },
    italic:       { control: 'boolean', description: 'Italic H1: on for person folios and archive mastheads, off for the rest.' },
    eyebrow:      { control: 'text', description: 'Mono uppercase kicker above the title.' },
    description:  { control: 'text', description: 'Prose below the title.' },
    count:        { control: { type: 'number', min: 0 }, description: 'Count badge beside the title.' },
    tint:         examples(TINTS, 'Brand-colour wash at 10% over the surface. Pass the token of the 300-level swatch.'),
    media:        examples(MEDIA, 'Avatar or logo, left of the title.'),
    breadcrumb:   examples(BREADCRUMBS, 'Nav trail in the top row.'),
    actions:      examples(ACTIONS, 'Edit controls at the right of the top row.'),
    children:     examples(TRAILING, 'Slot below the description.'),
    metadataCard: examples(METADATA, 'Structured facts below the identity block.'),
    className:    noControl('Extra class on the outermost element.'),
  },
}

export default meta

// ─── Default (Controls) ──────────────────────────────────────────────────────

/** Default, one PageHeader driven by the Controls: try italic, tint, media, count and metadataCard. */
export const Default = {
  args: {
    title: 'Bex Walton',
    italic: true,
    description: PERSON_TEXT,
    tint: example('Seafoam'),
    media: example('Avatar, xl'),
    breadcrumb: example('One link'),
  },
}

/** Dark theme — tint wash, H1, and breadcrumb on dark-pink-moon. */
export const DarkMode = {
  name: 'DarkMode',
  globals: { theme: 'dark-pink-moon' },
  args: Default.args,
}

// ─── States: which props are set ─────────────────────────────────────────────

/** Count badge, `count` beside an italic title. */
export const WithCount = {
  name: 'With count, italic title',
  args: {
    breadcrumb: <Breadcrumb items={[{ label: 'Articles' }]} />,
    title: 'Articles',
    count: 24,
    description: ARCHIVE_TEXT,
    italic: true,
  },
}

/** Roman title, `italic` off. */
export const RomanTitle = {
  name: 'With count, roman title',
  args: {
    breadcrumb: <Breadcrumb items={[{ label: 'Tags', href: '/tags' }]} />,
    title: 'Design Systems',
    count: 12,
    description: 'Articles, nodes, and case studies tagged with Design Systems.',
  },
}

/** No top row, `breadcrumb` and `actions` both unset. */
export const NoTopRow = {
  name: 'No top row',
  args: {
    title: 'Library',
    count: 87,
    description: 'All content across articles, knowledge nodes, and case studies in one view.',
    italic: true,
  },
}

/** Media, tint, eyebrow and `children` set, italic title. */
export const WithMediaAndTint = {
  name: 'With media, tint and eyebrow, italic title',
  args: {
    breadcrumb: BREADCRUMBS['One link'],
    media: MEDIA['Avatar, xl'],
    eyebrow: 'I am a Maximalist',
    title: 'Bex Walton',
    description: PERSON_TEXT,
    tint: TINTS.Seafoam,
    italic: true,
    children: TRAILING['Line of text'],
  },
}

/** Media, tint, eyebrow and a link in `children`, roman title. */
export const WithTrailingLink = {
  name: 'With media, tint and eyebrow, roman title',
  args: {
    breadcrumb: <Breadcrumb items={[{ label: 'Tools', href: '/tools' }]} />,
    media: <Avatar name="Figma" size="xl" />,
    eyebrow: 'Design · Platform',
    title: 'Figma',
    description: 'Collaborative interface design tool used for component design, prototyping, and design token management.',
    tint: TINTS.Midnight,
    children: TRAILING.Link,
  },
}

/** Metadata, a ruled two-column DescriptionList in the `metadataCard` slot. */
export const WithMetadata = {
  name: 'With metadata',
  args: {
    breadcrumb: BREADCRUMBS['One link'],
    title: 'Bex Walton',
    description: PERSON_TEXT,
    metadataCard: METADATA['Description list'],
  },
}

/** Actions, a control at the right of the top row. */
export const WithActions = {
  name: 'With actions',
  args: {
    breadcrumb: <Breadcrumb items={[{ label: 'Articles', href: '/articles' }]} />,
    title: 'Articles',
    count: 24,
    description: ARCHIVE_TEXT,
    actions: ACTIONS.Button,
  },
}

// ─── Guidelines (14-section docs story) ──────────────────────────────────────

const s = {
  ...docStyles,
  h1:   { fontFamily: 'var(--st-font-family-narrative)', fontSize: '2.25rem', fontWeight: 600, marginBottom: '0.25rem' },
  lead: { color: 'var(--st-color-text-muted)', marginTop: 0, marginBottom: '2rem' },
}

function PageHeaderGuidelinesPage() {
  return (
    <div style={s.page}>
      <h1 style={s.h1}>PageHeader</h1>
      <p style={s.lead}>Full-width identity band at the top of archive, entity, and taxonomy pages.</p>

      {/* 01 — Overview */}
      <DocSection n="01" title="Overview" priority="must">
        <p style={s.prose}>
          PageHeader renders the top identity band across three surface types: archive masteheads,
          entity detail folios (person / tool / project), and taxonomy detail pages. Every page on the
          site that has a dedicated header uses this component — it is the single source of truth for
          page-level identity layout.
        </p>
        <h3 style={s.h3}>What it does</h3>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <OverviewItem>Renders an H1 with optional italic style, optional count badge, and optional description.</OverviewItem>
          <OverviewItem>Accepts a <code style={s.code}>media</code> slot for Avatar or logo images — used by entity folios, absent on archives and taxonomy pages.</OverviewItem>
          <OverviewItem>Accepts a <code style={s.code}>breadcrumb</code> slot and an <code style={s.code}>actions</code> slot (e.g. &ldquo;Edit in Studio&rdquo;) rendered in a top row above the identity block.</OverviewItem>
          <OverviewItem>Applies a tint wash via <code style={s.code}>color-mix</code> when a <code style={s.code}>tint</code> prop is provided — used by entity folios to echo the entity&rsquo;s brand colour.</OverviewItem>
          <OverviewItem>Accepts a structured content node via the <code style={s.code}>metadataCard</code> prop, rendered below the identity block — entity detail pages pass a DescriptionList here.</OverviewItem>
        </ul>
        <h3 style={s.h3}>What it is not</h3>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <NotItem>A navigation component — it renders no nav links or tabs.</NotItem>
          <NotItem>A hero section — it carries no body content, images, or CTAs beyond the identity block.</NotItem>
          <NotItem>A page layout wrapper — it sits above the main content container and does not own page-level spacing.</NotItem>
        </ul>
      </DocSection>

      {/* 06 — Usage Guidelines */}
      <DocSection n="06" title="Usage Guidelines" priority="must">
        <p style={s.prose}>Three surface types share one shell. They differ only in which props are provided.</p>
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Surface type</th>
                <th style={s.th}>Props to set</th>
                <th style={s.th}>Props to omit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={s.td}>Archive masthead</td>
                <td style={s.td}><code style={s.code}>breadcrumb</code>, <code style={s.code}>title</code>, <code style={s.code}>count</code>, <code style={s.code}>description</code>, <code style={s.code}>italic</code></td>
                <td style={s.td}><code style={s.code}>media</code>, <code style={s.code}>tint</code>, <code style={s.code}>metadataCard</code></td>
              </tr>
              <tr>
                <td style={s.td}>Person folio</td>
                <td style={s.td}><code style={s.code}>breadcrumb</code>, <code style={s.code}>media</code> (Avatar), <code style={s.code}>title</code>, <code style={s.code}>description</code>, <code style={s.code}>tint</code>, <code style={s.code}>italic</code></td>
                <td style={s.td}><code style={s.code}>count</code></td>
              </tr>
              <tr>
                <td style={s.td}>Tool / Project folio</td>
                <td style={s.td}><code style={s.code}>breadcrumb</code>, <code style={s.code}>media</code> (Avatar / logo), <code style={s.code}>title</code>, <code style={s.code}>description</code>, <code style={s.code}>tint</code></td>
                <td style={s.td}><code style={s.code}>count</code>, <code style={s.code}>italic</code></td>
              </tr>
              <tr>
                <td style={s.td}>Taxonomy detail</td>
                <td style={s.td}><code style={s.code}>breadcrumb</code>, <code style={s.code}>title</code>, <code style={s.code}>count</code>, <code style={s.code}>description</code></td>
                <td style={s.td}><code style={s.code}>media</code>, <code style={s.code}>tint</code>, <code style={s.code}>italic</code>, <code style={s.code}>metadataCard</code></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 style={s.h3}>H1 italic rule</h3>
        <p style={s.prose}>
          Person folios and archive masteheads use italic Cormorant Garamond (<code style={s.code}>italic=true</code>).
          All other surface types (tool folio, project folio, taxonomy detail) use roman. This distinction is
          typographic personality — italic signals a living person&rsquo;s name; roman signals a tool, concept, or collection.
        </p>
        <DoDontGrid>
          <DoGroup label={<>Do — pass <code>italic</code></>}>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              <DoItem>Archive masteheads (Articles, Case Studies, Knowledge Graph, Tags, People…)</DoItem>
              <DoItem>Person folio pages (<code style={s.code}>/people/:slug</code>)</DoItem>
            </ul>
          </DoGroup>
          <DontGroup label={<>Don&rsquo;t — omit <code>italic</code></>}>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              <DontItem>Tool folio pages — roman only</DontItem>
              <DontItem>Project folio pages — roman only</DontItem>
              <DontItem>Taxonomy tag / category / project detail — roman only</DontItem>
            </ul>
          </DontGroup>
        </DoDontGrid>

        <h3 style={s.h3}>Tint prop</h3>
        <p style={s.prose}>
          Pass any CSS color value — token reference (<code style={s.code}>var(--st-color-seafoam-300)</code>) or hex.
          The component mixes it at 10% over the surface background via <code style={s.code}>color-mix()</code>.
          Keep tint values light (300-level tokens or equivalent) so the wash reads as a hint, not a filled swatch.
          Never pass a full-saturation or dark color as the tint — the mix will produce an unexpectedly heavy wash.
        </p>

        <h3 style={s.h3}>metadataCard slot</h3>
        <p style={s.prose}>
          Pass any structured content node — entity detail pages use a <code style={s.code}>{'<DescriptionList ruled />'}</code>.
          The slot renders it below the identity block with <code style={s.code}>margin-top: var(--st-space-5)</code>.
          Do not wrap the node in any additional container — the slot div provides the only spacing.
        </p>
      </DocSection>

      {/* 07 — Accessibility */}
      <DocSection n="07" title="Accessibility" priority="must">
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <A11yItem label="H1 is the page title">
            The <code style={s.code}>title</code> prop renders as an <code style={s.code}>{'<h1>'}</code>.
            Every page using PageHeader must have exactly one PageHeader — two would produce duplicate H1s.
          </A11yItem>
          <A11yItem label="count is labelled">
            The count badge uses <code style={s.code}>aria-label={'{`${count} items`}'}</code> so screen readers
            announce &ldquo;24 items&rdquo; rather than reading a bare number adjacent to the heading.
          </A11yItem>
          <A11yItem label="Breadcrumb and actions are in document order">
            The topRow renders <code style={s.code}>breadcrumb</code> before <code style={s.code}>actions</code>
            in source order. Navigation context comes before admin controls for keyboard users reading linearly.
          </A11yItem>
          <A11yItem label="media slot has no implicit role">
            The <code style={s.code}>media</code> wrapper div is presentational. The Avatar component inside
            provides its own accessible name via <code style={s.code}>aria-label</code>. If passing a raw
            <code style={s.code}>{'<img>'}</code> as media, you must add meaningful alt text.
          </A11yItem>
          <A11yItem label="Tint has sufficient contrast">
            The tint wash is a 10% blend — body text and H1 use <code style={s.code}>--st-color-text-default</code>
            and <code style={s.code}>--st-color-text-secondary</code> which maintain contrast over any 10% tint
            that uses a 300-level token. Do not increase the tint intensity without re-testing contrast.
          </A11yItem>
        </ul>
      </DocSection>

      {/* 08 — Design Tokens */}
      <DocSection n="08" title="Design Tokens" priority="must">
        <TokenGroup label="Layout">
          <TokenRow token="--st-width-archive" value="1100px" role="max-width of .inner — constrains header width on wide viewports" />
          <TokenRow token="--st-page-gutter" value="2rem" role="horizontal padding on .inner" />
          <TokenRow token="--st-space-6" value="3rem" role="vertical padding on .inner (top and bottom)" />
          <TokenRow token="--st-space-5" value="2rem" role="gap between topRow and body; structured content slot margin-top; body flex gap on mobile" />
          <TokenRow token="--st-space-4" value="1.5rem" role="mobile: vertical padding on .inner; topRow gap; body flex gap" />
          <TokenRow token="--st-space-3" value="1rem" role="gap between title and count badge; description margin-top" />
        </TokenGroup>
        <TokenGroup label="Typography — H1">
          <TokenRow token="--st-font-family-narrative" value="Cormorant Garamond" role=".title font family" />
          <TokenRow token="--st-font-page-h1" value="3rem (48px)" role=".title font size (desktop) — page-level H1 per DS typography convention" />
          <TokenRow token="--st-font-size-2xl" value="1.75rem (28px)" role=".title font size (mobile, ≤520px)" />
          <TokenRow token="--st-font-weight-normal" value="400" role=".title font weight" />
          <TokenRow token="--st-line-height-tight" value="1.2" role=".title line height" />
          <TokenRow token="--st-color-text-default" value="—" role=".title color" />
        </TokenGroup>
        <TokenGroup label="Typography — eyebrow (kicker)">
          <TokenRow token="--st-font-family-mono" value="IBM Plex Mono" role=".eyebrow font family" />
          <TokenRow token="--st-font-size-xs" value="0.75rem" role=".eyebrow font size" />
          <TokenRow token="--st-font-weight-bold" value="700" role=".eyebrow font weight" />
          <TokenRow token="--st-color-text-muted" value="—" role=".eyebrow color" />
        </TokenGroup>
        <TokenGroup label="Typography — count / description">
          <TokenRow token="--st-font-family-mono" value="IBM Plex Mono" role=".count font family" />
          <TokenRow token="--st-font-size-sm" value="0.875rem" role=".count font size" />
          <TokenRow token="--st-color-text-muted" value="—" role=".count color" />
          <TokenRow token="--st-font-family-ui" value="DM Sans" role=".description font family" />
          <TokenRow token="--st-font-size-md" value="1rem" role=".description font size" />
          <TokenRow token="--st-line-height-normal" value="1.5" role=".description line height" />
          <TokenRow token="--st-color-text-secondary" value="—" role=".description color" />
        </TokenGroup>
        <TokenGroup label="Tint mechanism (internal)">
          <TokenRow token="--page-header-tint" value="(caller-set)" role="Internal CSS custom property. Set via style prop from tint prop value. Never set directly." />
          <TokenRow token="--st-color-bg-surface" value="—" role="Base surface color that tint is blended over (color-mix 10%)" />
        </TokenGroup>
      </DocSection>

      {/* 09 — Anatomy */}
      <DocSection n="09" title="Anatomy" priority="should">
        <pre style={s.pre}>{`.root                     ← full-width container; .tinted modifier when tint prop present
  .inner                  ← max-width clamp + page gutter padding
    .topRow               ← breadcrumb + actions row (only rendered if either is present)
      .breadcrumbSlot     ← wrapper for breadcrumb ReactNode slot
      .actions            ← wrapper for actions ReactNode slot (flex row, gap-3)
    .body                 ← flex row: media + content (stacks on mobile ≤520px)
      .media              ← flex-shrink: 0 wrapper for Avatar / logo
      .content            ← flex: 1 1 auto; min-width: 0
        .eyebrow          ← mono uppercase kicker above the title (rendered only when eyebrow set)
        .titleRow         ← flex row: h1 + count badge (baseline-aligned, wraps)
          .title          ← H1; .titleItalic modifier when italic prop true
          .count          ← aria-labelled count badge (rendered only when count !== undefined)
        .description      ← p element; max-width: 62ch; only rendered when description present
        {children}        ← trailing slot below description (tool URL, social links, pronunciation)
    .metadataCard         ← margin-top wrapper for structured content slot`}</pre>
      </DocSection>

      {/* 10 — Responsive */}
      <DocSection n="10" title="Responsive" priority="should">
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Breakpoint</th>
                <th style={s.th}>Change</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={s.td}>≤520px (mobile)</td>
                <td style={s.td}><code style={s.code}>.inner</code> vertical padding reduces to <code style={s.code}>--st-space-5</code>; <code style={s.code}>.body</code> switches to column layout — media stacks above content; <code style={s.code}>.title</code> font size drops to <code style={s.code}>--st-font-size-2xl</code></td>
              </tr>
              <tr>
                <td style={s.td}>{'>'} 520px</td>
                <td style={s.td}><code style={s.code}>.body</code> is a flex row — media left, content right</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={s.prose}>
          The <code style={s.code}>description</code> line is capped at <code style={s.code}>62ch</code> at all widths
          to preserve comfortable reading line length even when the container is at full archive width.
        </p>
      </DocSection>

      {/* 13 — Related Components */}
      <DocSection n="13" title="Related Components" priority="should">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <RelatedCard
            name="Breadcrumb"
            why="Passed into the breadcrumb slot — provides the nav trail above the identity block."
            when="Any page with a parent archive (person → /people, article → /articles, etc.)"
          />
          <RelatedCard
            name="Avatar"
            why="Canonical media-slot component for person and tool folios. Renders initials + optional image at xl size."
            when="Entity folio pages where the entity has a recognisable identity mark."
          />
          <RelatedCard
            name="DescriptionList"
            why="Canonical structured content for the metadataCard slot on entity detail pages — ruled, in two columns."
            when="Person, tool, and project detail pages that show structured metadata below the identity block."
          />
          <RelatedCard
            name="PageSections / SectionLabel"
            why="Renders the content body below PageHeader. The two components form a vertical stack — PageHeader at top, PageSections body below."
            when="All detail and archive pages using PageHeader."
          />
        </div>
      </DocSection>

      {/* 14 — Changelog */}
      <DocSection n="14" title="Changelog" priority="should">
        <ChangelogEntry version="SUG-224" date="2026-07-24">
          <ChangelogItem>Promoted from <code style={s.code}>apps/web/src/design-system/components/PageHeader/</code> into the package — zero app coupling, no API or visual change (Phase 5, decided in Phase 0).</ChangelogItem>
        </ChangelogEntry>
        <ChangelogEntry version="SUG-165" date="2026-06-13">
          <ChangelogItem>H1 size corrected to the page-level spec: <code style={s.code}>.title</code> now uses <code style={s.code}>--st-font-page-h1</code> (3rem / 48px), replacing <code style={s.code}>--st-font-heading-2</code> (2.25rem / 36px). All pages using PageHeader render the H1 at 48px.</ChangelogItem>
          <ChangelogItem>Added <code style={s.code}>eyebrow</code> prop (mono uppercase kicker above the title) and a <code style={s.code}>children</code> slot (trailing content below the description). Enabled migrating the Tool, Person, Glossary, and Series entity folios off the legacy <code style={s.code}>.narrativeHeading</code> pattern, which is now removed.</ChangelogItem>
        </ChangelogEntry>
        <ChangelogEntry version="v0.26.8" date="2026-06-07">
          <ChangelogItem>SUG-157 DS Codification Sprint — PageHeader formally documented with 14-section Guidelines story.</ChangelogItem>
          <ChangelogItem>No API changes in this release.</ChangelogItem>
        </ChangelogEntry>
        <ChangelogEntry version="v0.26.0" date="2026-05 (approx)">
          <ChangelogItem>Initial PageHeader implementation. Props: breadcrumb, media, title, description, count, metadataCard, actions, tint, italic, className.</ChangelogItem>
          <ChangelogItem>Tint mechanism uses CSS color-mix at 10% over --st-color-bg-surface.</ChangelogItem>
        </ChangelogEntry>
      </DocSection>

      <AiGeneratedFooter />

    </div>
  )
}

export const Guidelines = {
  name: 'Guidelines',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    actions: { disable: true },
  },
  render: () => <PageHeaderGuidelinesPage />,
}

// ─── Snapshot (Chromatic) ─────────────────────────────────────────────────────

const snapshot = snapshotStory(meta, { Default, WithCount, RomanTitle, NoTopRow, WithMediaAndTint, WithTrailingLink, WithMetadata, WithActions })
export const Snapshot = { ...snapshot, parameters: { ...snapshot.parameters, layout: 'fullscreen' } }
