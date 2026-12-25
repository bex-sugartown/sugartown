/**
 * ContentCard stories: the site's one card pattern (#472), fed by the two adapters in lib/cardModel.
 * Uses MemoryRouter because the cards hold router links.
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { snapshotStory } from '@sugartown/storybook-docs';
import ContentCard from './ContentCard';
import { fromContentItem, fromBuilderItem } from '../lib/cardModel';
import { bodyWithCitation } from './__fixtures__/portableText';

const withRouter = (Story: React.ComponentType) => (
  <MemoryRouter>
    <Story />
  </MemoryRouter>
);

const meta: Meta<typeof ContentCard> = {
  title: 'Patterns/ContentCard',
  component: ContentCard,
  tags: ['autodocs'],
  decorators: [withRouter],
  argTypes: {
    variant: { control: { type: 'select' }, options: ['default', 'listing'] },
    density: { control: 'inline-radio', options: ['default', 'compact'], description: 'Passed to Card (Card.tsx density)' },
    card: { control: false, description: 'The card model, from fromContentItem or fromBuilderItem (lib/cardModel.jsx)' },
  },
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof ContentCard>;

// ─── Fixture data ────────────────────────────────────────────────────────────

const NODE_ITEM = {
  _id: 'node-001',
  _type: 'node',
  title: 'Prompt Engineering for Structured Output',
  slug: 'prompt-engineering-structured-output',
  excerpt: 'A reflection on using Claude to generate structured content from freeform instructions.',
  status: 'evergreen',
  // aiTool removed — deprecated (SUG-48), tools[] taxonomy is canonical
  publishedAt: '2026-03-15',
  projects: [
    { _id: 'proj-001', name: 'Sugartown Digital', slug: 'sugartown-digital', projectId: 'PROJ-001', colorHex: '#FF247D' },
  ],
  categories: [
    { _id: 'cat-001', name: 'AI Collaboration', slug: 'ai-collaboration', colorHex: '#FF247D' },
  ],
  tags: [
    { _id: 'tag-001', name: 'prompt engineering', slug: 'prompt-engineering' },
    { _id: 'tag-002', name: 'LLM workflows', slug: 'llm-workflows' },
    { _id: 'tag-003', name: 'context engineering', slug: 'context-engineering' },
  ],
  tools: [
    { _id: 'tool-001', name: 'Claude Code', slug: 'claude-code' },
    { _id: 'tool-002', name: 'Sanity', slug: 'sanity' },
  ],
};

const ARTICLE_ITEM = {
  _id: 'article-001',
  _type: 'article',
  title: 'Why Headless CMS Architecture Wins for Content Teams',
  slug: 'headless-cms-architecture',
  excerpt: 'A deep dive into the benefits of decoupled content infrastructure.',
  publishedAt: '2026-02-20',
  categories: [
    { _id: 'cat-002', name: 'Content Architecture', slug: 'content-architecture' },
  ],
  tags: [
    { _id: 'tag-004', name: 'headless cms', slug: 'headless-cms' },
    { _id: 'tag-005', name: 'composable', slug: 'composable' },
  ],
};

const CASE_STUDY_ITEM = {
  _id: 'cs-001',
  _type: 'caseStudy',
  title: 'Enterprise Content Platform Migration',
  slug: 'enterprise-content-migration',
  excerpt: 'Migrating a global retailer from monolithic CMS to headless architecture.',
  publishedAt: '2023-08-10',
  heroImageUrl: 'https://cdn.sanity.io/images/poalmzla/production/d25c51b4126def2a72be61213f4fe69a909151fd-6000x4500.jpg?w=800&h=450&fit=crop',
  categories: [
    { _id: 'cat-003', name: 'Design Systems', slug: 'design-systems', colorHex: '#2BD4AA' },
  ],
  tools: [
    { _id: 'tool-003', name: 'AEM', slug: 'aem' },
    { _id: 'tool-004', name: 'Contentful', slug: 'contentful' },
  ],
  tags: [
    { _id: 'tag-006', name: 'digital transformation', slug: 'digital-transformation' },
  ],
};

const IMAGE = {
  asset: { url: 'https://cdn.sanity.io/images/poalmzla/production/d25c51b4126def2a72be61213f4fe69a909151fd-6000x4500.jpg?w=600&q=85' },
  alt: 'Office interior with retro computers',
};

const BUILDER_ITEM = {
  eyebrow: 'Platform',
  title: 'This site ships versions.',
  subtitle: 'How this site is actually built.',
  body: bodyWithCitation,
  image: IMAGE,
  overlay: { type: 'duotone-standard' },
  tools: [{ title: 'Sanity', slug: { current: 'sanity' } }],
  tags: [{ title: 'Design Tokens', slug: { current: 'design-tokens' } }],
  citations: [
    { index: 1, text: 'Source:', link: { type: 'external', externalUrl: 'https://docs.anthropic.com' }, linkLabel: 'Anthropic Documentation' },
  ],
};

const MANY_TAGS = { ...NODE_ITEM, tags: ['one', 'two', 'three', 'four', 'five'].map((name) => ({ name, slug: name })) };

const width = (maxWidth: string) => (Story: React.ComponentType) => <div style={{ maxWidth }}><Story /></div>;

// ─── Stories ─────────────────────────────────────────────────────────────────

/** Default, one library card driven by the Controls: try `variant` and `density`. */
export const Default: Story = {
  decorators: [width('380px')],
  args: { card: fromContentItem(ARTICLE_ITEM), variant: 'default', density: 'default' },
};

/** Node, with a status badge, a project in the eyebrow and both chip rows. */
export const Node: Story = {
  decorators: [width('380px')],
  args: { card: fromContentItem(NODE_ITEM) },
};

/** Case study, with an image and no status. */
export const CaseStudy: Story = {
  name: 'Case Study',
  decorators: [width('380px')],
  args: { card: fromContentItem(CASE_STUDY_ITEM) },
};

/** More than three tags: the row stops at three and counts the rest. */
export const ChipLimit: Story = {
  name: 'Chip limit',
  decorators: [width('380px')],
  args: { card: fromContentItem(MANY_TAGS) },
};

/** Draft status: a hollow dot. Seen in preview mode only. */
export const Draft: Story = {
  decorators: [width('380px')],
  args: { card: { ...fromContentItem(NODE_ITEM), status: 'draft' } },
};

/** Compact density, with no image or excerpt, as in a narrow rail. */
export const Compact: Story = {
  decorators: [width('230px')],
  args: { card: fromContentItem(NODE_ITEM, { showHeroImage: false, showExcerpt: false }), density: 'compact' },
};

/** Builder card, with an image overlay, body text, chips and a citation under one full-width line. */
export const Builder: Story = {
  decorators: [width('380px')],
  args: { card: fromBuilderItem(BUILDER_ITEM) },
};

/** Listing variant, a builder card and a library card with the image at the left. */
export const Listing: Story = {
  decorators: [width('720px')],
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <ContentCard card={fromBuilderItem(BUILDER_ITEM)} variant="listing" />
      <ContentCard card={fromContentItem(CASE_STUDY_ITEM, { maxChips: Infinity })} variant="listing" />
    </div>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Node, CaseStudy, ChipLimit, Draft, Compact, Builder, Listing })
