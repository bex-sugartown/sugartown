/**
 * ## SectionLabel
 *
 * The heading row that names a section of a page and separates it with a line.
 * Folio layout: §NN · name (mono left) | Cormorant title (centre) | mono kicker (right)
 *
 * SUG-99 | SUG-224 Phase 5 (promoted from apps/web)
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ContractPage, noControl } from '@sugartown/storybook-docs';
import { SectionLabel } from './SectionLabel';
import sectionLabelContract from './SectionLabel.contract.md?raw';

const meta: Meta<typeof SectionLabel> = {
  title: 'Components/SectionLabel',
  component: SectionLabel,
  argTypes: {
    className: noControl('Extra class on the outermost element.'),
    number: { control: 'text', description: 'Section number, such as "§ 03".' },
    name: { control: 'text', description: 'Short section name, beside the number.' },
    title: { control: 'text', description: 'The section heading.' },
    kicker: { control: 'text', description: 'A short note on the right.' },
  },
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => <div style={{ maxWidth: '720px' }}><Story /></div>,
  ],
};

export default meta;
type Story = StoryObj<typeof SectionLabel>;

/** Full four-prop form: §NN + name + title + kicker. */
export const Default: Story = {
  args: {
    number: '§ 03',
    name:   'Outcomes',
    title:  'What changed for the client',
    kicker: 'Measured 90 days post-launch',
  },
};

/** Dark theme — ink baseline and mono labels on dark-pink-moon. */
export const DarkMode: Story = {
  name: 'DarkMode',
  globals: { theme: 'dark-pink-moon' },
  args: {
    number: '§ 03',
    name:   'Outcomes',
    title:  'What changed for the client',
    kicker: 'Measured 90 days post-launch',
  },
};

/** Number and title only — kicker omitted. */
export const Minimal: Story = {
  args: {
    number: '§ 01',
    name:   'Challenge',
    title:  'The brief in one sentence',
  },
};

/** Title only — no section number or kicker. */
export const TitleOnly: Story = {
  args: {
    title: 'What changed for the client',
  },
};

/** Index: one large letter with a line filling the row, for a narrow glyph, a wide one and "#". */
export const Index: Story = {
  render: () => (
    <>
      <SectionLabel variant="index" title="A" />
      <SectionLabel variant="index" title="W" />
      <SectionLabel variant="index" title="#" />
    </>
  ),
};

export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false }, layout: 'padded' },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', maxWidth: '720px' }}>
      <SectionLabel number="§ 03" name="Outcomes"  title="What changed for the client" kicker="90 days post-launch" />
      <SectionLabel number="§ 01" name="Challenge" title="The brief in one sentence" />
      <SectionLabel title="What changed for the client" />
      <div>
        <SectionLabel variant="index" title="A" />
        <SectionLabel variant="index" title="W" />
        <SectionLabel variant="index" title="#" />
      </div>
    </div>
  ),
};

/** Contract: what SectionLabel means, its variants, forbidden combinations and props, read from SectionLabel.contract.md. */
export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="SectionLabel" contract={sectionLabelContract} />,
};
