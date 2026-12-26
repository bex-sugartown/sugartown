import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import { example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs'
import StatTileSection from './StatTileSection'

/**
 * ## StatTileSection
 *
 * A row of StatTiles under one SectionLabel. It takes a list of tiles from any source: stats typed in
 * Studio, or figures collected at build time.
 */
function withRouter(StoryFn) { return React.createElement(MemoryRouter, null, React.createElement(StoryFn)) }

const TILES = {
  'Four results': [
    { label: 'Accessibility score', value: '98', sub: '71', body: 'Every template passes at AA.', foot: 'measured' },
    { label: 'Page weight', value: '−42%', body: 'Images now load at the size they are drawn.', foot: 'measured' },
    { label: 'Deploy time', value: '4 min', sub: '18 min', foot: 'observed' },
    { label: 'Lighthouse score', value: '100', sub: '84', foot: 'measured' },
  ],
  'Three linked tiles': [
    { label: 'Release', labelColor: 'brand', valueSize: 'lg', value: 'v0.44.0', body: 'Chip and SegmentedControl rebuilt as one family with a single set of props, and archive and glossary pages aligned to one shell.', clampBody: true, foot: '2026-12-20 · ST-321', href: '/releases' },
    { label: 'Article', labelColor: 'brand', valueSize: 'lg', value: 'Badges, chips and tags', foot: 'Design Systems · Jan 1, 2026', href: '/articles/badges-chips-tags' },
    { label: 'Node', labelColor: 'brand', valueSize: 'lg', loading: true },
  ],
  'Two large figures': [
    { label: 'Components', valueSize: 'display', value: '43' },
    { label: 'Story coverage', valueSize: 'display', value: '100', unit: '%' },
  ],
}

const meta = {
  title: 'Patterns/StatTileSection',
  component: StatTileSection,
  tags: ['autodocs'],
  parameters: { layout: 'padded', chromatic: { prefersReducedMotion: 'reduce' } },
  decorators: [withRouter],
  argTypes: {
    accentColor: { control: { type: 'inline-radio' }, options: ['ink', 'brand'] },
    columns:     { control: { type: 'number', min: 1, max: 4 } },
    footer: noControl('Drawn under the grid, such as a row of links. Shown in No Label.'),
    id: noControl('The anchor id of the section.'),
    className: noControl('Extra class on the outermost element.'),
    tiles: examples(TILES, 'StatTile props for each tile, plus an optional key.'),
    number: { control: 'text', description: 'Section number, such as "§ 03".' },
    name: { control: 'text', description: 'Short section name, beside the number.' },
    title: { control: 'text', description: 'The section heading.' },
    kicker: { control: 'text', description: 'A short note on the right of the label row.' },
  },
}
export default meta

/** Default, four results with explanations and sources, driven by the Controls: try `title`, `kicker` and `accentColor`. */
export const Default = {
  args: {
    name: 'Outcomes',
    kicker: 'Measured 90 days post-launch',
    tiles: example('Four results'),
  },
}

/** Linked tiles, three in a row, the last one still loading. */
export const LinkedTiles = {
  args: {
    name: 'Recently shipped',
    columns: 3,
    tiles: example('Three linked tiles'),
  },
}

/** No label, tiles under a pink rule with a footer: the section draws no SectionLabel when it is given no label text. */
export const NoLabel = {
  args: {
    accentColor: 'brand',
    columns: 2,
    tiles: example('Two large figures'),
    footer: <p>Footer</p>,
  },
}

export const Snapshot = snapshotStory(meta, { Default, LinkedTiles, NoLabel }, { gap: 48 })
