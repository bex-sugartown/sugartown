import type { Meta, StoryObj } from '@storybook/react';
import ContentBlock from './ContentBlock';
import { simpleParagraph, richContent, contentWithLink } from './__fixtures__/portableText';

import { snapshotStory } from '@sugartown/storybook-docs'
// @deprecated — use RichText (Patterns/RichText) instead.
const meta: Meta<typeof ContentBlock> = {
  title: 'Legacy/ContentBlock',
  component: ContentBlock,
};

export default meta;
type Story = StoryObj<typeof ContentBlock>;

/** Simple paragraph with inline code. */
export const SimpleParagraph: Story = {
  args: {
    content: simpleParagraph,
  },
};

/** Rich content — headings, bold, multiple paragraphs. */
export const RichContent: Story = {
  args: {
    content: richContent,
  },
};

/** Content with an inline link. */
export const WithLink: Story = {
  args: {
    content: contentWithLink,
  },
};

/** Empty content — renders nothing. */
export const Empty: Story = {
  args: {
    content: [],
  },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { SimpleParagraph, RichContent, WithLink, Empty })
