/**
 * CwvSnapshot — CWV Snapshot report block for TrustReportSection (SUG-100).
 *
 * Renders 4 Lighthouse score rings (Performance / Accessibility / Best Practices / SEO)
 * and 3 lab vitals tiles (LCP / CLS / TBT) with a mobile/desktop form-factor toggle.
 *
 * Data source: stats.perf.runs[cwvUrl], Lighthouse lab data from the daily stats run
 * (.github/workflows/stats.yml). perf.js slots the two passes by form factor.
 *
 * #309: no hard-coded fallbacks. A May 2026 snapshot (PERF_BACKUP) and an invented
 * CrUX baseline (CRUX_BACKUP) used to render whenever real data was missing, under a
 * "Live data" label. CrUX has returned no-data for this origin every day since May
 * (too little traffic), so the tiles now show lab vitals. INP needs a real interaction,
 * so TBT stands in for it in the lab. A missing form factor shows DataUnavailable,
 * never the other form factor's numbers.
 *
 * ST-310: a second row shows real-user field vitals (LCP, CLS, INP) from stats.fieldVitals, the
 * site's own consent-gated beacon reduced to p75 over 28 days by scripts/stats/field-vitals.js.
 * Each tile shows its sample size; a metric under the minimum shows how many visits it has, and
 * when all three are under it the row is one notice. Spec: docs/shipped/ST-310 vspec.
 */
import { useState } from 'react'
import stats from '../generated/stats.json'
import { formatMeasuredDate } from '../lib/stats'
import { ScoreRing, SegmentedControl, Grid } from '@sugartown/design-system'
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
const FIELD_WINDOW_DAYS = 28

