import type { Meta, StoryObj } from '@storybook/react';
import { Label } from './Label';

import { snapshotStory } from '@sugartown/storybook-docs'
const meta: Meta<typeof Label> = {
  title: 'Components/Form/Label',
  component: Label,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Label>;

export const Default: Story = {
  args: { htmlFor: 'email', children: 'Email address' },
};

export const Required: Story = {
  args: { htmlFor: 'email', required: true, children: 'Email address' },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Required })
