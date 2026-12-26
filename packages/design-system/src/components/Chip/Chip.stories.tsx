import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { AlignLeft, Check, ChevronDown, ListFilter, X } from 'lucide-react';
import { Chip } from './Chip';
import { ChipDeprecationNotes, ContractPage, noControl } from '@sugartown/storybook-docs';
import chipContract from './Chip.contract.md?raw';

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
      description: 'Selected state: a solid reversed chip (text colour as fill, canvas colour as label).',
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
    icon:     {
      control: { type: 'select' },
      options: ['none', 'AlignLeft', 'ListFilter', 'Check', 'X', 'ChevronDown'],
      mapping: {
        none: undefined,
        AlignLeft: <AlignLeft />,
        ListFilter: <ListFilter />,
        Check: <Check />,
        X: <X />,
        ChevronDown: <ChevronDown />,
      },
      description: 'An icon beside the label, sized to the text. Pass a node, such as a lucide icon. The dropdown lists the five chip icons in use: the Contents and Filters triggers (AlignLeft, ListFilter), Check, X and ChevronDown.',
    },
    iconPosition: { control: { type: 'inline-radio' }, options: ['start', 'end'], description: 'Which side of the label the icon sits on. Defaults to `start`.' },
    children: noControl('Not drawn: the text comes from label.'),
    
    onClick: noControl('Makes the chip a toggle button. Called when it is clicked.'),
    className: noControl('Extra class on the outermost element.'),
    'aria-label': noControl('Accessible name, when label is not enough.'),
    role: noControl('ARIA role, set by a parent such as SegmentedControl.'),
    tabIndex: noControl('Tab order, set by a parent such as SegmentedControl.'),
    'aria-checked': noControl('Selected state for assistive tech when the role is radio.'),
    'aria-current': noControl('Marks a link to the current page or section.'),
    'aria-controls': noControl('The id of the element the chip opens.'),
    'aria-expanded': noControl('Whether that element is open.'),
  },
};

export default meta;
type Story = StoryObj<typeof Chip>;

// ─── Shared sections ──────────────────────────────────────────────────────────
// Each section is written once and used by its variant's story and by the Snapshot, so a story case and its
// Snapshot row cannot drift apart (ST-424). The title is the label in both places.

const sectionTitle: React.CSSProperties = { margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' };
const row: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' };

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div>
    <h4 style={sectionTitle}>{title}</h4>
    <div style={row}>{children}</div>
  </div>
);

const stack: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '720px' };

const onChipClick = fn();

const DefaultSection: React.FC = () => (
  <Section title="Default">
    <Chip variant="tag" label="Chip" />
  </Section>
);

const TagSections: React.FC = () => (
  <>
    <Section title="Sizes">
      <Chip variant="tag" size="sm" href="#" label="Small" />
      <Chip variant="tag" size="md" href="#" label="Medium (default)" />
    </Section>
    <Section title="Static">
      <Chip variant="tag" label="Design Systems" />
      <Chip variant="tag" label="performance" />
      <Chip variant="tag" label="accessibility" />
    </Section>
    <Section title="Selectable, link">
      <Chip variant="tag" label="Link tag" href="#" />
    </Section>
    <Section title="Selectable, button">
      <Chip variant="tag" label="Filter" onClick={onChipClick} />
      <Chip variant="tag" label="Filter" onClick={() => {}} isActive />
    </Section>
    <Section title="With colour dot">
      <Chip variant="tag" size="sm" href="#" label="Pink Moon" color="#ff247d" />
      <Chip variant="tag" size="sm" href="#" label="Mini-repo" color="#2bd4aa" />
      <Chip variant="tag" size="sm" label="Static, no link" color="#b8e000" />
      <Chip variant="tag" size="sm" onClick={() => {}} label="Selectable" color="#0066cc" />
      <Chip variant="tag" size="sm" onClick={() => {}} isActive label="Selected" color="#0066cc" />
      <Chip variant="tag" size="sm" href="#" label="A deliberately long project name that has to wrap onto the next line" color="#7C3AED" />
    </Section>
    <Section title="With icon">
      <Chip variant="tag" icon={<AlignLeft />} label="Leading icon" onClick={() => {}} />
      <Chip variant="tag" icon={<ListFilter />} iconPosition="end" label="Trailing icon" onClick={() => {}} />
      <Chip variant="tag" icon={<AlignLeft />} onClick={() => {}} aria-expanded={false} aria-label="Open Contents">Contents</Chip>
      <Chip variant="tag" icon={<AlignLeft />} onClick={() => {}} aria-expanded isActive aria-label="Open Contents">Contents</Chip>
      <Chip variant="tag" icon={<ListFilter />} onClick={() => {}} aria-expanded={false} aria-label="Open Filters">Filters</Chip>
    </Section>
  </>
);

