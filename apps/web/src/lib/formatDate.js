/**
 * formatDate — the stored calendar day, in every viewer's timezone (#238)
 *
 * Sanity holds dates three ways: date-only ('2025-11-14'), midnight UTC
 * ('2026-05-22T00:00:00.000Z') and real times. `new Date()` reads all three as UTC
 * instants, so formatting in the viewer's timezone shows the day before for
 * anyone west of UTC. Formatting in UTC shows the day that was stored, and the
 * prerendered HTML matches what the browser renders.
 *
 * @param {string|Date|null|undefined} value
 * @param {Intl.DateTimeFormatOptions} [options] default: 14 Nov 2025
 * @param {string} [locale] default: en-GB
 * @returns {string|null} null when value is empty or not a date
 */
export function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }, locale = 'en-GB') {
  if (!value) return null
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString(locale, { ...options, timeZone: 'UTC' })
}
