import type { Meta, StoryObj } from '@storybook/react'
import Divider from './Divider'

import { ContractPage, snapshotStory } from '@sugartown/storybook-docs'
import dividerContract from './Divider.contract.md?raw'
const meta: Meta<typeof Divider> = {
  title: 'Components/Divider',
  component: Divider,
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
type Story = StoryObj<typeof Divider>

export const Default: Story = {
  args: { value: { style: 'default' } },
}

export const Subtle: Story = {
  args: { value: { style: 'subtle' } },
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Subtle })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Divider" contract={dividerContract} />,
};
