/**
 * Preheader stories — site-wide announcement banner.
 *
 * Uses the Link atom (needs MemoryRouter).
 * Supports date-based visibility and background colour variants.
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import Preheader from './Preheader';
import { example, examples, snapshotStory } from '@sugartown/storybook-docs'
const withRouter = (Story: React.ComponentType) => (
  <MemoryRouter>
    <Story />
  </MemoryRouter>
);

const LIVE = { publishAt: '2025-01-01T00:00:00Z', unpublishAt: '2030-12-31T23:59:59Z' };
const PREHEADERS = {
  'Pink with a link': { message: 'New: Knowledge Graph v2 is live', url: '/knowledge-graph', label: 'Explore', backgroundColor: 'pink', ...LIVE },
  'Green with a link': { message: 'Case study published: Enterprise CMS Migration', url: '/case-studies', label: 'Read more', backgroundColor: 'green', ...LIVE },
  'Message only': { message: 'Site under active development. Content is being migrated.', backgroundColor: 'pink', ...LIVE },
  Expired: { message: 'This should not be visible.', backgroundColor: 'pink', unpublishAt: '2020-01-01T00:00:00Z' },
};

const meta: Meta<typeof Preheader> = {
  title: 'Regions/Preheader',
  component: Preheader,
  tags: ['autodocs'],
  decorators: [withRouter],
  argTypes: {
    preheader: examples(PREHEADERS, 'Banner config: message, url, label, backgroundColor (pink|green), publishAt, unpublishAt, openInNewTab'),
  },
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof Preheader>;

/** Default, one pink banner driven by the Controls: `preheader` picks the colour, the link and the dates. */
export const Default: Story = { args: { preheader: example('Pink with a link') } };

/** Green: the second background colour. */
export const Green: Story = { args: { preheader: example('Green with a link') } };

/** Message only: text with no link. */
export const MessageOnly: Story = { name: 'Message only', args: { preheader: example('Message only') } };

/** Expired: nothing is drawn after the end date. */
export const Expired: Story = { args: { preheader: example('Expired') } };

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Green, MessageOnly, Expired });
