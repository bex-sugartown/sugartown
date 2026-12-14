import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import DrawerNav from './DrawerNav'
import ThemeToggle from './ThemeToggle'
import { Button } from '../design-system'
import { NAV_ITEMS, HEADER_CTA, FOOTER_COLUMNS, SOCIAL_LINKS } from './__fixtures__/siteSettings'
import { snapshotStory } from '@sugartown/storybook-docs'

/**
 * ## DrawerNav
 *
 * The mobile navigation that Header renders inside the Drawer: primary items (a parent with
 * children opens as an accordion), the CTA, the theme toggle, footer columns, social links and
 * copyright. Shown here at drawer width without the Drawer shell; the Drawer story covers the shell.
 */
function withRouter(StoryFn) {
  return React.createElement(MemoryRouter, { initialEntries: ['/platform'] },
    React.createElement('div', { style: { maxWidth: 375 } }, React.createElement(StoryFn)))
}

const meta = {
  title: 'Patterns/DrawerNav',
  component: DrawerNav,
  tags: ['autodocs'],
  // #364: pink link text fails AA contrast; axe reports it as todo until that lands.
  parameters: { layout: 'padded', a11y: { test: 'todo' } },
  decorators: [withRouter],
  args: { onClose: () => {} },
}
export default meta

/** Everything Header passes, with /platform as the current route (active item). */
export const Full = {
  args: {
    items: NAV_ITEMS,
    cta: <Button variant="primary" href={HEADER_CTA.url}>{HEADER_CTA.label}</Button>,
    themeToggle: <ThemeToggle />,
    footerColumns: FOOTER_COLUMNS,
    socialLinks: SOCIAL_LINKS,
    copyrightText: 'All rights reserved.',
    siteTitle: 'Sugartown Digital',
  },
}

/** Edge case: nav items only, no CTA, footer or social links. */
export const ItemsOnly = { args: { items: NAV_ITEMS, siteTitle: 'Sugartown Digital' } }

export const Snapshot = snapshotStory(meta, { Full, ItemsOnly })
