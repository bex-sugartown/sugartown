/**
 * Card stories — SUG-79 / SUG-82
 *
 * Realistic Sugartown content data throughout.
 * No lorem ipsum. No featuredImage references.
 * Thumbnail images use Sanity CDN — never featuredImage (deprecated BL-07).
 *
 * All stories use showFolio=true where an eyebrow is present — this is the
 * canonical Ledger Tradition card structure (SUG-82).
 *
 * Theme globals: 'light-pink-moon' (default) / 'dark-pink-moon'. Legacy
 * 'light' and 'dark' values are deprecated and must not appear in stories.
 */

import React from 'react';
import { snapshotStory, ContractPage } from '@sugartown/storybook-docs';
import type { Meta, StoryObj } from '@storybook/react';
import { Card } from './Card';
import cardContract from './Card.contract.md?raw';

// ─── Placeholder image URLs (never featuredImage) ─────────────────────────────
const THUMB_16_9  = 'https://cdn.sanity.io/images/poalmzla/production/d25c51b4126def2a72be61213f4fe69a909151fd-6000x4500.jpg?w=480&h=270&fit=crop';

const THUMB_LABEL = { short: 'AI', full: 'AI-generated', ariaLabel: 'AI-generated image' };

// ─── Realistic fixture data ────────────────────────────────────────────────────
// aiTool omitted — deprecated. Claude appears in tools[] (the canonical slot).

const NODE_FULL = {
  variant: 'default' as const,
  showFolio: true,
  eyebrow: 'Node · PROJ-002',
  category: { label: 'AI Methodology', href: '/categories/ai-methodology' },
  title: 'Prompt Architecture for Long-Form Reasoning',
  evolution: 'exploring' as const,
  excerpt:
    'Structured prompt decomposition strategies that improve coherence in multi-step reasoning tasks. Covers chain-of-thought scaffolding, context window discipline, and output normalisation.',
  tags: [
    { label: 'Prompting',   href: '/tags/prompting' },
    { label: 'LLM',         href: '/tags/llm' },
    { label: 'Reasoning',   href: '/tags/reasoning' },
  ],
  tools: [
    { label: 'Claude',      href: '/tools/claude' },
    { label: 'Agentic Caucus' },
  ],
  nextStep: 'Cross-reference with Validation Protocol node',
  date: '2025-11-14',
  href: '/nodes/prompt-architecture-long-form',
};

const ARTICLE_MINIMAL = {
  variant: 'default' as const,
  showFolio: true,
  eyebrow: 'Article',
  title: 'Typography at Scale: Variable Fonts in Production',
  category: { label: 'Engineering', href: '/categories/engineering' },
  date: '2024-01-08',
  href: '/articles/variable-fonts-production',
};

const CASE_STUDY_FULL = {
  variant: 'default' as const,
  showFolio: true,
  eyebrow: 'Case Study',
  title: 'Building a Token-Driven Design System for a Live Product',
  category: { label: 'Systems Design', href: '/categories/systems-design' },
  excerpt:
    'How we extracted a scalable three-tier token architecture from a WordPress theme, migrated to CSS custom properties, and shipped Storybook alongside the production codebase without a rewrite.',
  tags: [
    { label: 'Design Systems', href: '/tags/design-systems' },
    { label: 'CSS',            href: '/tags/css' },
    { label: 'Tokens',         href: '/tags/tokens' },
  ],
  tools: [
    { label: 'Figma' },
    { label: 'Storybook' },
  ],
  date: '2025-03-01',
  href: '/case-studies/token-driven-design-system',
};

