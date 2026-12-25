import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from './Avatar';

import { ContractPage, snapshotStory } from '@sugartown/storybook-docs'
import avatarContract from './Avatar.contract.md?raw'
const meta: Meta<typeof Avatar> = {
  title: 'Components/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof Avatar>;

// Crop to face area via Sanity CDN focal point params (image is 1024×1536 portrait)
const BEX_IMAGE = 'https://cdn.sanity.io/images/poalmzla/production/07c66211aa101f34172c5cea9ab02f2b34ee6fba-1024x1536.png?w=176&h=176&fit=crop&crop=focalpoint&fp-x=0.5&fp-y=0.28';

export const WithImage: Story = {
  args: { src: BEX_IMAGE, name: 'Bex Alice' },
};

export const Initials: Story = {
  args: { name: 'Bex Alice' },
};

export const SingleName: Story = {
  args: { name: 'Bex' },
};

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Avatar src={BEX_IMAGE} name="Bex Alice" size="sm" />
        <Avatar src={BEX_IMAGE} name="Bex Alice" size="md" />
        <Avatar src={BEX_IMAGE} name="Bex Alice" size="lg" />
        <Avatar src={BEX_IMAGE} name="Bex Alice" size="xl" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Avatar name="Bex Alice" size="sm" />
        <Avatar name="Bex Alice" size="md" />
        <Avatar name="Bex Alice" size="lg" />
        <Avatar name="Bex Alice" size="xl" />
      </div>
    </div>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { WithImage, Initials, SingleName, AllSizes })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Avatar" contract={avatarContract} />,
};
