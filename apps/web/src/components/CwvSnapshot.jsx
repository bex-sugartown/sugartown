/**
 * CwvSnapshot — §04 Site performance on /platform/governance (SUG-100, ST-310, ST-347).
 *
 * Renders one monthly snapshot (stats.perfSnapshot, built by scripts/stats/perf-snapshot.js):
 * a Lab row (4 Lighthouse score rings and LCP / CLS / TBT from one simulated run) and a Field row
 * (LCP / CLS / INP at p75 from real visitors who engaged), with a mobile/desktop toggle.
 *
 * ST-347 (vspec docs/drafts/ST-347, signed off 2026-12-11): both rows use one label line, name on
 * the left and "{date or period} · {sample}" on the right, and one tile grid. Every figure carries
 * its date. Field shows its figures at any sample size, keeps its ratings, and adds a note under
 * 50 visits. A snapshot taken more than 35 days ago is labelled out of date above both rows.
 *
 * #309: no hard-coded fallbacks, and a missing form factor shows DataUnavailable, never the
 * other form factor's numbers.
 */
import { useState } from 'react'
import stats from '../generated/stats.json'
import { formatMeasuredDate } from '../lib/stats'
import { Chip, ScoreRing, SegmentedControl, Grid } from '@sugartown/design-system'
import styles from './CwvSnapshot.module.css'

const FORM_FACTOR_OPTIONS = [
  { label: 'Mobile', value: 'mobile' },
  { label: 'Desktop', value: 'desktop' },
]
const FORM_FACTOR_OPTIONS_BY_VALUE = Object.fromEntries(FORM_FACTOR_OPTIONS.map((o) => [o.value, o]))

// Badge thresholds. LCP/CLS: web.dev Core Web Vitals. TBT: Lighthouse scoring
// (good <= 200ms, poor > 600ms).
const CWV_THRESHOLDS = {
  lcp: { good: 2500, poor: 4000, unit: 'ms', label: 'LCP', desc: 'Largest Contentful Paint' },
  cls: { good: 0.1,  poor: 0.25, unit: '',   label: 'CLS', desc: 'Cumulative Layout Shift' },
  tbt: { good: 200,  poor: 600,  unit: 'ms', label: 'TBT', desc: 'Total Blocking Time' },
  inp: { good: 200,  poor: 500,  unit: 'ms', label: 'INP', desc: 'Interaction to Next Paint' },
}
const FIELD_METRICS = ['lcp', 'cls', 'inp']
const DEVICE_WORD = { mobile: 'phones', desktop: 'computers' }
const FIELD_MIN_DEFAULT = 50
const STALE_AFTER_DAYS = 35
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// "November 2026" from "2026-11".
function monthLabel(period) {
  const [y, m] = period.split('-').map(Number)
  return `${MONTHS[m - 1]} ${y}`
}

// The month after "2026-11", as "December".
function nextMonthName(period) {
  const m = Number(period.split('-')[1])
  return MONTHS[m % 12]
}

// "10–14 Dec 2026", "30 Nov – 2 Dec 2026", or "10 Dec 2026" for one day.
function dayRange(from, to) {
  const a = formatMeasuredDate(from)
  const b = formatMeasuredDate(to)
  if (!a || !b) return null
  if (a === b) return b
  const [da, ma, ya] = a.split(' ')
  const [db, mb, yb] = b.split(' ')
  if (ya !== yb) return `${a} – ${b}`
  return ma === mb ? `${da}–${db} ${mb} ${yb}` : `${da} ${ma} – ${b}`
}

// What the Field row covers: the month, or for the first partial month its real days.
function fieldPeriodLabel(snapshot) {
  if (!snapshot.partial) return monthLabel(snapshot.period)
  const w = snapshot.field?.window
  return w ? dayRange(snapshot.field.firstDay ?? w.from, w.to) : monthLabel(snapshot.period)
}

function cwvRating(key, value) {
  if (value == null) return null
  const t = CWV_THRESHOLDS[key]
  if (!t) return null
  if (value <= t.good) return 'good'
  if (value <= t.poor) return 'warn'
  return 'poor'
}

function formatCwvValue(key, value) {
  if (value == null) return { num: '—', unit: '' }
  if (key === 'cls') return { num: value.toFixed(3), unit: '' }
  if (key === 'lcp') return { num: (value / 1000).toFixed(1), unit: 's' }
  return { num: String(Math.round(value)), unit: 'ms' }
}

