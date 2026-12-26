/**
 * IconButton — icon-only action button (SUG-174).
 *
 * Two shapes:
 *   square — 4px radius (default). Matches SegmentedControl `.iconBtn` token contract.
 *   circle — full radius.
 *
 * Rest: `--st-chip-border` border, `--st-color-text-muted` icon.
 * Hover: brand-pink border and icon, 1px lift and `--st-state-hover-glow`.
 * Selected (`selected` prop, ST-251): solid `--st-color-text-default` fill, `aria-pressed`; stays in place on hover.
 * Pressed: pink border plus `--st-state-pressed-shade`. Hover, pressed and focus need a pointer or keyboard; the smoke spec `tests/smoke/interaction-states.spec.ts` checks them.
 * Always requires `aria-label` — no visible text.
 *
 * Ported to the package SUG-224 Phase 3 (2026-07-23) — pure mirror
 * (byte-identical CSS). Retires apps/web/src/components/IconButton.stories.tsx,
 * which collided on this same `Components/IconButton` title.
 *
 * ThemeToggle has no story of its own (#482): it is this button in the circle shape, showing Sun or
 * Moon, plus theme-switching code. Both icons are in "All states" and the Snapshot; Header's story
 * shows it in place.
 */

import React from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { fn } from 'storybook/test'
import { Sun, Moon, ExternalLink, X } from 'lucide-react'
import { IconButton } from './IconButton'
import iconButtonContract from './IconButton.contract.md?raw'
import { ContractPage, example, examples, noControl } from '@sugartown/storybook-docs'

/* ── Custom (non-Lucide) SVGs sourced from apps/web/src/pages/ArchivePage.jsx ── */
const GridIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor" />
    <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" />
  </svg>
)

const ListIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="1" y="2" width="14" height="2.5" rx="1" fill="currentColor" />
    <rect x="1" y="6.75" width="14" height="2.5" rx="1" fill="currentColor" />
    <rect x="1" y="11.5" width="14" height="2.5" rx="1" fill="currentColor" />
  </svg>
)

const KnowledgeGraphIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <line x1="8" y1="8" x2="2.5" y2="3.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.7"/>
    <line x1="8" y1="8" x2="13.5" y2="3.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.7"/>
    <line x1="8" y1="8" x2="2.5" y2="12.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.7"/>
    <line x1="8" y1="8" x2="13.5" y2="12.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.7"/>
    <line x1="2.5" y1="3.5" x2="13.5" y2="12.5" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.35"/>
    <circle cx="8" cy="8" r="2.5" fill="currentColor"/>
    <circle cx="2.5" cy="3.5" r="1.5" fill="currentColor"/>
    <circle cx="13.5" cy="3.5" r="1.5" fill="currentColor"/>
    <circle cx="2.5" cy="12.5" r="1.5" fill="currentColor"/>
    <circle cx="13.5" cy="12.5" r="1.5" fill="currentColor"/>
  </svg>
)

const FilterTriggerIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <line x1="4" y1="6" x2="20" y2="6" />
    <line x1="8" y1="12" x2="20" y2="12" />
    <line x1="12" y1="18" x2="20" y2="18" />
  </svg>
)

/* ── Meta ─────────────────────────────────────────────────────────────────── */

const meta: Meta<typeof IconButton> = {
  title: 'Components/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  argTypes: {
    shape: {
      description: 'Button shape.',
      control: { type: 'inline-radio' },
      options: ['square', 'circle'],
      table: {
        type: { summary: "'square' | 'circle'" },
        defaultValue: { summary: 'square' },
      },
    },
    disabled: {
      description: 'Disables the button and dims it to 45% opacity.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } },
    },
    selected: { control: 'boolean', description: 'Marks the button as the current choice: solid fill and `aria-pressed`' },
    'aria-label': noControl('Required. Describes the action, because the button has no visible text'),
    children: examples({
      'External link': <ExternalLink size={16} aria-hidden="true" />,
      Sun: <Sun size={18} aria-hidden="true" />,
      Moon: <Moon size={18} aria-hidden="true" />,
      Close: <X size={16} aria-hidden="true" />,
      Grid: <GridIcon />,
      List: <ListIcon />,
    }, 'The icon'),
    onClick: noControl('Called on click'),
    className: noControl('A layout class from the parent'),
  },
  args: {
    shape: 'square',
    disabled: false,
    'aria-label': 'Action',
    onClick: fn(),
  },
}

export default meta
type Story = StoryObj<typeof IconButton>

/** Default, one square button driven by the Controls: change `shape`, `selected`, `disabled` and the icon. */
export const Default: Story = { args: { children: example('External link'), selected: false } }

/* ── Shapes ───────────────────────────────────────────────────────────────── */

/** Square: 4px corners. */
export const Square: Story = {
  args: { shape: 'square', 'aria-label': 'External link' },
  render: (args) => <IconButton {...args}><ExternalLink size={16} aria-hidden="true" /></IconButton>,
}

