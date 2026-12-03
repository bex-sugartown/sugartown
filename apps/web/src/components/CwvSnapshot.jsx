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

function DataUnavailable({ reason }) {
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
          <DataUnavailable reason={unavailableReason} />
        )}
      </div>

      {/* Lab vitals tiles — same Lighthouse run as the rings (#309) */}
      {run && (
        <div className={styles.cwvSection}>
          <Grid spacing="0" columns={3} tabletColumns={3} accentTop accentColor="ink">
            {['lcp', 'cls', 'tbt'].map((key) => (
              <CwvTile key={key} metricKey={key} value={run[key]} sub={tileSub} />
            ))}
          </Grid>
        </div>
      )}

    </div>
  )
}
