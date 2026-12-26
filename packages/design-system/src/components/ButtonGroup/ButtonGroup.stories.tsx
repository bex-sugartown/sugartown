/**
 * ButtonGroup stories — SUG-126, ported to the package SUG-224 Phase 3
 * (2026-07-23) — package copy is a pure mirror (byte-identical CSS).
 *
 * No MemoryRouter needed: Button renders internal hrefs through the DS Link
 * seam (SUG-230), which falls back to a plain <a> when no LinkProvider is
 * mounted — Storybook doesn't mount one.
 */
import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ButtonGroup from './ButtonGroup';
import { Button } from '../Button/Button';

import { ContractPage, noControl, snapshotStory } from '@sugartown/storybook-docs'
import buttonGroupContract from './ButtonGroup.contract.md?raw'
const meta: Meta<typeof ButtonGroup> = {
  title: 'Components/ButtonGroup',
  component: ButtonGroup,
  tags: ['autodocs'],
  argTypes: {
    align: { control: { type: 'select' }, options: ['start', 'center', 'end'] },
    wrap: { control: 'boolean' },
    children: noControl('The Buttons.'),
    className: noControl('Extra class on the outermost element.'),
  },
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof ButtonGroup>;

/** Default, three buttons driven by the Controls: try align and wrap. */
export const Default: Story = {
  args: { align: 'start', wrap: true },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="primary">Primary Action</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="tertiary">Tertiary</Button>
    </ButtonGroup>
  ),
};

/** Centred, `align="center"`. */
export const Centered: Story = {
  args: { align: 'center', wrap: true },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="primary">Book a call</Button>
      <Button variant="secondary">See the work</Button>
    </ButtonGroup>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Centered })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="ButtonGroup" contract={buttonGroupContract} />,
};
