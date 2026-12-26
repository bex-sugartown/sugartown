import { useState } from 'react'
import AlphaFilter from './AlphaFilter'

import { example, examples, noControl, snapshotStory } from '@sugartown/storybook-docs'
const SAMPLE_LETTERS = new Set(['A', 'B', 'C', 'D', 'E', 'M', 'N', 'R', 'S', 'T', 'Z'])
const ALL_LETTERS = new Set('#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''))
const LETTER_OPTIONS = ['All', ...'#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')]

// Holds the selection so a click works. It forwards `activeLetters` (a list or a Set) and the
// starting `filterLetter`, so the Controls act on the same props the component takes.
function AlphaFilterDemo({ activeLetters = SAMPLE_LETTERS, filterLetter: rawLetter = null }) {
  // The Controls map "All" to null, but the Snapshot story passes raw args, so map it here too.
  const filterLetter = rawLetter === 'All' ? null : rawLetter
  const [filter, setFilter] = useState(filterLetter)
  // A Control change to filterLetter resets the selection (adjusting state during render, no effect).
  const [seen, setSeen] = useState(filterLetter)
  if (seen !== filterLetter) { setSeen(filterLetter); setFilter(filterLetter) }
  return (
    <AlphaFilter
      activeLetters={new Set(activeLetters)}
      filterLetter={filter}
      onSelect={(l) => setFilter(l === filter ? null : l)}
    />
  )
}

const meta = {
  title: 'Patterns/AlphaFilter',
  component: AlphaFilterDemo,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    activeLetters: examples({ 'Some letters': SAMPLE_LETTERS, 'Every letter': ALL_LETTERS, 'No letters': new Set() }, 'Letters with at least one item; the rest render inactive.'),
    filterLetter: {
      control: 'select',
      options: LETTER_OPTIONS,
      mapping: { All: null },
      description: 'The selected letter. "All" selects none.',
    },
    onSelect: noControl('Called with the letter when one is chosen.'),
  },
};
export default meta;

/** Default, one AlphaFilter driven by the Controls: try the active letters and the selected letter, then click a letter. */
export const Default = { args: { activeLetters: example('Some letters'), filterLetter: 'All' } }

// ─── Full strip — all letters active ─────────────────────────────────────────

function AllActiveStory() {
  const [filter, setFilter] = useState(null)
  return (
    <AlphaFilter
      activeLetters={ALL_LETTERS}
      filterLetter={filter}
      onSelect={(l) => setFilter(l === filter ? null : l)}
    />
  )
}
export const AllActive = { render: () => <AllActiveStory /> }

// ─── Partial strip — some letters inactive ────────────────────────────────────

function PartialActiveStory() {
  const [filter, setFilter] = useState(null)
  return (
    <AlphaFilter
      activeLetters={SAMPLE_LETTERS}
      filterLetter={filter}
      onSelect={(l) => setFilter(l === filter ? null : l)}
    />
  )
}
export const PartialActive = { render: () => <PartialActiveStory /> }

// ─── Filtered state — letter selected ────────────────────────────────────────

function FilteredStory() {
  const [filter, setFilter] = useState('S')
  return (
    <AlphaFilter
      activeLetters={SAMPLE_LETTERS}
      filterLetter={filter}
      onSelect={(l) => setFilter(l === filter ? null : l)}
    />
  )
}
export const Filtered = { render: () => <FilteredStory /> }

// ─── No active letters — all inactive ────────────────────────────────────────

export const NoResults = {
  render: () => (
    <AlphaFilter
      activeLetters={new Set()}
      filterLetter={null}
      onSelect={() => {}}
    />
  ),
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { Default, AllActive, PartialActive, Filtered, NoResults })
