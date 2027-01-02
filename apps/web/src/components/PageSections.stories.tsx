import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import PageSections from './PageSections';
import { example, examples, noControl } from '@sugartown/storybook-docs';
import { simpleParagraph, richContent, bodyWithCitation } from './__fixtures__/portableText';

// ─── Shared section fixtures — reused individually and in the combined Snapshot ──

/** Mirrors Regions/Hero's Default (full width) story — see Hero.stories.tsx buildSection(). */
const HERO_SECTION = {
  _type: 'heroSection',
  _key: 'hero-1',
  eyebrow: 'Platform',
  heading: 'Built as infrastructure.',
  subheading: 'A governed monorepo: versioned releases, enforced boundaries, a portable design system.',
  backgroundImage: {
    asset: { _id: 'image-hero-platform-mock' },
    hotspot: { x: 0.5, y: 0.4 },
    alt: 'Vercel Production and Preview deployments dashboard',
  },
  imageTreatment: { type: 'duotone-extreme', panel: true },
  imageWidth: 'full-width',
  showStatRail: false,
  showMetaFinePrint: true,
  _meta: { date: '2024-03-01' },
  ctas: [{ _key: 'cta-1', label: 'View the platform', url: '/platform', style: 'secondary', openInNewTab: false }],
};

const TEXT_SECTION = {
  _type: 'textSection',
  _key: 'ts-1',
  heading: 'About Our Approach',
  content: richContent,
};

/** "Subtle Centered" block style — a short recessive linked line, e.g. below a diagram. */
const TEXT_SECTION_SUBTLE_CENTER = {
  _type: 'textSection',
  _key: 'ts-2',
  content: [
    {
      _type: 'block',
      _key: 'sc1',
      style: 'subtleCentered',
      markDefs: [{ _type: 'link', _key: 'sclink', type: 'external', href: '/platform/governance' }],
      children: [
        { _type: 'span', _key: 'scs1', text: 'Governance', marks: ['sclink'] },
        { _type: 'span', _key: 'scs2', text: ' · CHANGELOG', marks: [] },
      ],
    },
  ],
};

/** Real render shape (post-GROQ): heading + description (plain text) + buttons[] {text, url, style, openInNewTab}. */
const CTA_SECTION = {
  _type: 'ctaSection',
  _key: 'cta-2',
  heading: 'Ready to get started?',
  description: "Let's talk about your next platform migration or design system build.",
  buttons: [
    { text: 'Get in touch', url: '/contact', style: 'primary', openInNewTab: false },
    { text: 'View case studies', url: '/case-studies', style: 'secondary', openInNewTab: false },
  ],
};

const CALLOUT_SECTION = {
  _type: 'calloutSection',
  _key: 'co-1',
  variant: 'info',
  title: 'A note on content strategy',
  body: simpleParagraph,
};

const ACCORDION_SECTION = {
  _type: 'accordionSection',
  _key: 'acc-1',
  heading: 'Frequently Asked Questions',
  items: [
    { _key: 'faq-1', title: 'What is a headless CMS?', content: simpleParagraph },
    { _key: 'faq-2', title: 'How does structured content differ from HTML?', content: simpleParagraph },
    { _key: 'faq-3', title: 'What are design tokens?', content: simpleParagraph },
  ],
};

const STAT_CARD_SECTION = {
  _type: 'cardSection',
  _key: 'sts-1',
  label: 'Outcomes',
  items: [
    { _key: 'i1', metric: 'Accessibility score', valueAfter: '98', valueBefore: '71', evidenceType: 'Measured' },
    { _key: 'i2', metric: 'Page weight', valueAfter: '−42%', evidenceType: 'Measured' },
    { _key: 'i3', metric: 'Deploy time', valueAfter: '4 min', valueBefore: '18 min', evidenceType: 'Observed' },
    { _key: 'i4', metric: 'Lighthouse score', valueAfter: '100', valueBefore: '84', evidenceType: 'Measured' },
  ],
};

const MERMAID_SECTION = {
  _type: 'mermaidSection',
  _key: 'md-1',
  code: 'flowchart LR\n  A[Token] --> B[Component]\n  B --> C[Page]',
};

const EMBED_SECTIONS = [
  {
    _type: 'embedSection',
    _key: 'em-1',
    url: 'https://vimeo.com/797158317/274b24852f',
    title: 'Website redesign',
    caption: 'A video with a still image, 16:9',
    ratio: '16/9',
    stillImage: { asset: { _id: 'image-hero-platform-mock' } },
  },
  {
    _type: 'embedSection',
    _key: 'em-2',
    url: 'https://lucid.app/documents/embedded/e20338a5-bf77-4457-92d7-94ba6a961a43',
    title: 'Customer journey map',
    caption: 'A board with no still image, 4:3',
    ratio: '4/3',
  },
];

