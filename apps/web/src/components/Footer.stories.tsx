/**
 * Footer stories — site footer with brand zone (logo + tagline + social),
 * nav columns, utility row, and colophon strip (version / toolchain / license / build date).
 *
 * SUG-65 — Footer Reset
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import Footer from './Footer';
import { example, examples, snapshotStory } from '@sugartown/storybook-docs';
import { SITE_SETTINGS, MOCK_LOGO } from './__fixtures__/siteSettings';

const withRouter = (Story: React.ComponentType) => (
  <MemoryRouter>
    <Story />
  </MemoryRouter>
);

const meta: Meta<typeof Footer> = {
  title: 'Regions/Footer',
  component: Footer,
  tags: ['autodocs'],
  decorators: [withRouter],
  argTypes: {
    siteSettings: examples({
      'Every part': SITE_SETTINGS,
      'License link': { ...SITE_SETTINGS, licenseUrl: 'https://creativecommons.org/licenses/by-nc/4.0/' },
      'No toolchain': { ...SITE_SETTINGS, footerToolchain: [] },
      'No social links': { ...SITE_SETTINGS, socialLinks: [] },
      Minimal: { siteLogo: MOCK_LOGO, siteTitle: 'Sugartown Digital', copyrightText: 'All rights reserved.' },
    }, 'The site settings the footer draws: logo, title, tagline, columns, social links, copyright, license and toolchain'),
  },
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof Footer>;

/** Default, one footer driven by the Controls: `siteSettings` picks which parts are present. */
export const Default: Story = { args: { siteSettings: example('Every part') } };

/** License link: the license label is a link when a license URL is set. */
export const WithLicenseLink: Story = { name: 'License link', args: { siteSettings: example('License link') } };

/** No toolchain: the built date moves to the first colophon row. */
export const NoToolchain: Story = { name: 'No toolchain', args: { siteSettings: example('No toolchain') } };

/** No social links: the icon strip is absent from the brand zone. */
export const NoSocial: Story = { name: 'No social links', args: { siteSettings: example('No social links') } };

/** Minimal: logo and copyright, with no columns, social links or colophon. */
export const Minimal: Story = { args: { siteSettings: example('Minimal') } };

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, WithLicenseLink, NoToolchain, NoSocial, Minimal });
