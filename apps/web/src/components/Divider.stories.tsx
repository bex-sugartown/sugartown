import type { Meta, StoryObj } from '@storybook/react'
import { DividerBlock } from './portableTextComponents'

import { snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof DividerBlock> = {
  title: 'Components/Divider',
  component: DividerBlock,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    value: {
      control: 'select',
      options: ['default', 'subtle'],
      mapping: {
        default: { style: 'default' },
        subtle:  { style: 'subtle' },
      },
      description: "Styles: `'default'` (standard pink-tinted rule) or `'subtle'` (reduced opacity).",
    },
  },
}

export default meta
type Story = StoryObj<typeof DividerBlock>

export const Default: Story = {
  args: { value: { style: 'default' } },
}

export const Subtle: Story = {
  args: { value: { style: 'subtle' } },
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Subtle })
