/**
 * ## Inset
 *
 * Prose set into the page behind a left rule (ST-292). Two variants:
 *
 * - `quote` (default): a quotation, rendered as `<blockquote>` with optional
 *   `citation`. Replaces the retired Blockquote component; the look is unchanged.
 * - `summary`: the TL;DR, rendered as `<section aria-label>` with a mono label.
 *
 * Callout is the boxed family; Inset is the unboxed one.
 * One multi-case story per variant (Chromatic allotment).
 */

import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Inset } from './Inset';
import { Callout } from '../Callout';
import { ContractPage, snapshotStory } from '@sugartown/storybook-docs';
import insetContract from './Inset.contract.md?raw'

const meta: Meta<typeof Inset> = {
  title: 'Components/Inset',
  component: Inset,
  tags: ['autodocs'],
  parameters: { layout: 'padded', chromatic: { disableSnapshot: true } },
  argTypes: {
    variant: { control: { type: 'select' }, options: ['quote', 'summary'] },
    label: { control: 'text', description: 'Summary only. Visible label and region name. Default "TL;DR".' },
    citation: { control: 'text', description: 'Quote only. Rendered as <footer><cite>.' },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: {
    variant: 'quote',
    children: <p>Design systems are not about rigid constraints. They establish a shared language that frees teams to solve real problems.</p>,
  },
  decorators: [(Story, context) => context.name === 'Contract' ? <Story /> : <div style={{ maxWidth: '680px' }}><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof Inset>;

/** Controls playground. Not snapshotted. */
export const Default: Story = {};

/** Quote — plain, with citation, nested, and a long multi-paragraph quote. */
export const Quote: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <Inset>
        <p>The best interfaces feel inevitable, as if they could not have been designed any other way.</p>
      </Inset>
      <Inset citation="Becky Alice Head, Sugartown Design System PRD">
        <p>The best design systems are the ones that are invisible. They make the right thing the easy thing.</p>
      </Inset>
      <Inset>
        <p>Outer quote, which contains a nested quote.</p>
        <Inset citation="Inner source">
          <p>The nested quote inside the outer one.</p>
        </Inset>
      </Inset>
      <Inset citation="Sugartown Post-Mortem, v7b Retrospective">
        <p>
          When we started extracting the design system from the WordPress theme, every component had three slightly
          different implementations, and the spacing tokens mixed rem, em, px and occasionally vh.
        </p>
        <p>
          The breakthrough came when we stopped documenting what existed and defined what should exist: the token spec
          first, then one component at a time.
        </p>
      </Inset>
    </div>
  ),
};

/** Summary — the TL;DR: short, long, and after a danger notice as on a legacy node. */
export const Summary: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      <Inset variant="summary">
        <p>Core Web Vitals are not a frontend problem, a CMS problem, or a performance team problem. They are an ecosystem outcome.</p>
      </Inset>
      <Inset variant="summary">
        <p>
          The agent was given a simple task: make the MetadataCard’s dark mode look like its sibling, the standard Ledger
          card. It failed three times in a row, because it trusted that a CSS variable called “card background” would
          produce a background that looked like a card. Bex opened DevTools each time and read the actual colour value
          back. The correct fix was available from the start. The agent now checks.
        </p>
      </Inset>
      <Callout variant="danger" title="Nomenclature">
        <p>This node predates the current stack.</p>
      </Callout>
      <Inset variant="summary">
        <p>A notice callout renders first; the TL;DR follows it.</p>
      </Inset>
    </div>
  ),
};

// #353: the file's one Chromatic snapshot: quote and summary together.
export const Snapshot = snapshotStory(meta, { Quote, Summary })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Inset" contract={insetContract} />,
};
