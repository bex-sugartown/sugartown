/**
 * askSite.js — sends one question to /api/answer (#39, #196).
 *
 * Answers are on when the site was built with SITE_ANSWERS_KEY set. Vite passes on only yes or no
 * (vite.config.js), never the key.
 */
export const ANSWERS_ON = Boolean(import.meta.env?.SITE_ANSWERS_ON)

/** The longest question the server takes. */
export const MAX_QUESTION_LENGTH = 300

/**
 * `kind` says who wrote the answer: 'definition' and 'list' come from the content, with no model.
 * `cites` are positions in `sources`, counted from 1.
 * @typedef {{ covered: false } | {
 *   covered: true,
 *   kind: 'definition' | 'list' | 'written',
 *   sentences: { text: string, cites: number[] }[],
 *   sources: { title: string, type: string, href: string }[],
 * }} SiteAnswer
 */

/** @returns {Promise<SiteAnswer>} Throws when no answer came through. */
export async function askSite(question, signal) {
  const response = await fetch('/api/answer', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question }),
    signal,
  })
  if (!response.ok) throw new Error(`/api/answer said ${response.status}`)
  return response.json()
}
