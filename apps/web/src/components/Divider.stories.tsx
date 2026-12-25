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
      description: "Styles: `'default'` (full strength) or `'subtle'` (40% opacity).",
    },
    color: { control: 'inline-radio', options: ['pink', 'grey'] },
    spacing: { control: 'inline-radio', options: ['section', 'none'] },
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

export const Grey: Story = {
  args: { value: { style: 'default' }, color: 'grey' },
}

export const GreySubtle: Story = {
  args: { value: { style: 'subtle' }, color: 'grey' },
}

/** `spacing="none"`: the parent sets the gap, as in the menu Drawer. */
export const NoSpacing: Story = {
  args: { value: { style: 'subtle' }, color: 'grey', spacing: 'none' },
  render: (args) => (
    <div style={{ width: 280 }}>
      <p style={{ margin: 0, padding: '14px 0' }}>Library</p>
      <Divider {...args} />
      <p style={{ margin: 0, padding: '14px 0' }}>Platform</p>
    </div>
  ),
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Subtle, Grey, GreySubtle, NoSpacing })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Divider" contract={dividerContract} />,
};
