// Release kind to Chip badge props (#414, from VersionBadge): major and minor use a status dot,
// patch a grey one. An unknown kind gets no dot. Spread onto <Chip variant="badge" size="sm">.
const KIND_PROPS = {
  major: { status: 'evergreen' },
  minor: { status: 'validated' },
  patch: { color: 'grey' },
}

export function releaseKindChipProps(kind) {
  const key = kind?.toLowerCase()
  return { ...KIND_PROPS[key], children: key }
}