// ─── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    variant:          { control: { type: 'select' }, options: ['default', 'listing', 'metadata'] },
    density:          { control: { type: 'select' }, options: ['default', 'compact'] },
    status:           { control: { type: 'select' }, options: [
      'dreaming', 'designing', 'developing', 'testing', 'deploying', 'iterating', 'draft',
    ]},
    evolution:        { control: { type: 'select' }, options: [
      'exploring', 'validated', 'operationalized', 'deprecated', 'evergreen',
    ]},
    showFolio:        { control: 'boolean' },
    title:            { control: 'text' },
    eyebrow:          { control: 'text' },
    excerpt:          { control: 'text' },
    href:             { control: 'text' },
    accentColor:      { control: 'color' },
    thumbnailUrl:     { control: 'text' },
    thumbnailAlt:     { control: 'text' },
    date:             { control: 'text' },
    nextStep:         { control: 'text' },
    toolsLabel:       { control: 'text' },
    tagsLabel:        { control: 'text' },
    category:         { control: { type: 'object' } },
    project:          { control: { type: 'object' } },
    metadata:         { control: { type: 'object' } },
    tags:             { control: { type: 'object' } },
    tools:            { control: { type: 'object' } },
    kpiLink:          { control: { type: 'object' } },
    // Deprecated props — hidden from controls
    categoryPosition: { table: { disable: true } },
    aiTool:           { table: { disable: true } },
    children:         { table: { disable: true } },
    footerChildren:   { table: { disable: true } },
    className:        { table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<typeof Card>;

// ═══════════════════════════════════════════════════════════════════
// DEFAULT VARIANT
// ═══════════════════════════════════════════════════════════════════

/**
 * Full node card — light-pink-moon. Folio slot active: eyebrow + evolution
 * badge in the canvas strip, header shows category + title.
 */
export const DefaultFull: Story = {
  name: 'DefaultFull',
  globals: { theme: 'light-pink-moon' },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '420px' }}>
        <Story />
      </div>
    ),
  ],
  args: { ...NODE_FULL },
};

/**
 * accentColor="#2BD4AA" — left border strip + header wash.
 * Folio label and body eyebrow suppressed; folio shows type + badge.
 */
export const DefaultWithAccent: Story = {
  name: 'DefaultWithAccent',
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '420px' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    ...NODE_FULL,
    accentColor: '#2BD4AA',
  },
};

/**
 * Title only — all optional props omitted, showFolio off (no eyebrow to show).
 * Card must not collapse or show broken layout.
 */
export const DefaultTitleOnly: Story = {
  name: 'DefaultTitleOnly',
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '420px' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    title: 'A Card With Only a Title',
  },
};

/**
 * thumbnailUrl — hero renders above folio, full-width.
 */
export const DefaultWithHero: Story = {
  name: 'DefaultWithHero',
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '420px' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    ...CASE_STUDY_FULL,
    thumbnailUrl: THUMB_16_9,
    thumbnailAlt: 'Design system token architecture diagram',
  },
};

/**
 * Compact density — tighter padding and smaller type scale.
 */
export const DefaultCompact: Story = {
  name: 'DefaultCompact',
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '420px' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    ...NODE_FULL,
    density: 'compact',
  },
};

/**
 * Folio slot — light-pink-moon. Canonical Ledger Tradition card structure.
 * Eyebrow left, evolution badge right, both in grey canvas strip.
 */
export const WithFolioSlot: Story = {
  name: 'WithFolioSlot',
  globals: { theme: 'light-pink-moon' },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '420px' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    ...NODE_FULL,
  },
};

// ═══════════════════════════════════════════════════════════════════
// ESCAPE HATCHES — children / footerChildren / thumbnail overrides
// ═══════════════════════════════════════════════════════════════════

/**
 * children + footerChildren — the CardBuilderSection shape (SUG-224 Phase 4
 * batch 2): custom body content (e.g. Portable Text) below the standard body
 * fields, and custom footer content (e.g. citations) alongside the standard
 * footer fields.
 */
export const WithBodyAndFooterChildren: Story = {
  name: 'WithBodyAndFooterChildren',
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '420px' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    title: 'A Card Builder Section Card',
    eyebrow: 'Page Section',
    href: '/case-studies/example',
    children: (
      <div style={{ fontSize: '0.875rem', lineHeight: 1.5 }}>
        Custom Portable Text body content renders here, below the standard
        excerpt/metadata/chip rows.
      </div>
    ),
    footerChildren: (
      <div style={{ fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>
        [1] Custom citation content renders here, alongside the standard footer fields.
      </div>
    ),
  },
};

/**
 * thumbnailClassName + thumbnailStyle — overlay/effect treatments applied to
 * the thumbnail wrapper (hero or rail) from the caller, e.g. CardBuilderSection's
 * duotone/greyscale overlay classes and hotspot-driven object-position.
 */
export const WithThumbnailOverride: Story = {
  name: 'WithThumbnailOverride',
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '420px' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    ...CASE_STUDY_FULL,
    thumbnailUrl: THUMB_16_9,
    thumbnailAlt: 'Design system token architecture diagram',
    thumbnailStyle: { '--st-card-thumb-position': '30% 70%' } as React.CSSProperties,
  },
};