const BadgeSections: React.FC = () => (
  <>
    <Section title="Colour dot">
      <Chip variant="badge" color="pink" label="Pink" />
      <Chip variant="badge" color="seafoam" label="Seafoam" />
      <Chip variant="badge" color="lime" label="Lime" />
      <Chip variant="badge" color="violet" label="Violet" />
      <Chip variant="badge" color="amber" label="Amber" />
      <Chip variant="badge" color="grey" label="Grey" />
    </Section>
    <Section title="Outline dot">
      <Chip variant="badge" color="pink" dotStyle="outline" label="Pink" />
      <Chip variant="badge" color="seafoam" dotStyle="outline" label="Seafoam" />
      <Chip variant="badge" color="grey" dotStyle="outline" label="Grey" />
    </Section>
    <Section title="No dot">
      <Chip variant="badge" label="No dot" />
      <Chip variant="badge" size="sm" label="No dot, small" />
    </Section>
    <Section title="Inverse, fluid">
      {[480, 320, 160, 96].map((w) => (
        <div key={w} style={{ width: w, containerType: 'inline-size', padding: 12, background: 'var(--st-color-softgrey-200)' }}>
          <Chip variant="badge" tone="inverse" size="fluid" color="pink" label={w < 200 ? 'AI' : 'AI-generated'} />
          <small style={{ display: 'block', marginTop: 8, fontFamily: 'var(--st-font-family-mono)', fontSize: 11, color: 'var(--st-color-ink)' }}>{w} px frame</small>
        </div>
      ))}
    </Section>
  </>
);

// ─── Default ──────────────────────────────────────────────────────────────────

/**
 * Default, one chip driven by the Controls: pick a variant, then set `color`, `dotStyle`, `icon`,
 * `isActive` and the rest to see any Tag or Badge. The Tag and Badge stories show the same chip in
 * every state it has.
 */
export const Default: Story = {
  args: { label: 'Chip', variant: 'tag', size: 'md', icon: 'none' as never },
  parameters: { layout: 'centered' },
};

// ─── Tag ──────────────────────────────────────────────────────────────────────

/**
 * Tag, static and selectable: anything you can click, or a plain label. Sizes, a static tag, a link, a
 * toggle button (rest and selected), then the colour dot and the icon, each as a section. Selected is
 * a reversed chip; a link takes `href`, a button takes `onClick`.
 */
export const Tag: Story = {
  parameters: { layout: 'padded' },
  // #50 Phase 1: the rest chip is a button that fires onClick from mouse and keyboard; the selected chip
  // reports aria-pressed; a drawer trigger reports aria-expanded.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [rest, selected] = canvas.getAllByRole('button', { name: 'Filter' });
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
  render: () => <div style={stack}><TagSections /></div>,
};

// ─── Badge ────────────────────────────────────────────────────────────────────

/**
 * Badge, static only: an outlined label in capitals, with an optional colour dot. It is never selectable:
 * `href` and `onClick` are a type error. Colour dots, outline dots, no dot, and the inverse fluid chip
 * used over images, each as a section.
 */
export const Badge: Story = {
  parameters: { layout: 'padded' },
  render: () => <div style={stack}><BadgeSections /></div>,
};

// ═══════════════════════════════════════════════════════════════════
// SNAPSHOT — Chromatic composite: every section of Tag, then every section of Badge
// ═══════════════════════════════════════════════════════════════════

/** Snapshot: one row for the Default chip, then one per section of the Tag and Badge stories, in their order, under the same labels. */
export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: {
    chromatic: { disableSnapshot: false },
    layout: 'padded',
  },
  render: () => (
    <div style={stack}>
      <DefaultSection />
      <TagSections />
      <BadgeSections />
    </div>
  ),
};

// ─── Contract ─────────────────────────────────────────────────────────────────

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="Chip / Tag" contract={chipContract}>{(n) => <ChipDeprecationNotes n={n} />}</ContractPage>,
};