/** Mirrors Patterns/CardBuilder's "Grid · Full Options" story. */
const CARD_BUILDER_SECTION = {
  _type: 'cardBuilderSection',
  _key: 'cbs-1',
  layout: 'grid',
  heading: 'Card Builder',
  cards: [
    {
      _key: 'card-1',
      eyebrow: 'EYEBROW',
      title: 'Card Heading',
      subtitle: 'Subtitle',
      titleLink: {
        type: 'external',
        externalUrl: 'https://www.sanity.io/docs/content-modelling',
      },
      body: bodyWithCitation,
      citations: [
        {
          _key: 'cit-1',
          index: 1,
          text: 'Source:',
          link: { type: 'external', externalUrl: 'https://docs.anthropic.com' },
          linkLabel: 'Anthropic Documentation',
        },
      ],
      tags: [
        { title: 'Design Systems', slug: 'design-systems' },
        { title: 'Design Tokens', slug: 'design-tokens' },
        { title: 'process insight', slug: 'process-insight' },
      ],
    },
    {
      _key: 'card-2',
      eyebrow: 'EYEBROW',
      title: 'Card Heading 2',
      subtitle: 'Subtitle',
      body: bodyWithCitation,
      citations: [
        {
          _key: 'cit-1',
          index: 1,
          text: 'Source:',
          link: { type: 'external', externalUrl: 'https://docs.anthropic.com' },
          linkLabel: 'Anthropic Documentation',
        },
      ],
      tags: [{ title: 'Post Mortem', slug: 'post-mortem' }],
      tools: [
        { title: 'Claude Code', slug: 'claude-code' },
        { title: 'Sanity', slug: 'sanity' },
      ],
    },
  ],
};

// A real Sanity CDN asset, so urlFor() resolves.
const GALLERY_ASSET = { _type: 'reference' as const, _ref: 'image-d25c51b4126def2a72be61213f4fe69a909151fd-6000x4500-jpg' };
const GALLERY_IMAGES = [
  { _key: 'img-1', asset: GALLERY_ASSET, alt: 'Platform architecture diagram', caption: 'Token layer overview' },
  { _key: 'img-2', asset: GALLERY_ASSET, alt: 'Component grid layout', caption: 'Component registry' },
  { _key: 'img-3', asset: GALLERY_ASSET, alt: 'Design system token map' },
];

const IMAGE_GALLERY_SECTIONS = [
  {
    _type: 'imageGallery',
    _key: 'ig-1',
    heading: 'Grid',
    layout: 'grid',
    // #208: the linked image opens the lightbox like the others and shows its Read link there.
    images: GALLERY_IMAGES.map((img, i) => (i === 1 ? { ...img, link: { url: 'https://example.com/post', openInNewTab: true } } : img)),
  },
  {
    _type: 'imageGallery',
    _key: 'ig-2',
    heading: 'Carousel',
    layout: 'carousel',
    // ST-201: linked peek slides (click advances, no new tab), a credit, and a long caption
    // exercise controls and caption legibility.
    images: [
      { ...GALLERY_IMAGES[0], credit: 'AI-generated illustration' },
      { ...GALLERY_IMAGES[1], caption: 'A longer caption that wraps onto a second line so the caption bar contrast and clamp are visible over a busy image', link: { url: 'https://example.com/post', openInNewTab: true } },
      { ...GALLERY_IMAGES[2], caption: 'Linked, same tab', link: { url: '/articles', openInNewTab: false } },
    ],
  },
  { _type: 'imageGallery', _key: 'ig-3', heading: 'Single image', layout: 'grid', images: [GALLERY_IMAGES[0]] },
];

const CITED_BLOCK_SECTIONS = [
  { _type: 'citedBlock', _key: 'cb-1', heading: 'Heading and body', body: simpleParagraph },
  {
    _type: 'citedBlock',
    _key: 'cb-2',
    heading: 'With references',
    body: simpleParagraph,
    references: [
      { _id: 'ref-1', _type: 'article', slug: 'token-driven-design', title: 'Token-Driven Design Systems' },
      { _id: 'ref-2', _type: 'node', slug: 'content-graph', title: 'The Content Graph Approach' },
    ],
  },
  { _type: 'citedBlock', _key: 'cb-3', body: simpleParagraph },
];

