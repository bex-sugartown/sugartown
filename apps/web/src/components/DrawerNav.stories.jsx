import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import DrawerNav from './DrawerNav'
import ThemeToggle from './ThemeToggle'
import { Button } from '../design-system'
import { NAV_ITEMS, HEADER_CTA, FOOTER_COLUMNS, SOCIAL_LINKS } from './__fixtures__/siteSettings'
import { fn } from 'storybook/test'
import { example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs'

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
  parameters: { layout: 'padded' },
  decorators: [withRouter],
  args: { onClose: fn() },
  argTypes: {
    items: examples({ 'With submenus': NAV_ITEMS, 'Links only': NAV_ITEMS.filter((item) => !item.children?.length) }, 'The menu items. An item with children opens as an accordion'),
    cta: examples({ Button: <Button variant="primary" href={HEADER_CTA.url}>{HEADER_CTA.label}</Button>, None: undefined }, 'Slot for one button below the menu'),
    themeToggle: examples({ 'Theme toggle': <ThemeToggle />, None: undefined }, 'Slot for the theme toggle, beside the button'),
    footerColumns: examples({ 'Footer columns': FOOTER_COLUMNS, None: undefined }, 'Link columns below the menu'),
    socialLinks: examples({ 'Social links': SOCIAL_LINKS, None: undefined }, 'Social icons'),
    onClose: noControl('Called when a link is followed, so the drawer can close'),
    siteTitle: { control: 'text', description: 'The site name, in the copyright line.' },
    copyrightText: { control: 'text', description: 'The text after the year and site name. Empty hides the whole line.' },
  },
}
export default meta

/** Default, one menu driven by the Controls: add the button, theme toggle, footer columns and social links. */
export const Default = { args: { items: example('With submenus'), siteTitle: 'Sugartown Digital' } }

/** Every part, with /platform as the current route (active item). */
export const Full = {
  name: 'Every part',
  args: {
    items: example('With submenus'),
    cta: example('Button'),
    themeToggle: example('Theme toggle'),
    footerColumns: example('Footer columns'),
    socialLinks: example('Social links'),
    copyrightText: 'All rights reserved.',
    siteTitle: 'Sugartown Digital',
  },
}

export const Snapshot = snapshotStory(meta, { Default, Full })
