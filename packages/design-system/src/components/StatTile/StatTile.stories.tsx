import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ContractPage, noControl } from '@sugartown/storybook-docs';
import { StatTile, type StatTileProps } from './StatTile';
import { Chip } from '../Chip';
import { Grid } from '../Grid';
import { Meter } from '../Meter';
import statTileContract from './StatTile.contract.md?raw';

const TOKEN_LAYERS = [
  { label: 'Primitive', value: 131, color: 'var(--st-color-accent)' },
  { label: 'Semantic', value: 29, color: 'var(--st-color-seafoam)' },
  { label: 'Component', value: 472, color: 'var(--st-color-violet)' },
];
const chip = <Chip variant="tag" size="sm" label="Design System" />;
const bar = <Meter label="Tokens by layer" segments={TOKEN_LAYERS} />;

const meta: Meta<typeof StatTile> = {
  title: 'Components/StatTile',
  component: StatTile,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  argTypes: {
    label:      { control: 'text' },
    labelColor: { control: { type: 'inline-radio' }, options: ['ink', 'brand'] },
    value:      { control: 'text' },
    valueSize:  { control: { type: 'select' }, options: ['display', '2xl', 'xl', 'lg'] },
    unit:       { control: 'text' },
    sub:        { control: 'text' },
    body:       { control: 'text' },
    clampBody:  { control: 'boolean' },
    chip:       { control: { type: 'select' }, options: ['none', 'Chip'], mapping: { none: undefined, Chip: chip } },
    bar:        { control: { type: 'select' }, options: ['none', 'Meter'], mapping: { none: undefined, Meter: bar } },
    foot:       { control: 'text' },
    href:       { control: 'text' },
    loading:    { control: 'boolean' },
    className: noControl('Extra class on the outermost element.'),
  },
};

export default meta;
type Story = StoryObj<typeof StatTile>;

// Each section is written once and used by its story and by the Snapshot, so the two cannot drift.

const sectionTitle: React.CSSProperties = { margin: '0 0 0.5rem', fontSize: '0.75rem', color: 'var(--st-color-text-secondary)' };
const stack: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '900px' };

const Section: React.FC<{ title: string; columns?: number; tiles: StatTileProps[] }> = ({ title, columns = 4, tiles }) => (
  <div>
    <h4 style={sectionTitle}>{title}</h4>
    <Grid spacing="0" accentTop accentColor="ink" columns={columns} tabletColumns={2}>
      {tiles.map((tile, i) => <StatTile key={i} {...tile} />)}
    </Grid>
  </div>
);

const LONG = 'Chip and SegmentedControl rebuilt as one family with a single set of props, archive and glossary pages aligned, and a Storybook reorganised into six categories.';

const ContentSections: React.FC = () => (
  <>
    <Section title="Value sizes" tiles={[
      { label: 'display', value: '632', valueSize: 'display' },
      { label: '2xl (default)', value: '43', sub: '+ 2 web adapters' },
      { label: 'xl', value: 'Design System PRD', valueSize: 'xl' },
      { label: 'lg', value: 'I Automated the Pipeline', valueSize: 'lg' },
    ]} />
    <Section title="Label colour" columns={2} tiles={[
      { label: 'Ink (default)', value: '43' },
      { label: 'Brand', labelColor: 'brand', value: '43' },
    ]} />
    <Section title="Unit, sub, body and foot" columns={3} tiles={[
      { label: 'Story coverage', value: '100', unit: '%', sub: '43 of 43 DS components' },
      { label: 'Body in full', value: 'v0.44.0', body: LONG, foot: '2026-12-20 · ST-321' },
      { label: 'Body clamped', value: 'v0.44.0', body: LONG, clampBody: true, foot: '2026-12-20 · ST-321' },
    ]} />
    <Section title="Chip and bar slots" columns={2} tiles={[
      { label: 'Chip', value: '43', chip },
      { label: 'Bar', value: '632', bar },
    ]} />
  </>
);

const StateSections: React.FC = () => (
  <Section title="Static, linked and loading" columns={3} tiles={[
    { label: 'Static', value: '43', sub: 'no link' },
    { label: 'Linked', value: '43', sub: 'the whole tile is the link', href: '#' },
    { label: 'Loading', loading: true },
  ]} />
);

/** Default, one tile driven by the Controls: try `valueSize`, `unit`, `body`, `chip`, `bar` and `loading`. */
export const Default: Story = {
  args: { label: 'Components', value: '43', sub: '+ 2 web adapters' },
};

/** Content, everything a tile can hold: value sizes, label colours, supporting text, and the chip and bar slots. */
export const Content: Story = {
  parameters: { layout: 'padded' },
  render: () => <div style={stack}><ContentSections /></div>,
};

/** States, static, linked and loading: hover, press and tab to the linked tile to see its three states. */
export const States: Story = {
  parameters: { layout: 'padded' },
  render: () => <div style={stack}><StateSections /></div>,
};

/** Snapshot: the Default tile, then every section of Content and States, in their order, under the same labels. */
export const Snapshot: Story = {
  name: 'Snapshot (Chromatic)',
  parameters: { chromatic: { disableSnapshot: false, prefersReducedMotion: 'reduce' }, layout: 'padded' },
  render: () => (
    <div style={stack}>
      <Section title="Default" columns={1} tiles={[Default.args as StatTileProps]} />
      <ContentSections />
      <StateSections />
    </div>
  ),
};

export const Contract: Story = {
  name: 'Contract',
  parameters: { layout: 'padded', controls: { disable: true }, actions: { disable: true } },
  render: () => <ContractPage title="StatTile" contract={statTileContract} />,
};
