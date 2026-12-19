import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Chip } from './Chip';
import { ChipGuidelinesPage } from '@sugartown/storybook-docs';

const meta: Meta<typeof Chip> = {
  title: 'Components/Chip',
  component: Chip,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    label:    { control: 'text' },
    href:     { control: 'text' },
    size:     { control: { type: 'select' }, options: ['sm', 'md', 'fluid'] },
    tone:     { control: { type: 'select' }, options: [undefined, 'inverse'], description: '`inverse` — dark fill, white text, for chips laid over an image (ST-181).' },
    variant:  {
      control: { type: 'select' },
      options: ['tag', 'filter', 'badge'],
      description: '`tag` — neutral chassis, no dot. A display tag with no `href`, a link tag with one. `filter` — uppercase chassis with an optional dot, a toggle button with `onClick` and `isActive` (ST-361). `badge` — uppercase bold status label, always static: `href` and `onClick` are a type error.',
      table: { order: 1 },
    },
    isActive: {
      control: 'boolean',
      description: 'Selected state: a solid reversed chip. When `color` is set the fill is that colour with a white label.',
    },
    color:    {
      control: { type: 'select' },
      options: [null, 'pink', 'seafoam', 'lime', 'violet', 'amber', 'grey'],
      description: 'Opt-in colour tint. Chips without `color` are neutral. On `variant="badge"` it colours the dot instead.',
    },
    status:   { table: { disable: true } },
    children: { table: { disable: true } },
    colorHex: { table: { disable: true } },
    dotColor: { table: { disable: true } },
    onClick:  { table: { disable: true } },
    className:{ table: { disable: true } },
    'aria-label': { table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<typeof Chip>;

// ─── Tag variant ──────────────────────────────────────────────────────────────

/** Tag chip — neutral chassis, no dot, no active state. Use for taxonomy labels. */
export const Tag: Story = {
  args: { label: 'Design Systems', variant: 'tag', href: '#' },
};

// ─── Selectable and coloured chips ───────────────────────────────────────────

/**
 * Selectable chip: rest and selected, then a drawer trigger (ST-228) with an icon and a count as
 * children and `aria-expanded` in place of `aria-pressed`, closed and open.
 */
const MenuIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="11" y2="18" />
  </svg>
);
const onChipClick = fn();
// #50 Phase 1: the rest chip is a button that fires onClick from mouse and keyboard; the selected
// chip reports aria-pressed; the drawer trigger reports aria-expanded.
export const Selectable: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [rest, selected] = canvas.getAllByRole('button', { name: 'Filter' });
    const filterChip = canvas.getByRole('button', { name: 'AI' });
    await expect(filterChip).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.getByRole('button', { name: 'Region' })).toHaveAttribute('aria-pressed', 'true');
    await expect(rest).toHaveAttribute('aria-pressed', 'false');
    await expect(selected).toHaveAttribute('aria-pressed', 'true');

    onChipClick.mockClear();
    await userEvent.click(rest);
    await expect(onChipClick).toHaveBeenCalledTimes(1);
    rest.focus();
    await userEvent.keyboard('{Enter}');
    await expect(onChipClick).toHaveBeenCalledTimes(2);

    const [closed, open] = canvas.getAllByRole('button', { name: 'Open Contents' });
    await expect(closed).toHaveAttribute('aria-expanded', 'false');
    await expect(open).toHaveAttribute('aria-expanded', 'true');
  },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', gap: '10px' }}>
        <Chip label="Filter" onClick={onChipClick} />
        <Chip label="Filter" onClick={() => {}} isActive />
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <Chip variant="filter" label="Region" onClick={() => {}} isActive />
        <Chip variant="filter" label="AI" dotColor="#ff247d" onClick={() => {}} />
        <Chip variant="filter" label="Governance" dotColor="#2bd4aa" onClick={() => {}} />
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <Chip onClick={() => {}} aria-expanded={false} aria-label="Open Contents"><MenuIcon />Contents</Chip>
        <Chip onClick={() => {}} aria-expanded isActive aria-label="Open Contents"><MenuIcon />Contents</Chip>
      </div>
    </div>
  ),
};

/**
 * ST-181: `tone="inverse"` with `size="fluid"`, the MediaLabel chassis. The type follows the width of the
 * frame it sits in (3.2% of it, held between 9px and 14px), so one frame per width shows the whole range.
 * Needs a container-type: inline-size ancestor.
 */
