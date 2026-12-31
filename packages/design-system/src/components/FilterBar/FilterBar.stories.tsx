import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { FilterBar } from './FilterBar';
import type { FilterModel } from './FilterBar';

import { example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs'
/**
 * ## FilterBar
 *
 * No variant prop: FilterBar has a single visual form. LongGroup shows what a group past eight options adds (#609).
 *
 * Each facet (`filterModel.facets[]`) renders as a `<fieldset>` of
 * checkboxes — every facet supports selecting more than one option at
 * once (multi-select), not just "tags". The Default story below has two
 * Category options checked simultaneously to show this.
 */

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_FILTER_MODEL: FilterModel = {
  facets: [
    {
      id: 'projects',
      label: 'Project',
      options: [
        { id: 'proj-1', label: 'Brand Strategy',  slug: 'brand-strategy',  count: 12, colorHex: '#7C3AED' },
        { id: 'proj-2', label: 'Web Platform',     slug: 'web-platform',    count: 8,  colorHex: '#0891B2' },
        { id: 'proj-3', label: 'Design System',    slug: 'design-system',   count: 21, colorHex: '#D97706' },
      ],
    },
    {
      id: 'categories',
      label: 'Category',
      options: [
        { id: 'cat-1', label: 'Engineering',   slug: 'engineering',   count: 15 },
        { id: 'cat-2', label: 'Strategy',      slug: 'strategy',      count: 7  },
        { id: 'cat-3', label: 'Research',      slug: 'research',      count: 4  },
      ],
    },
    {
      id: 'tags',
      label: 'Tag',
      options: [
        { id: 'tag-1', label: 'accessibility', slug: 'accessibility', count: 9  },
        { id: 'tag-2', label: 'performance',   slug: 'performance',   count: 5  },
        { id: 'tag-3', label: 'typography',    slug: 'typography',    count: 11 },
        { id: 'tag-4', label: 'tokens',        slug: 'tokens',        count: 3  },
      ],
    },
  ],
};

// A facet longer than eight, with one ticked option past the eighth (#609).
const LONG_FACET = {
  id: 'tools',
  label: 'Tool / Platform',
  options: ['Sanity', 'React', 'Figma', 'Netlify', 'Storybook', 'Vite', 'Shopify', 'Contentful', 'Jira', 'Miro', 'Notion', 'Vercel']
    .map((label, i) => ({ id: label, label, slug: label.toLowerCase(), count: 24 - i * 2 })),
};

const CHECKED = {
  'Four checked': { categories: ['engineering', 'strategy'], projects: ['brand-strategy'], tags: ['accessibility'] },
  'None checked': {},
};

// Holds the checked values so a click works. It takes the component's own `filterModel` and `activeFilters`,
// so the Controls act on them; a Control change to `activeFilters` resets the boxes.
function FilterBarDemo({ filterModel, activeFilters: start }: Pick<React.ComponentProps<typeof FilterBar>, 'filterModel' | 'activeFilters'>) {
  const [active, setActive] = useState<Record<string, string[]>>(start);
  const [seen, setSeen] = useState(start);
  if (seen !== start) { setSeen(start); setActive(start); }
  return (
    <FilterBar
      filterModel={filterModel}
      activeFilters={active}
      onFilterChange={(facetId, value, checked) =>
        setActive((prev) => {
          const current = prev[facetId] ?? [];
          return { ...prev, [facetId]: checked ? [...current, value] : current.filter((v) => v !== value) };
        })
      }
      onClearAll={() => setActive({})}
    />
  );
}

// ─── Meta ─────────────────────────────────────────────────────────────────────

const meta: Meta<typeof FilterBarDemo> = {
  title: 'Patterns/FilterBar',
  component: FilterBarDemo,
  tags: ['autodocs'],
  argTypes: {
    filterModel: examples(
      { 'Three facets': MOCK_FILTER_MODEL, 'One facet': { facets: MOCK_FILTER_MODEL.facets.slice(0, 1) }, 'Long facet': { facets: [LONG_FACET] } },
      'The facets, each { id, label, options }; each option is { id, label, slug?, count, colorHex? }. Renders nothing when null or empty.',
    ),
    activeFilters: examples(CHECKED, 'The checked values by facet id. A facet can have more than one, because every facet is a set of checkboxes.'),
    onFilterChange: noControl('Called with the facet id, the value and whether it is now checked.'),
    onClearAll: noControl('Called by the Clear all button.'),
  },
  parameters: {
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '280px' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof FilterBarDemo>;

// ─── Stories ──────────────────────────────────────────────────────────────────

/** Default, one FilterBar driven by the Controls: try fewer facets, or start with nothing checked. Two Category boxes are checked, because a facet takes more than one. */
// #50 Phase 1: a facet is multi-select, unchecking removes one value, and Clear all empties every facet.
export const Default: Story = {
  args: { filterModel: example('Three facets'), activeFilters: example('Four checked') },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const engineering = canvas.getByRole('checkbox', { name: /^Engineering/ });
    const strategy = canvas.getByRole('checkbox', { name: /^Strategy/ });
    const research = canvas.getByRole('checkbox', { name: /^Research/ });

    await expect(engineering).toBeChecked();
    await expect(strategy).toBeChecked();
    await expect(research).not.toBeChecked();

    await userEvent.click(research);
    await expect(research).toBeChecked();
    await expect(engineering).toBeChecked();

    await userEvent.click(engineering);
    await expect(engineering).not.toBeChecked();

    await userEvent.click(canvas.getByRole('button', { name: 'Clear all filters' }));
    for (const box of canvas.getAllByRole('checkbox')) {
      await expect(box).not.toBeChecked();
    }
  },
};

/** A group longer than eight closes to eight plus anything ticked, with a button to show the rest. */
export const LongGroup: Story = {
  args: { filterModel: example('Long facet'), activeFilters: { tools: ['notion'] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(9);
    await userEvent.click(canvas.getByRole('button', { name: 'Show all 12, Tool / Platform' }));
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(12);
    await userEvent.click(canvas.getByRole('button', { name: 'Show fewer, Tool / Platform' }));
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(9);
  },
};

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, LongGroup })
