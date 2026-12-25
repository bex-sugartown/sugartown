import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { IndexCell } from './IndexCell';
import { IndexGroup } from '../IndexGroup/IndexGroup';

import { ContractPage, snapshotStory } from '@sugartown/storybook-docs'
import indexCellContract from './IndexCell.contract.md?raw'
/**
 * IndexCell — a single square cell for index / filter strips (A–Z letter filters,
 * pagination, schema group toggles). Composed by `IndexGroup`.
 *
 * Three states (matching the canonical web rendering):
 * - **active** — has content; clickable. Hover → pink border + pink text.
 * - **selected** — currently chosen; solid ink fill. Hover → pink border.
 * - **inactive** — no content; muted border/text, non-interactive (render `as="span"`).
 *
 * Hover is a CSS `:hover` state on `active`/`selected` — not a prop. Hover over the
 * interactive cells below to see the transition.
 */
const meta: Meta<typeof IndexCell> = {
  title: 'Components/IndexCell',
  component: IndexCell,
  subcomponents: { IndexGroup },
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  argTypes: {
    state: {
      description: 'Visual + interactive state',
      control: { type: 'inline-radio' },
      options: ['active', 'selected', 'inactive'],
      table: { type: { summary: "'active' | 'selected' | 'inactive'" }, defaultValue: { summary: 'active' } },
    },
    as: {
      description: 'Rendered element. Use `span` for inactive cells.',
      control: { type: 'inline-radio' },
      options: ['button', 'a', 'span'],
      table: { type: { summary: "'button' | 'a' | 'span'" }, defaultValue: { summary: 'button' } },
    },
    href: {
      description: 'Destination when `as="a"`.',
      control: { type: 'text' },
    },
    children: {
      description: 'Cell label (single character or short string).',
      control: { type: 'text' },
    },
    // Pass-through props — kept out of the Controls table to keep the API focused.
    onClick: { table: { disable: true } },
    'aria-pressed': { table: { disable: true } },
    'aria-current': { table: { disable: true } },
    'aria-label': { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: { state: 'active', as: 'button', children: 'A' },
};

export default meta;
type Story = StoryObj<typeof IndexCell>;

/** Default, one cell driven by the Controls: try state, as and children. */
export const Default: Story = {};

// ─── States ───────────────────────────────────────────────────────────────────

export const Active: Story = {
  args: { state: 'active', children: 'B' },
};

export const Selected: Story = {
  args: { state: 'selected', children: 'C' },
};

export const Inactive: Story = {
  args: { state: 'inactive', as: 'span', children: 'D' },
};

// ─── As anchor ────────────────────────────────────────────────────────────────

export const AsAnchor: Story = {
  args: { state: 'active', as: 'a', href: '#', children: 'E' },
};

// ─── All states side by side ──────────────────────────────────────────────────

export const AllStates: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--st-index-cell-gap, 2px)' }}>
      <IndexCell state="active">A</IndexCell>
      <IndexCell state="selected">B</IndexCell>
      <IndexCell state="inactive" as="span">C</IndexCell>
    </div>
  ),
};

// ─── Grouped by IndexGroup ───────────────────────────────────────────────────

const ALL_LETTERS = '#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function LetterStrip({ title, active = ALL_LETTERS, selected }: { title: string; active?: string[]; selected?: string }) {
  return (
    <div>
      <p style={{ margin: '0 0 8px', fontFamily: 'var(--st-font-family-mono)', fontSize: 'var(--st-font-size-xs)' }}>{title}</p>
      <IndexGroup label={`Filter by letter, ${title.toLowerCase()}`}>
        {ALL_LETTERS.map((l) => (
          <IndexCell
            key={l}
            state={!active.includes(l) ? 'inactive' : l === selected ? 'selected' : 'active'}
            as={active.includes(l) ? 'button' : 'span'}
          >
            {l}
          </IndexCell>
        ))}
      </IndexGroup>
    </div>
  );
}

/** Group, cells wrapped by IndexGroup: every cell active, some inactive, and one selected. */
export const Group: Story = {
  parameters: { layout: 'padded', controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: '24px' }}>
      <LetterStrip title="Every cell active" />
      <LetterStrip title="Some inactive" active={['A', 'B', 'D', 'E', 'M', 'S', 'T']} />
      <LetterStrip title="One selected" active={['A', 'B', 'C', 'D', 'E']} selected="C" />
    </div>
  ),
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, Active, Selected, Inactive, AsAnchor, AllStates, Group })

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="IndexCell" contract={indexCellContract} />,
};
