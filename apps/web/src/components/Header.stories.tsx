/**
 * Header stories — site header with logo, desktop nav, CTA, theme toggle,
 * and mobile hamburger trigger.
 *
 * Uses MemoryRouter (for Link/NavLink), urlFor (mocked via vite alias),
 * and fixture siteSettings data.
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';
import { example, examples, snapshotStory } from '@sugartown/storybook-docs';
import { SITE_SETTINGS, MOCK_LOGO } from './__fixtures__/siteSettings';

const withRouter = (Story: React.ComponentType) => (
  <MemoryRouter>
    <Story />
  </MemoryRouter>
);

const meta: Meta<typeof Header> = {
  title: 'Regions/Header',
  component: Header,
  tags: ['autodocs'],
  decorators: [withRouter],
  argTypes: {
    siteSettings: examples({
      'Every part': SITE_SETTINGS,
      'No preheader': { ...SITE_SETTINGS, preheader: undefined },
      'No CTA': { ...SITE_SETTINGS, headerCta: undefined },
      Minimal: { siteLogo: MOCK_LOGO, siteTitle: 'Sugartown Digital', primaryNav: { items: [] } },
    }, 'Site config: siteLogo, siteTitle, primaryNav, headerCta, preheader, footerColumns, socialLinks, copyrightText'),
  },
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof Header>;

/** Default, one header driven by the Controls: `siteSettings` picks which parts are present. */
export const Default: Story = { args: { siteSettings: example('Every part') } };

/** No preheader: the header starts at the logo row. */
export const NoPreheader: Story = { name: 'No preheader', args: { siteSettings: example('No preheader') } };

/** No CTA: the theme toggle ends the row. */
export const NoCta: Story = { name: 'No CTA', args: { siteSettings: example('No CTA') } };

/** Minimal: logo and theme toggle, with no menu items. */
export const Minimal: Story = { args: { siteSettings: example('Minimal') } };

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, NoPreheader, NoCta, Minimal });