function ratingClass(rating) {
  if (!rating) return ''
  return styles[`tile${rating.charAt(0).toUpperCase() + rating.slice(1)}`] ?? ''
}

// Rating to Chip badge dot colour (#398). Chip has no good/warn/poor status keys.
const RATING_COLOR = { good: 'lime', warn: 'amber', poor: 'pink' }

function CwvTile({ metricKey, value, sub }) {
  const t = CWV_THRESHOLDS[metricKey]
  const rating = cwvRating(metricKey, value)
  const { num, unit } = formatCwvValue(metricKey, value)
  return (
    <div className={[styles.cwvTile, ratingClass(rating)].filter(Boolean).join(' ')}>
      <span className={styles.cwvTileLabel}>{t.label}</span>
      <div className={styles.cwvTileValue}>
        {num}
        {unit && <span className={styles.cwvTileUnit}>{unit}</span>}
      </div>
      <span className={styles.cwvTileSub}>{sub}</span>
      {rating && (
        <span className={styles.cwvTileBadge}>
          <Chip variant="badge" size="sm" color={RATING_COLOR[rating]}>{rating === 'warn' ? 'needs improvement' : rating}</Chip>
        </span>
      )}
    </div>
  )
}

function TileGroupLabel({ name, meta }) {
  return (
    <div className={styles.tileGroupLabel}>
      <span>{name}</span>
      {meta && <span className={styles.tileGroupMeta}>{meta}</span>}
    </div>
  )
}

function DataUnavailable({ children }) {
  return (
    <div className={styles.unavailable}>
      <span className={styles.unavailableIcon} aria-hidden="true">◦</span>
      <span className={styles.unavailableText}>{children}</span>
    </div>
  )
}