export const FluidInverse: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'flex-end', flexWrap: 'wrap' }}>
      {[480, 320, 160, 96].map((w) => (
        <div key={w} style={{ width: w, containerType: 'inline-size', padding: 12, background: 'var(--st-color-softgrey-200)' }}>
          <Chip variant="badge" tone="inverse" size="fluid" label={w < 200 ? 'AI' : 'AI-generated'} />
          <small style={{ display: 'block', marginTop: 8, fontFamily: 'var(--st-font-family-mono)', fontSize: 11, color: 'var(--st-color-ink)' }}>{w} px frame</small>
        </div>
      ))}
    </div>
  ),
};

/** Opt-in colour tint via `color`. Inactive on the left, selected on the right. */
export const Colours: Story = {
  name: 'Colour presets',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {(['pink', 'violet', 'seafoam', 'lime', 'amber', 'grey'] as const).map((c) => (
        <div key={c} style={{ display: 'flex', gap: '10px' }}>
          <Chip label={c} color={c} onClick={() => {}} />
          <Chip label={c} color={c} onClick={() => {}} isActive />
        </div>
      ))}
    </div>
  ),
  parameters: { layout: 'padded' },
};

// ─── Badge variant ────────────────────────────────────────────────────────────

/** Badge — label-only, uppercase bold chassis. No dot. */
export const Badge: Story = {
  args: { label: 'In Review', variant: 'badge', status: 'active' },
};

/** Badge with color dot — named color presets drive dot color. */
export const BadgeWithDot: Story = {
  name: 'Badge — Color Dot',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
      <Chip label="Seafoam"  variant="badge" color="seafoam" />
      <Chip label="Violet"   variant="badge" color="violet" />
      <Chip label="Lime"     variant="badge" color="lime" />
      <Chip label="Amber"    variant="badge" color="amber" />
      <Chip label="Grey"     variant="badge" color="grey" />
    </div>
  ),
  parameters: { layout: 'padded' },
};

// ═══════════════════════════════════════════════════════════════════
// SNAPSHOT — Chromatic composite (all variants in one screenshot)
// ═══════════════════════════════════════════════════════════════════

export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: {
    chromatic: { disableSnapshot: false },
    layout: 'padded',
  },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '720px' }}>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>Sizes</h4>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
          <Chip label="Small" href="#" size="sm" variant="tag" />
          <Chip label="Medium (default)" href="#" size="md" variant="tag" />
        </div>
      </div>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>Rule-dot — tag</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <Chip label="Design Systems" variant="tag" />
          <Chip label="performance" variant="tag" />
          <Chip label="accessibility" variant="tag" />
        </div>
      </div>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>At rest: static vs interactive (ST-361)</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <Chip label="Display tag" variant="tag" />
          <Chip label="Link tag" variant="tag" href="#" />
          <Chip label="Filter" variant="filter" onClick={() => {}} />
          <Chip label="Selected" variant="filter" onClick={() => {}} isActive />
          <Chip label="Menu" onClick={() => {}} aria-expanded={false} />
        </div>
      </div>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>Rule-dot — badge</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <Chip label="Evergreen"   variant="badge" status="evergreen" />
          <Chip label="Validated"   variant="badge" status="validated" />
          <Chip label="Exploring"   variant="badge" status="exploring" />
          <Chip label="Active"      variant="badge" status="active" />
          <Chip label="Draft"       variant="badge" status="draft" />
          <Chip label="Deprecated"  variant="badge" status="deprecated" />
        </div>
      </div>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>Rule-dot — badge, release kinds and dot colours (#414)</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <Chip variant="badge" size="sm" status="evergreen">major</Chip>
          <Chip variant="badge" size="sm" status="validated">minor</Chip>
          <Chip variant="badge" size="sm" color="grey">patch</Chip>
          <Chip variant="badge" size="sm">no dot</Chip>
          <Chip variant="badge" size="sm" color="lime">good</Chip>
          <Chip variant="badge" size="sm" color="amber">needs improvement</Chip>
          <Chip variant="badge" size="sm" color="pink">poor</Chip>
        </div>
      </div>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>Rule-dot — tag with dotColor, linked (project chips)</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <Chip variant="tag" size="sm" href="#" label="Pink Moon"     dotColor="#ff247d" />
          <Chip variant="tag" size="sm" href="#" label="Mini-repo"     dotColor="#2bd4aa" />
          <Chip variant="tag" size="sm" label="No slug, no link" dotColor="#b8e000" />
          <Chip variant="tag" size="sm" href="#" label="A deliberately long project name that has to wrap onto the next line" dotColor="#7C3AED" />
        </div>
      </div>
    </div>
  ),
};

// ─── Guidelines ───────────────────────────────────────────────────────────────

export const Guidelines: Story = {
  name: 'Guidelines',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ChipGuidelinesPage />,
};

