// Release kind to Chip badge props (#414, from VersionBadge): major and minor use a pink dot,
// patch a grey one. An unknown kind gets no dot. Spread onto <Chip variant="badge" size="sm">.
const KIND_PROPS = {
  major: { color: 'pink' },
  minor: { color: 'pink' },
  patch: { color: 'grey' },
}

export function releaseKindChipProps(kind) {
  const key = kind?.toLowerCase()
  return { ...KIND_PROPS[key], children: key }
}