const meta: Meta<typeof PageSections> = {
  title: 'Patterns/PageSections',
  component: PageSections,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  tags: ['autodocs'],
  argTypes: {
    sections: examples({
      'Text and call to action': [TEXT_SECTION, CTA_SECTION],
      Hero: [HERO_SECTION],
      Text: [TEXT_SECTION],
      'Text, subtle and centred': [TEXT_SECTION_SUBTLE_CENTER],
      'Call to action': [CTA_SECTION],
      Callout: [CALLOUT_SECTION],
      Accordion: [ACCORDION_SECTION],
      'Stat tiles': [STAT_CARD_SECTION],
      Mermaid: [MERMAID_SECTION],
      'Video and board': EMBED_SECTIONS,
      'Card builder': [CARD_BUILDER_SECTION],
      'Image galleries': IMAGE_GALLERY_SECTIONS,
      'Cited blocks': CITED_BLOCK_SECTIONS,
    }, 'The sections to draw, in order'),
    context: { control: { type: 'inline-radio' }, options: ['full', 'detail'], description: '`full` gives each section its own spacing; `detail` lets the text column set it' },
    docMeta: noControl('The page document, read by a hero that shows its date or stats'),
  },
};

export default meta;
type Story = StoryObj<typeof PageSections>;

// ─── Stories — one per named section type ──────────────────────────────────

/** Default, two sections driven by the Controls: `sections` picks the kinds, `context` the spacing. */
export const Default: Story = { args: { sections: example('Text and call to action'), context: 'detail' } };

/** Hero section: full-width duotone treatment with the stat rail off. */
export const HeroSectionStory: Story = {
  name: 'Hero Section',
  parameters: { layout: 'fullscreen' },
  args: {
    sections: example('Hero'),
    context: 'full',
  },
};

/** Text section with heading — optional section label above RichText prose. */
export const TextSection: Story = {
  args: {
    sections: example('Text'),
    context: 'detail',
  },
};

/** Text section, subtle tone + centered — a short recessive linked line, e.g. below a diagram. */
export const TextSectionSubtleCenter: Story = {
  args: {
    sections: example('Text, subtle and centred'),
    context: 'detail',
  },
};

/** CTA section — heading, description, and a 2-button group (primary + secondary). */
export const CtaSection: Story = {
  args: {
    sections: example('Call to action'),
    context: 'detail',
  },
};

/** Callout section — styled callout block. */
export const CalloutSection: Story = {
  args: {
    sections: example('Callout'),
    context: 'detail',
  },
};

/** Accordion section — collapsible FAQ-style items. */
export const AccordionSection: Story = {
  args: {
    sections: example('Accordion'),
    context: 'detail',
  },
};

/** Stat tile section — metric grid with bg-through-gap hairline dividers. */
export const StatTileSection: Story = {
  args: {
    sections: example('Stat tiles'),
    context: 'detail',
  },
};

/** Mermaid section — flowchart diagram rendered client-side. */
export const MermaidSection: Story = {
  parameters: { chromatic: { delay: 2000 } },
  args: {
    sections: example('Mermaid'),
    context: 'detail',
  },
};

/** Embed section: a video with a still image, and a board with its title. Nothing loads from the other site until the button is pressed. */
export const EmbedSection: Story = {
  args: {
    sections: example('Video and board'),
    context: 'detail',
  },
};

/** Card Builder section — grid layout, full card options (eyebrow, subtitle, linked title, citation, tags, tools). */
export const CardBuilderSectionStory: Story = {
  name: 'Card Builder Section',
  args: {
    sections: example('Card builder'),
    context: 'detail',
  },
};

/** Image gallery section: a grid with a linked image, a carousel with credit, links and a long caption, and a single image. */
export const ImageGallerySection: Story = {
  args: {
    sections: example('Image galleries'),
    context: 'detail',
  },
};

/** Cited block section: heading and body, with references, and body only. */
export const CitedBlockSection: Story = {
  args: {
    sections: example('Cited blocks'),
    context: 'detail',
  },
};

// ─── Snapshot — one of each section type, for Chromatic VRT ────────────────

export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false, delay: 2000 }, layout: 'fullscreen' },
  args: {
    sections: [
      HERO_SECTION,
      TEXT_SECTION,
      CTA_SECTION,
      CALLOUT_SECTION,
      ACCORDION_SECTION,
      STAT_CARD_SECTION,
      MERMAID_SECTION,
      ...EMBED_SECTIONS,
      CARD_BUILDER_SECTION,
      ...IMAGE_GALLERY_SECTIONS,
      ...CITED_BLOCK_SECTIONS,
    ],
    context: 'full',
  },
};
