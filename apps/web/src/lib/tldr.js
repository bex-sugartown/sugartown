/**
 * TL;DR placement (ST-292)
 *
 * The `tldr` field renders as a synthetic `tldr` section so every template places it the
 * same way and PageSections draws it with the design-system Callout `summary` variant.
 *
 * Placement (approved vspec, 2026-12-02):
 *   1. after a leading hero, if the list starts with one;
 *   2. after a leading danger or warn calloutSection (a legacy notice reads first);
 *   3. otherwise first.
 * An info callout (the case study Challenge) follows the TL;DR.
 */

const HERO_TYPES = new Set(['heroSection', 'hero'])
const NOTICE_VARIANTS = new Set(['danger', 'warn'])

export function hasTldr(tldr) {
  return Array.isArray(tldr) && tldr.some((b) => b?._type === 'block')
}

export function withTldr(sections, tldr) {
  const list = Array.isArray(sections) ? sections : []
  if (!hasTldr(tldr)) return list
  let i = 0
  if (list[i] && HERO_TYPES.has(list[i]._type)) i++
  if (list[i]?._type === 'calloutSection' && NOTICE_VARIANTS.has(list[i].variant)) i++
  return [...list.slice(0, i), { _type: 'tldr', _key: 'tldr', body: tldr }, ...list.slice(i)]
}