export default function CwvSnapshot({ section }) {
  const { defaultFormFactor = 'desktop', cwvUrl } = section ?? {}
  // Until the first snapshot is deployed, show the daily Lighthouse run, dated, and no Field row
  // (ship review: stats commits do not redeploy the site, so the first snapshot arrives with a push).
  const snapshot = stats.perfSnapshot ?? (stats.perf?.runs ? {
    period: (stats.perf.fetchedAt ?? '').slice(0, 7), partial: true, takenAt: stats.perf.fetchedAt,
    lab: { fetchedAt: stats.perf.fetchedAt, runs: stats.perf.runs }, field: null,
  } : null)

  // ── Lab: the snapshot's Lighthouse runs ────────────────────────────────────
  const labRuns = snapshot?.lab?.runs ?? {}
  const runKey = cwvUrl ?? 'https://sugartown.io'
  // Try exact key, then with/without trailing slash
  const runFlat = labRuns[runKey] ?? labRuns[runKey + '/'] ?? labRuns[runKey.replace(/\/$/, '')] ?? null
  // Open on a form factor that has data, so a missing pass is not the first thing shown.
  const [formFactor, setFormFactor] = useState(() =>
    runFlat?.[defaultFormFactor] ? defaultFormFactor
      : (Object.keys(FORM_FACTOR_OPTIONS_BY_VALUE).find((ff) => runFlat?.[ff]) ?? defaultFormFactor))
  // Per-form-factor only: never the flat fields or the other device (#309, #346).
  const run = runFlat?.[formFactor] ?? null
  const runDate = formatMeasuredDate(run?.fetchTime ?? snapshot?.lab?.fetchedAt)

  // ── Field: engaged real visitors in the snapshot's period ─────────────────
  const field = snapshot?.field ?? null
  const fieldMin = field?.minSamples ?? FIELD_MIN_DEFAULT
  const periodLabel = snapshot ? fieldPeriodLabel(snapshot) : null
  const fieldFor = (key) => field?.[formFactor]?.[key] ?? { p75: null, n: 0 }
  // Visits: LCP and CLS are measured on every engaged visit, INP only when there was a tap or key.
  const visits = Math.max(fieldFor('lcp').n ?? 0, fieldFor('cls').n ?? 0)

  // ── Out of date: the monthly update has not run ───────────────────────────
  // Read in the browser: the site is rebuilt only on a push, so the build date can be weeks old.
  const [now] = useState(() => Date.now())
  const ageDays = snapshot?.takenAt ? (now - Date.parse(snapshot.takenAt)) / 86400000 : 0
  // A partial snapshot of a month that has ended: the full one was not taken on the 1st to the 4th.
  const today = new Date(now)
  const unfinished = Boolean(snapshot?.partial && snapshot.period && snapshot.period < new Date(now).toISOString().slice(0, 7))
  const outOfDate = ageDays > STALE_AFTER_DAYS || (unfinished && today.getUTCDate() > 4)

  return (
    <div className={styles.root}>
      {/* Form-factor toggle — re-enabled SUG-117 (LHCI mobile throttling fixed) */}
      <div className={styles.toggleRow}>
        <SegmentedControl options={FORM_FACTOR_OPTIONS} value={formFactor} onChange={setFormFactor} />
      </div>

      {outOfDate && (
        <div className={styles.staleNotice} role="status">
          <span aria-hidden="true">!</span>
          <span>
            <strong>Out of date.</strong>{' '}
            {unfinished
              ? `This is the ${monthLabel(snapshot.period)} snapshot, taken before the month ended; the full ${MONTHS[Number(snapshot.period.slice(5)) - 1]} snapshot has not been taken.`
              : snapshot.partial
              ? `This is the ${monthLabel(snapshot.period)} snapshot so far; the daily stats update has not run since ${formatMeasuredDate(snapshot.takenAt)}.`
              : `This is the ${monthLabel(snapshot.period)} snapshot; the ${nextMonthName(snapshot.period)} update has not run.`}
          </span>
        </div>
      )}

      {/* Lab: rings and tiles from the same Lighthouse run (#309). Two blocks, so the root's
          gap separates the rings from the tiles. */}
      <div className={styles.ringsSection}>
        <TileGroupLabel name="Lab · one simulated Lighthouse run" meta={runDate ? `Run ${runDate}` : null} />
        {run ? (
          <div className={styles.ringGrid}>
            <ScoreRing score={run.performance ?? null}   label="Performance" />
            <ScoreRing score={run.accessibility ?? null} label="Accessibility" />
            <ScoreRing score={run.bestPractices ?? null} label="Best Practices" />
            <ScoreRing score={run.seo ?? null}           label="SEO" />
          </div>
        ) : (
          <DataUnavailable>
            {snapshot ? `No Lighthouse run for ${DEVICE_WORD[formFactor]} in this snapshot.` : 'No monthly snapshot has been taken yet.'}
          </DataUnavailable>
        )}
      </div>
      {run && (
        <div className={styles.cwvSection}>
          <Grid spacing="0" columns={3} tabletColumns={3} accentTop accentColor="ink">
            {['lcp', 'cls', 'tbt'].map((key) => (
              <CwvTile key={key} metricKey={key} value={run[key]} sub={runDate ? `lab · ${runDate}` : 'lab'} />
            ))}
          </Grid>
        </div>
      )}

      {/* Field: real visitors who engaged, p75 (ST-310, ST-347) */}
      <div className={styles.cwvSection}>
        <TileGroupLabel
          name="Field · real visitors who engaged, p75"
          meta={field ? `${periodLabel} · ${visits} visit${visits === 1 ? '' : 's'}` : null}
        />
        {!field ? (
          <DataUnavailable>Real-user figures are not measured yet.</DataUnavailable>
        ) : visits === 0 ? (
          <DataUnavailable>No engaged visits on {DEVICE_WORD[formFactor]} in {periodLabel}.</DataUnavailable>
        ) : (
          <>
            <Grid spacing="0" columns={3} tabletColumns={3} accentTop accentColor="ink">
              {FIELD_METRICS.map((key) => {
                const { p75, n } = fieldFor(key)
                return (
                  <CwvTile
                    key={key}
                    metricKey={key}
                    value={p75}
                    sub={p75 != null ? `p75 · ${n} visit${n === 1 ? '' : 's'}` : key === 'inp' ? 'no interactions recorded' : 'not measured'}
                  />
                )
              })}
            </Grid>
            {visits < fieldMin && (
              <p className={styles.sampleNote}>
                Too few visits to be representative: {visits} {snapshot.partial && !unfinished ? 'so far this month' : `in ${MONTHS[Number(snapshot.period.slice(5)) - 1]}`}.
                Figures settle at {fieldMin} or more.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
