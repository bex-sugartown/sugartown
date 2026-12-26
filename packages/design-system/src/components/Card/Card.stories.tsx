/**
 * Card stories (#472). Card is a frame, so these show the frame and its slots with short sample
 * content. Real library and builder cards are in Patterns/ContentCard.
 */

import React from 'react';
import { ContractPage, noControl, snapshotStory } from '@sugartown/storybook-docs';
import type { Meta, StoryObj } from '@storybook/react';
import { Card } from './Card';
import { Chip } from '../Chip/Chip';
import { MediaLabel } from '../MediaLabel';
import cardContract from './Card.contract.md?raw';

const IMAGE_URL = 'https://cdn.sanity.io/images/poalmzla/production/d25c51b4126def2a72be61213f4fe69a909151fd-6000x4500.jpg?w=480&h=270&fit=crop';

// ─── Slot samples ─────────────────────────────────────────────────────────────

const IMAGE = <img src={IMAGE_URL} alt="Office with retro computers" />;
const IMAGE_WITH_LABEL = (
  <>
    {IMAGE}
    <MediaLabel frame short="AI" full="AI-generated" ariaLabel="AI-generated image" interactive={false} />
  </>
);
const BADGE = <Chip variant="badge" color="pink" size="sm" aria-label="Status: validated">validated</Chip>;
const CHIPS = (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--st-space-2)' }}>
    <Chip variant="tag" label="Design Tokens" size="sm" />
    <Chip variant="tag" label="CSS" size="sm" />
  </div>
);
const FOOTER = <span style={{ fontSize: 'var(--st-font-size-xs)', color: 'var(--st-color-text-secondary)' }}>Footer slot</span>;

const TITLE = 'Building a Token-Driven Design System for a Live Product';
const EXCERPT = 'How a three-tier token architecture came out of a WordPress theme and shipped with Storybook alongside the production code.';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'listing'] },
    density: { control: 'inline-radio', options: ['default', 'compact'] },
    title: { control: 'text' },
    href: { control: 'text' },
    eyebrow: { control: 'text' },
    showFolio: { control: 'boolean' },
    excerpt: { control: 'text' },
    badge: { control: 'select', options: ['none', 'status'], mapping: { none: undefined, status: BADGE } },
    media: { control: 'select', options: ['none', 'image', 'image with label'], mapping: { none: undefined, image: IMAGE, 'image with label': IMAGE_WITH_LABEL } },
    children: { control: 'select', options: ['none', 'chips'], mapping: { none: undefined, chips: CHIPS } },
    footer: { control: 'select', options: ['none', 'text'], mapping: { none: undefined, text: FOOTER } },
    className: noControl('Extra class on the outermost element.'),
  },
};

export default meta;
type Story = StoryObj<typeof Card>;

function Case({ label, width = 360, children }: { label: string; width?: number; children: React.ReactNode }) {
  return (
    <div style={{ width, maxWidth: '100%' }}>
      <p style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>{label}</p>
      {children}
    </div>
  );
}

const wrap: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '1.5rem' };

/** Default, one card driven by the Controls: try `variant`, `media`, `badge`, `footer` and `showFolio`. */
export const Default: Story = {
  parameters: { layout: 'centered' },
  args: { title: TITLE, eyebrow: 'Case Study', excerpt: EXCERPT, href: '/case-studies/token-driven-design-system' },
};

/** Default variant, media above the text: each slot filled, the folio strip, compact density and an external link. */
export const DefaultVariant: Story = {
  name: 'Default variant',
  render: () => (
    <div style={wrap}>
      <Case label="Title only"><Card title={TITLE} /></Case>
      <Case label="Eyebrow, badge and excerpt"><Card title="Token architecture" eyebrow="Case Study" badge={BADGE} excerpt={EXCERPT} /></Case>
      <Case label="Main and footer slots"><Card title={TITLE} href="/a" excerpt={EXCERPT} footer={FOOTER}>{CHIPS}</Card></Case>
      <Case label="Media slot"><Card title={TITLE} media={IMAGE} excerpt={EXCERPT} /></Case>
      <Case label="Media slot with a label"><Card title={TITLE} media={IMAGE_WITH_LABEL} excerpt={EXCERPT} /></Case>
      <Case label="Folio strip"><Card title={TITLE} showFolio eyebrow="Case Study" badge={BADGE} excerpt={EXCERPT} footer={FOOTER}>{CHIPS}</Card></Case>
      <Case label="Compact" width={230}><Card title={TITLE} density="compact" showFolio eyebrow="Node" badge={BADGE} footer={FOOTER}>{CHIPS}</Card></Case>
      <Case label="Folio strip, status with no room beside the type" width={220}><Card title={TITLE} showFolio eyebrow="Knowledge Node" badge={<Chip variant="badge" color="pink" size="sm">operationalized</Chip>} /></Case>
      <Case label="External link, opens in a new tab"><Card title={TITLE} href="https://example.com/case-study" excerpt={EXCERPT} /></Case>
    </div>
  ),
};

/** Listing variant, media at the left of the text: without media, with it, with a label, and with a footer. */
export const Listing: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <Case label="Text only" width={640}><Card variant="listing" title={TITLE} excerpt={EXCERPT} href="/a" /></Case>
      <Case label="Media slot" width={640}><Card variant="listing" title={TITLE} media={IMAGE} excerpt={EXCERPT}>{CHIPS}</Card></Case>
      <Case label="Media slot with a label" width={640}><Card variant="listing" title={TITLE} media={IMAGE_WITH_LABEL} excerpt={EXCERPT} /></Case>
      <Case label="Footer slot: the line runs from the media to the card edge" width={640}>
        <Card variant="listing" title={TITLE} media={IMAGE} excerpt={EXCERPT} footer={FOOTER} />
      </Case>
    </div>
  ),
};

// #353: the file's one Chromatic snapshot.
export const Snapshot = snapshotStory(meta, { Default, DefaultVariant, Listing })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Card" contract={cardContract}></ContractPage>,
};
