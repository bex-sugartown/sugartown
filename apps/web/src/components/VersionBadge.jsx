import { Chip } from '@sugartown/design-system'

// Release kind to Chip badge props (#398): same three hues the tinted pills used.
const KIND_PROPS = {
  major: { status: 'evergreen' },
  minor: { status: 'validated' },
  patch: { color: 'grey' },
}

/**
 * VersionBadge — release kind (minor, major, patch) as a Chip badge (ST-228, #398).
 * One copy for the release tables in TrustReportSection and GovernancePage.
 * An unknown kind renders the badge with no dot colour.
 */
export default function VersionBadge({ kind }) {
  const key = kind?.toLowerCase()
  return (
    <Chip variant="badge" size="sm" {...KIND_PROPS[key]}>
      {key}
    </Chip>
  )
}
