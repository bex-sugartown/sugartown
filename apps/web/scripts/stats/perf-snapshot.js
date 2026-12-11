/**
 * perf-snapshot.js — the monthly §04 site-performance snapshot (ST-347).
 *
 * §04 shows one dated report per month: Lab (Lighthouse) and Field (real visitors who engaged)
 * taken together on the 1st, covering the previous calendar month. The daily stats run calls
 * buildPerfSnapshot(); it returns the previous snapshot unchanged on every day but the one that
 * takes the next. Reader (Phase 2): src/components/CwvSnapshot.jsx.
 *
 * Rules, in order:
 *   1. A full snapshot of the previous month already exists: keep it, byte for byte.
 *   2. Day 1 to FULL_BUILD_LAST_DAY, fresh Lab and Field data: take the full previous month.
 *      Before the last day it waits for a Lighthouse result with both devices, so a flaky
 *      mobile pass is not frozen into the month (ship review).
 *      (Beacons are kept 35 days, so the whole previous month is still readable up to the 4th.)
 *   3. Any full snapshot exists, or a partial one of the previous month: keep it. After 35 days
 *      §04 labels it out of date. (A partial previous month is never replaced by a partial of
 *      this month: that would drop the previous month entirely if days 1 to 4 all failed.)
 *   4. No full snapshot yet: take the current month to date, marked partial, rebuilt daily
 *      (Bex, 2026-12-11: show dated data from the first month, not "no data" until the 1st).
 *
 * Shape (stats.perfSnapshot):
 * {
 *   period: 'YYYY-MM', partial: boolean, takenAt: ISO,
 *   lab:   { fetchedAt, runs },                      // stats.perf, as perf.js wrote it that day
 *   field: { minSamples, window, firstDay, mobile, desktop }  // p75 whenever n >= 1
 * }
 */
import { periodOf, previousPeriod, MIN_SAMPLES, FULL_BUILD_LAST_DAY } from './field-vitals.js'

export { FULL_BUILD_LAST_DAY }

/** True when some page has both a mobile and a desktop Lighthouse run. */
const hasBothDevices = (runs) => Object.values(runs ?? {}).some((r) => r?.mobile && r?.desktop)

function take(period, partial, { now, perf, fieldVitals }) {
  return {
    period,
    partial,
    takenAt: now.toISOString(),
    lab: { fetchedAt: perf.fetchedAt ?? null, runs: perf.runs ?? {} },
    field: { minSamples: fieldVitals.minSamples ?? MIN_SAMPLES, ...fieldVitals.months[period] },
  }
}

/**
 * @param now          Date of this run
 * @param previous     the last snapshot written, or undefined
 * @param perf         stats.perf from this run
 * @param fieldVitals  stats.fieldVitals from this run
 * @param fresh        { perf, fieldVitals }: true when the collector succeeded this run
 *                     (a fallback to last-good data never takes a snapshot)
 */
export function buildPerfSnapshot({ now, previous, perf, fieldVitals, fresh }) {
  const prev = previousPeriod(now)
  const current = periodOf(now)
  const canTake = Boolean(fresh?.perf && fresh?.fieldVitals && perf?.runs && fieldVitals?.months)
  const args = { now, perf, fieldVitals }

  if (previous && !previous.partial && previous.period === prev) return previous
  const day = now.getUTCDate()
  if (canTake && day <= FULL_BUILD_LAST_DAY && fieldVitals.months[prev] &&
      (hasBothDevices(perf.runs) || day === FULL_BUILD_LAST_DAY)) return take(prev, false, args)
  if (previous && (!previous.partial || previous.period === prev)) return previous
  if (canTake && fieldVitals.months[current]) return take(current, true, args)
  return previous ?? null
}