/**
 * External href — the full-card title link opens in a new tab with
 * rel="noopener noreferrer" rather than routing through the DS Link seam
 * (which deliberately omits target/rel for seamed components). CardBuilderSection
 * cards can carry a Sanity titleLink of type="external", so dropping this
 * would be a functional regression (same reasoning as Button's decision C).
 */
export const WithExternalHref: Story = {
  name: 'WithExternalHref',
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '420px' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    title: 'A Card Linking Off-Site',
    eyebrow: 'Case Study',
    excerpt: 'The full-card link points to an external URL and opens in a new tab.',
    href: 'https://example.com/case-study',
  },
};

// ═══════════════════════════════════════════════════════════════════
// SNAPSHOT — Chromatic composite
// ═══════════════════════════════════════════════════════════════════

/**
 * Chromatic snapshot — node, article, case study with folio slots active.
 * Captures the canonical Ledger Tradition card structure for VRT baseline.
 */
export const Composite: Story = {
  name: 'Composite',
  parameters: {
    layout: 'padded',
  },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', maxWidth: '1100px' }}>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>Node (full)</h4>
        <Card {...NODE_FULL} />
      </div>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>Case Study (full)</h4>
        <Card {...CASE_STUDY_FULL} />
      </div>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>Article (minimal)</h4>
        <Card {...ARTICLE_MINIMAL} />
      </div>
    </div>
  ),
};


/** Footer date label (ST-275): PUB and UPD follow the archive sort, and no label leaves a bare date. */
export const DateLabels: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', maxWidth: '1100px' }}>
      <Card {...ARTICLE_MINIMAL} date="2026-01-01T00:00:00Z" dateLabel="PUB" />
      <Card {...ARTICLE_MINIMAL} date="2026-11-28T00:00:00Z" dateLabel="UPD" />
      <Card {...ARTICLE_MINIMAL} date="2026-11-28T00:00:00Z" />
    </div>
  ),
};

/** Header status badge (no folio): a Chip badge with a dot for every status, including the project lifecycle ones (#398). */
export const HeaderStatus: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', maxWidth: '1100px' }}>
      {['draft', 'developing', 'archived', 'validated'].map((s) => (
        <Card key={s} title={`Status ${s}`} status={s as any} />
      ))}
    </div>
  ),
};

/**
 * thumbnailLabel: a short text over the thumbnail, drawn by MediaLabel (#482). In a card it is
 * decorative: no detail, not focusable, and clicks reach the card link. The listing rail is narrow, so it reads `short`.
 */
export const ThumbnailLabel: Story = {
  name: 'Thumbnail label',
  parameters: { layout: 'padded' },
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div style={{ maxWidth: '360px' }}>
        <Card title="A card with a labelled thumbnail" thumbnailUrl={THUMB_16_9} thumbnailAlt="Sample" thumbnailLabel={THUMB_LABEL} />
      </div>
      <div style={{ maxWidth: '560px' }}>
        <Card variant="listing" title="A listing card with a labelled thumbnail" thumbnailUrl={THUMB_16_9} thumbnailAlt="Sample" thumbnailLabel={THUMB_LABEL} />
      </div>
    </div>
  ),
};

// #353: the file's one Chromatic snapshot: the composite, the date labels, the header status badges and the thumbnail label.
export const Snapshot = snapshotStory(meta, { Composite, DateLabels, HeaderStatus, ThumbnailLabel })

// ─── Contract ─────────────────────────────────────────────────────────────────

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Card" contract={cardContract}></ContractPage>,
};
