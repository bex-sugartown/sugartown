import React, { Fragment } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import Radio from './Radio'

const meta: Meta = {
  title: 'Components/Form/Radio',
  component: Radio,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Pink Moon radio button. Circular, focus-ring border + dot on checked. Group via shared `name` prop.',
      },
    },
  },
  // defaultChecked only applies on mount, so remount when the Control changes it.
  decorators: [(Story, ctx) => <Fragment key={String(ctx.args.defaultChecked)}><Story /></Fragment>],
  argTypes: {
    label: { control: 'text', description: 'Text beside the radio.' },
    id: { control: 'text' },
    name: { control: 'text', description: 'Radios sharing a name form a group.' },
    className: { control: 'text' },
    disabled: { control: 'boolean' },
    defaultChecked: { control: 'boolean', description: 'Checked at the start (uncontrolled).' },
  },
}
export default meta
type Story = StoryObj

/** Default, one Radio driven by the Controls: try the label, name, disabled and defaultChecked. */
export const Default: Story = {
  args: { label: 'Option A', name: 'demo' },
}

export const Checked: Story = {
  render: () => <Radio label="Selected" name="checked-demo" defaultChecked />,
}

export const Disabled: Story = {
  render: () => <Radio label="Disabled" name="disabled-demo" disabled />,
}

export const Group: Story = {
  name: 'Radio group',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Radio label="Light" name="theme" defaultChecked />
      <Radio label="Dark" name="theme" />
      <Radio label="System" name="theme" />
    </div>
  ),
}

export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Radio label="Unchecked" name="snap" />
      <Radio label="Checked" name="snap-b" defaultChecked />
      <Radio label="Disabled" name="snap-c" disabled />
    </div>
  ),
}