/** Circle: fully round. */
export const Circle: Story = {
  args: { shape: 'circle', 'aria-label': 'Toggle theme' },
  render: (args) => <IconButton {...args}><Sun size={18} aria-hidden="true" /></IconButton>,
}

/* ── States ───────────────────────────────────────────────────────────────── */

/** Disabled: dimmed, and does not respond. */
export const Disabled: Story = {
  args: { shape: 'square', disabled: true, 'aria-label': 'Disabled action' },
  render: (args) => <IconButton {...args}><X size={16} aria-hidden="true" /></IconButton>,
}

/* ── Icons ────────────────────────────────────────────────────────────────── */

/** Custom SVG icons, drawn at the call site and not from Lucide: they take the button's colour. */
export const CustomIcons: Story = {
  name: 'Custom SVG icons',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', gap: '4px' }}>
        <IconButton aria-label="Grid view"><GridIcon /></IconButton>
        <IconButton aria-label="List view"><ListIcon /></IconButton>
        <IconButton aria-label="Knowledge graph view"><KnowledgeGraphIcon /></IconButton>
        <IconButton aria-label="Filters"><FilterTriggerIcon /></IconButton>
      </div>
      <div style={{ display: 'flex', gap: '4px' }}>
        {(['Grid view', 'List view', 'Knowledge graph view', 'Filters'] as const).map((label) => (
          <span key={label} style={{ width: '32px', textAlign: 'center', fontFamily: 'var(--st-font-family-mono)', fontSize: '9px', color: 'var(--st-color-text-muted)' }}>
            {label.split(' ')[0].toLowerCase()}
          </span>
        ))}
      </div>
    </div>
  ),
}

export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      <IconButton aria-label="Square rest"><ExternalLink size={16} aria-hidden="true" /></IconButton>
      <IconButton shape="circle" aria-label="Circle rest, sun"><Sun size={18} aria-hidden="true" /></IconButton>
      <IconButton shape="circle" aria-label="Circle rest, moon"><Moon size={18} aria-hidden="true" /></IconButton>
      <IconButton aria-label="Selected" selected><ExternalLink size={16} aria-hidden="true" /></IconButton>
      <IconButton aria-label="Disabled" disabled><X size={16} aria-hidden="true" /></IconButton>
    </div>
  ),
}

export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { controls: { disable: true }, chromatic: { disableSnapshot: false } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1rem' }}>
      <div>
        <div style={{ marginBottom: '6px', fontFamily: 'var(--st-font-family-mono)', fontSize: '10px', color: 'var(--st-color-text-secondary)' }}>Default</div>
        <IconButton aria-label="Default"><ExternalLink size={16} /></IconButton>
      </div>
      <div>
        <div style={{ marginBottom: '6px', fontFamily: 'var(--st-font-family-mono)', fontSize: '10px', color: 'var(--st-color-text-secondary)' }}>Shapes</div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <IconButton aria-label="Square"><ExternalLink size={16} /></IconButton>
          <IconButton shape="circle" aria-label="Circle, sun"><Sun size={18} /></IconButton>
          <IconButton shape="circle" aria-label="Circle, moon"><Moon size={18} /></IconButton>
        </div>
      </div>
      <div>
        <div style={{ marginBottom: '6px', fontFamily: 'var(--st-font-family-mono)', fontSize: '10px', color: 'var(--st-color-text-secondary)' }}>Selected</div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <IconButton aria-label="Selected square" selected><ExternalLink size={16} /></IconButton>
          <IconButton shape="circle" aria-label="Selected circle" selected><Sun size={18} /></IconButton>
        </div>
      </div>
      <div>
        <div style={{ marginBottom: '6px', fontFamily: 'var(--st-font-family-mono)', fontSize: '10px', color: 'var(--st-color-text-secondary)' }}>Disabled</div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <IconButton aria-label="Disabled square" disabled><X size={16} /></IconButton>
          <IconButton shape="circle" aria-label="Disabled circle" disabled><Moon size={18} /></IconButton>
        </div>
      </div>
      <div>
        <div style={{ marginBottom: '6px', fontFamily: 'var(--st-font-family-mono)', fontSize: '10px', color: 'var(--st-color-text-secondary)' }}>Custom SVG icons</div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <IconButton aria-label="Grid"><GridIcon /></IconButton>
          <IconButton aria-label="List"><ListIcon /></IconButton>
          <IconButton aria-label="Knowledge graph"><KnowledgeGraphIcon /></IconButton>
          <IconButton aria-label="Filter"><FilterTriggerIcon /></IconButton>
        </div>
      </div>
    </div>
  ),
}

// ─── Contract ─────────────────────────────────────────────────────────────────

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="IconButton" contract={iconButtonContract}></ContractPage>,
}