// "11 Nov to 8 Dec 2026"; the first year is dropped when both ends share it.
function formatRange(from, to) {
  const a = formatMeasuredDate(from)
  const b = formatMeasuredDate(to)
  if (!a || !b) return null
  return `${a.slice(-4) === b.slice(-4) ? a.slice(0, -5) : a} to ${b}`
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

function badgeClass(rating) {
  return `${styles.cwvTileBadge} ${styles[`badge${rating.charAt(0).toUpperCase() + rating.slice(1)}`] ?? ''}`
}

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
      {rating && <span className={badgeClass(rating)}>{rating === 'warn' ? 'needs improvement' : rating}</span>}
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

function DataUnavailable({ reason, children }) {
  if (children) {
    return (
      <div className={styles.unavailable}>
        <span className={styles.unavailableIcon} aria-hidden="true">◦</span>
        <span className={styles.unavailableText}>{children}</span>
      </div>
    )
  }
  return (
    <div className={styles.unavailable}>
      <span className={styles.unavailableIcon} aria-hidden="true">◦</span>
      <span className={styles.unavailableText}>
        {reason === 'no-form-factor'
          ? 'No Lighthouse run for this device in the latest stats collection.'
          : reason === 'no-lhci'
          ? 'Lighthouse data not available — run the stats pipeline to populate scores.'
          : 'Performance data not available.'}
      </span>
    </div>
  )
}

export default function CwvSnapshot({ section }) {
  const { defaultFormFactor = 'desktop', cwvUrl } = section ?? {}

  // ── Lighthouse lab data, real CI runs only ────────────────────────────────
  const perfRuns = stats.perf?.stale ? {} : (stats.perf?.runs ?? {})
  const runKey = cwvUrl ?? 'https://sugartown.io'
  // Try exact key, then with/without trailing slash
  const runFlat = perfRuns[runKey]
    ?? perfRuns[runKey + '/']
    ?? perfRuns[runKey.replace(/\/$/, '')]
    ?? null
  // Open on a form factor that has data, so a missing pass is not the first thing shown.
  const [formFactor, setFormFactor] = useState(() =>
    runFlat?.[defaultFormFactor] ? defaultFormFactor
      : (Object.keys(FORM_FACTOR_OPTIONS_BY_VALUE).find((ff) => runFlat?.[ff]) ?? defaultFormFactor))

  // Per-form-factor only: the flat fields mirror whichever pass ran, so falling back
  // to them made Desktop silently show mobile scores (#309).
  const run = runFlat?.[formFactor] ?? null
  const unavailableReason = !runFlat ? 'no-lhci' : 'no-form-factor'
  const measured = formatMeasuredDate(run?.fetchTime ?? stats.perf?.fetchedAt)
  const tileSub = measured ? `lab · ${measured}` : 'lab'

  // ── Real-user field data (ST-310) ──────────────────────────────────────────
  // Missing or stale with no window means nothing was measured: show no count, since
  // "0 of 50" would claim a measurement that never ran (ship review 2026-12-10).
  const field = stats.fieldVitals?.window ? stats.fieldVitals : null
  const fieldMin = field?.minSamples ?? FIELD_MIN_DEFAULT
  const fieldRange = field ? formatRange(field.window.from, field.window.to) : null
  const fieldFor = (key) => field?.[formFactor]?.[key] ?? { p75: null, n: 0 }
  const anyField = FIELD_METRICS.some((key) => fieldFor(key).p75 != null)
  // The notice speaks for all three metrics, so it reports the closest one to the minimum.
  const fieldMaxN = Math.max(...FIELD_METRICS.map((key) => fieldFor(key).n ?? 0))

  return (
    <div className={styles.root}>
      {/* Form-factor toggle — re-enabled SUG-117 (LHCI mobile throttling fixed) */}
      <div className={styles.toggleRow}>
        <SegmentedControl
          options={FORM_FACTOR_OPTIONS}
          value={formFactor}
          onChange={setFormFactor}
        />
      </div>

      {/* Score rings — Lighthouse lab scores */}
      <div className={styles.ringsSection}>
        {run ? (
          <div className={styles.ringGrid}>
            <ScoreRing score={run.performance ?? 0}   label="Performance" />
            <ScoreRing score={run.accessibility ?? 0} label="Accessibility" />
            <ScoreRing score={run.bestPractices ?? 0} label="Best Practices" />
            <ScoreRing score={run.seo ?? 0}           label="SEO" />
          </div>
        ) : (
          <>
            {/* No run: the Lab row keeps its label, like Field (ST-310, Bex 2026-12-09) */}
            <TileGroupLabel name="Lab" meta="one Lighthouse run" />
            <DataUnavailable reason={unavailableReason} />
          </>
        )}
      </div>

      {/* Lab vitals tiles — same Lighthouse run as the rings (#309) */}
      {run && (
        <div className={styles.cwvSection}>
          <TileGroupLabel name="Lab" meta={measured ? `one Lighthouse run, ${measured}` : 'one Lighthouse run'} />
          <Grid spacing="0" columns={3} tabletColumns={3} accentTop accentColor="ink">
            {['lcp', 'cls', 'tbt'].map((key) => (
              <CwvTile key={key} metricKey={key} value={run[key]} sub={tileSub} />
            ))}
          </Grid>
        </div>
      )}

      {/* Field vitals tiles — real visitors, p75 (ST-310) */}
      <div className={styles.cwvSection}>
        <TileGroupLabel
          name="Field"
          meta={`real visitors, p75 · ${fieldRange ?? `last ${FIELD_WINDOW_DAYS} days`}`}
        />
        {anyField ? (
          <Grid spacing="0" columns={3} tabletColumns={3} accentTop accentColor="ink">
            {FIELD_METRICS.map((key) => {
              const { p75, n } = fieldFor(key)
              return (
                <CwvTile
                  key={key}
                  metricKey={key}
                  value={p75}
                  sub={p75 != null ? `p75 · ${n} visits` : `${n} of ${fieldMin} visits`}
                />
              )
            })}
          </Grid>
        ) : !field ? (
          <DataUnavailable>
            Real-user figures are not measured yet for {DEVICE_WORD[formFactor]}.
          </DataUnavailable>
        ) : (
          <DataUnavailable>
            Not enough visits yet for real-user figures on {DEVICE_WORD[formFactor]}: {fieldMaxN} of {fieldMin} in the
            last {FIELD_WINDOW_DAYS} days. They appear once there are {fieldMin}.
          </DataUnavailable>
        )}
      </div>

    </div>
  )
}
