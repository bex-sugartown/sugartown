import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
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
  argTypes: {
    src:  { control: 'text', description: 'Picture URL. Leave empty for initials.' },
    name: { control: 'text', description: 'Whose picture it is: the alt text, and the source of the initials.' },
    size: { control: 'inline-radio', options: ['lg', 'xl'], description: 'lg is 40px, xl is 88px.' },
  },
};

export default meta;
type Story = StoryObj<typeof Avatar>;

// Crop to face area via Sanity CDN focal point params (image is 1024×1536 portrait)
const BEX_IMAGE = 'https://cdn.sanity.io/images/poalmzla/production/07c66211aa101f34172c5cea9ab02f2b34ee6fba-1024x1536.png?w=176&h=176&fit=crop&crop=focalpoint&fp-x=0.5&fp-y=0.28';

/** Default, one Avatar driven by the Controls: try src, name and size. */
export const Default: Story = {
  args: { name: 'Bex Alice', size: 'xl' },
};

/** Picture: the image, cropped to a circle. */
export const WithImage: Story = {
  args: { src: BEX_IMAGE, name: 'Bex Alice' },
};

/** Initials: the first letters of the name, when there is no picture. */
export const Initials: Story = {
  args: { name: 'Bex Alice' },
};

/** A picture that does not load: the initials (#510). */
export const BrokenImage: Story = {
  args: { src: 'data:image/png;base64,broken', name: 'Bex Alice' },
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByText('BA')).toBeVisible();
  },
};

/** Initials from a single name: one letter. */
export const SingleName: Story = {
  args: { name: 'Bex' },
};

/** Sizes lg and xl, with a picture and with initials. */
export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Avatar src={BEX_IMAGE} name="Bex Alice" size="lg" />
        <Avatar src={BEX_IMAGE} name="Bex Alice" size="xl" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Avatar name="Bex Alice" size="lg" />
        <Avatar name="Bex Alice" size="xl" />
      </div>
    </div>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, WithImage, Initials, BrokenImage, SingleName, AllSizes })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Avatar" contract={avatarContract} />,
};
