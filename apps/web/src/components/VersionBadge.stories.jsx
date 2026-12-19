import VersionBadge from './VersionBadge'

import { snapshotStory } from '@sugartown/storybook-docs'
/**
 * ## VersionBadge
 *
 * Release kind as a Chip badge (#398), used in the release tables on the
 * governance page and the trust report (ST-228). Toggle the theme to check dark.
 */
const meta = {
  title: 'Components/VersionBadge',
  component: VersionBadge,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    kind: { control: { type: 'radio' }, options: ['minor', 'major', 'patch'], description: 'Release kind. Case-insensitive.' },
  },
};
export default meta;

/** Every kind, plus an unknown kind, which renders with no dot colour. */
export const AllKinds = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
      <VersionBadge kind="minor" />
      <VersionBadge kind="major" />
      <VersionBadge kind="patch" />
      <VersionBadge kind="Hotfix" />
    </div>
  ),
}

// #353: the file's one Chromatic snapshot, built from the stories above.
export const Snapshot = snapshotStory(meta, { AllKinds })
