/**
 * registryStory — the one-line description of each component registry section (#578).
 *
 * Read top to bottom they tell a short story, from contract to finished page, in §02 of
 * /platform/design-system. Each key is a section heading in
 * docs/conventions/component-registry.md, in the same order; registryStory.test.js fails when the
 * two disagree.
 *
 * @type {Record<string, string>}
 */
export const REGISTRY_STORY = {
  'Contracts': 'What each component is for, and what it isn’t.',
  'Shared components': 'The building blocks, ready for any app to use.',
  'Website only': 'The few that belong to this site alone.',
  'App composites': 'Blocks joined into bigger pieces, such as cards, lists and forms.',
  'Page sections': 'Pieces an editor can add to a page in the CMS.',
  'Regions': 'The frame around a page: header, hero, menus and footer.',
  'Pages': 'Everything in its place. The end.',
}
