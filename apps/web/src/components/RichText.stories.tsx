/**
 * ## RichText
 *
 * Canonical PortableText prose renderer. Covers all text block types:
 * headings (H2–H4), normal paragraphs, blockquote, bold, italic, inline
 * code, links, unordered and ordered lists.
 *
 * Does NOT render images, tables, or citations — those are handled by
 * separate section-level renderers in PageSections.
 *
 * Replaces ContentBlock (deprecated). Used internally by TextSection.
 */

import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import type { Meta, StoryObj } from '@storybook/react'
import RichText from './RichText'
import {
  allTextOptions,
  simpleParagraph,
  richContent,
  contentWithLink,
} from './__fixtures__/portableText'

import { example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof RichText> = {
  title: 'Patterns/RichText',
  component: RichText,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    content: examples({ Paragraph: simpleParagraph, 'All text options': allTextOptions, Headings: richContent, Link: contentWithLink, Empty: [] }, 'The Portable Text blocks to draw'),
    components: noControl('Serializers that replace the built-in ones, by block or mark name'),
  },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div style={{ maxWidth: '680px', margin: '0 auto' }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof RichText>

/** Default, one paragraph with inline code, driven by the Controls: `content` picks the blocks. */
export const Default: Story = { args: { content: example('Paragraph') } }

/** All text options: H2 to H4, normal, bold, italic, inline code, link, blockquote and both kinds of list. */
export const AllTextOptions: Story = { name: 'All text options', args: { content: example('All text options') } }

/** Headings: paragraphs under H2 and H3. */
export const WithHeadings: Story = { args: { content: example('Headings') } }

/** Link: a paragraph with an inline external link. */
export const WithLink: Story = { args: { content: example('Link') } }

/** Empty: nothing is drawn. */
export const Empty: Story = { args: { content: example('Empty') } }

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, AllTextOptions, WithHeadings, WithLink, Empty })
