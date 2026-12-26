/**
 * ContentNav stories: previous and next links at the foot of a page.
 */
import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs';
import ContentNav from './ContentNav';

const PREV = { title: 'Token-Driven Design Systems: From Theme to Architecture', slug: 'token-driven-design-systems' };
const NEXT = { title: 'The Great iCloud Divorce: A Tale of Two AIs', slug: 'icloud-divorce' };

const meta: Meta<typeof ContentNav> = {
  title: 'Patterns/ContentNav',
  component: ContentNav,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: { docType: 'article' },
  argTypes: {
    prev: examples({ 'Long title': PREV, 'Short title': { title: 'Tokens', slug: 'tokens' }, None: null }, 'The item published before this one: `{ title, slug }`, or null'),
    next: examples({ 'Long title': NEXT, 'Short title': { title: 'Chips', slug: 'chips' }, None: null }, 'The item published after this one: `{ title, slug }`, or null'),
    docType: noControl('The kind of page being linked to. It sets where the links go, not how they look'),
  },
};

export default meta;
type Story = StoryObj<typeof ContentNav>;

/** Default, one pair of links driven by the Controls: change `prev` and `next`, or set either to None. */
export const Default: Story = { args: { prev: example('Long title'), next: example('Long title') } };

/** Previous only: the link stays on the left. */
export const PrevOnly: Story = { args: { prev: example('Long title'), next: example('None') } };

/** Next only: the link stays on the right. */
export const NextOnly: Story = { args: { prev: example('None'), next: example('Long title') } };

/** Neither: nothing is drawn. */
export const Neither: Story = { args: { prev: example('None'), next: example('None') } };

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, PrevOnly, NextOnly, Neither });
