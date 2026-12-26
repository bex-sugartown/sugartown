import type { Meta, StoryObj } from '@storybook/react'
import { MemoryRouter } from 'react-router-dom'
import TextLink from './TextLink'

import { ContractPage, noControl, snapshotStory } from '@sugartown/storybook-docs'
import textLinkContract from './TextLink.contract.md?raw'
const meta: Meta<typeof TextLink> = {
  title: 'Components/TextLink',
  component: TextLink,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  argTypes: {
    label: { control: 'text', description: 'The link text.' },
    url:   { control: 'text', description: 'Destination. Leave empty for plain text.' },
    openInNewTab: { control: 'boolean', description: 'Opens an internal page in a new tab too.' },
    className: noControl('Extra class on the link.'),
  },
}

export default meta
type Story = StoryObj<typeof TextLink>

/** Default, one TextLink driven by the Controls: try label, url and openInNewTab. */
export const Default: Story = {
  args: { label: 'Articles', url: '/articles' },
}

/** Internal: a path, drawn as a router link. */
export const Internal: Story = {
  args: { label: 'Articles', url: '/articles' },
}

/** External: a full URL, opened in a new tab. */
export const External: Story = {
  args: { label: 'Sugartown.io', url: 'https://sugartown.io', openInNewTab: true },
}

/** No URL: the text alone, in the link's colour. */
export const NoUrl: Story = {
  name: 'No URL (span fallback)',
  args: { label: 'Plain text — no link', url: undefined },
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Internal, External, NoUrl })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="TextLink" contract={textLinkContract} />,
};
