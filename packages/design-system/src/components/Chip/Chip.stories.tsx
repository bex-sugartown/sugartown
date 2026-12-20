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
      options: ['tag', 'badge'],
      description: '`tag` — anything selectable, or a static label: a link with `href`, a toggle button with `onClick` and `isActive`. `badge` — uppercase bold static label: `href` and `onClick` are a type error.',
      table: { order: 1 },
    },
    isActive: {
      control: 'boolean',
      description: 'Selected state: a solid reversed chip. When `color` is set the fill is that colour with a white label.',
    },
    color:    {
      control: { type: 'select' },
      options: [null, 'pink', 'seafoam', 'lime', 'violet', 'amber', 'grey'],
      description: 'A colour for the dot: a preset name or any CSS colour. A dot renders whenever it is set.',
    },
    dotStyle: {
      control: { type: 'inline-radio' },
      options: ['solid', 'outline'],
      description: 'How the dot is drawn: a filled dot (default) or a hollow ring.',
    },
    children: { table: { disable: true } },
    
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
        <Chip variant="tag" label="Region" onClick={() => {}} isActive />
        <Chip variant="tag" label="AI" color="#ff247d" onClick={() => {}} />
        <Chip variant="tag" label="Governance" color="#2bd4aa" onClick={() => {}} />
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

// ─── Badge variant ────────────────────────────────────────────────────────────

/** Badge — label-only, uppercase bold chassis. No dot. */
export const Badge: Story = {
  args: { label: 'In Review', variant: 'badge', color: 'pink' },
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
          <Chip label="Filter" variant="tag" onClick={() => {}} />
          <Chip label="Selected" variant="tag" onClick={() => {}} isActive />
          <Chip label="Menu" onClick={() => {}} aria-expanded={false} />
        </div>
      </div>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>Rule-dot — badge</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <Chip label="Evergreen"   variant="badge" color="pink" />
          <Chip label="Validated"   variant="badge" color="pink" />
          <Chip label="Exploring"   variant="badge" color="pink" />
          <Chip label="Active"      variant="badge" color="pink" />
          <Chip label="Draft"       variant="badge" color="pink" dotStyle="outline" />
          <Chip label="Deprecated"  variant="badge" color="pink" />
        </div>
      </div>
      <div>
        <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' }}>Rule-dot — badge, release kinds and dot colours (#414)</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <Chip variant="badge" size="sm" color="pink">major</Chip>
          <Chip variant="badge" size="sm" color="pink">minor</Chip>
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
          <Chip variant="tag" size="sm" href="#" label="Pink Moon"     color="#ff247d" />
          <Chip variant="tag" size="sm" href="#" label="Mini-repo"     color="#2bd4aa" />
          <Chip variant="tag" size="sm" label="No slug, no link" color="#b8e000" />
          <Chip variant="tag" size="sm" href="#" label="A deliberately long project name that has to wrap onto the next line" color="#7C3AED" />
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

