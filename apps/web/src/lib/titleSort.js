/**
 * titleSort.js — article-insensitive title comparison for alphabetical lists.
 * Archives use it (archiveSort.js); the glossary and taxonomy lists do not yet.
 *
 * A leading "The", "A" or "An" is a non-filing word: it is shown, but the
 * title files under the next word ("The Agentic Caucus" sorts under A).
 * Comparison is case- and accent-insensitive and orders numbers naturally.
 * Known limit: "A" used as a word, not an article, is stripped too ("A to Z of
 * Headless" files under T).
 */

const LEADING_ARTICLE = /^(the|a|an)\s+/i

/** The string a title files under: leading article removed, lowercased. */
export function titleSortKey(title) {
  const s = String(title ?? '').trim()
  return s.replace(LEADING_ARTICLE, '').toLowerCase()
}

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true })

/** Compare two titles A to Z, ignoring a leading article. Full titles break ties. */
export function compareTitles(a, b) {
  return collator.compare(titleSortKey(a), titleSortKey(b)) || collator.compare(String(a ?? ''), String(b ?? ''))
}
