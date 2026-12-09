/**
 * person.js — Stage 5: Person/Profile helpers
 *
 * Centralizes all author/person utility logic for the frontend.
 * All components that render author attribution should use these helpers
 * rather than duplicating logic.
 *
 * Author shape (from PERSON_FRAGMENT in queries.js):
 * {
 *   _id: string
 *   name: string              // Full legal name (resume/formal contexts)
 *   shortName: string|null    // Preferred byline name (article attribution)
 *   slug: string
 *   titles: string[]          // e.g., ["Content Architect", "Designer"]
 *   primaryTitle: string      // titles[0] — convenience alias
 *   image: { asset: { _id, url }, alt: string } | null
 *   links: Array<{ label, url, kind }> | null
 * }
 */

/**
 * getPrimaryAuthor(authors)
 *
 * Returns the first author from an authors[] array.
 * Handles null/undefined gracefully.
 *
 * @param {Array|null|undefined} authors
 * @returns {object|null}
 */
export function getPrimaryAuthor(authors) {
  if (!Array.isArray(authors) || authors.length === 0) return null
  return authors[0]
}

/**
 * getAuthorByline(authors)
 *
 * Returns the display name of the primary author for a byline.
 * All content docs should have authors[] set (backfilled by
 * backfill-default-author.js migration).
 *
 * @param {Array|null|undefined} authors - from authors[]->
 * @returns {string|null} display name, or null if no authors
 */
export function getAuthorByline(authors) {
  const primary = getPrimaryAuthor(authors)
  if (primary) return primary.shortName || primary.name
  return null
}
