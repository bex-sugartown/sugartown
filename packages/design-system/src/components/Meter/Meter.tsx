import styles from './Meter.module.css';

export interface MeterSegment {
  /** Names the segment in the legend and in the bar's accessible name. */
  label: string;
  /** The segment's share of the bar, as a count. Widths are each value over the sum of all values. */
  value: number;
  /** A CSS colour, normally a token reference such as `var(--st-color-accent)`. */
  color: string;
}

interface MeterBaseProps {
  /** Accessible name, required for screen readers. The single-value form also draws it above the bar. */
  label: string;
  className?: string;
}

/** One value in a range, drawn as a filled bar. */
interface MeterValueProps extends MeterBaseProps {
  /** Current value. A type error with `segments`. */
  value: number;
  /** Minimum value. A type error with `segments`. */
  min?: number;
  /** Maximum value. A type error with `segments`. */
  max?: number;
  /** Whether to show the percentage as text. A type error with `segments`. */
  showValue?: boolean;
  segments?: never;
}

/** A total split into named parts, drawn as a segmented bar with its legend (#476). */
interface MeterSegmentsProps extends MeterBaseProps {
  /** The parts of the whole. The legend is always drawn, because colour alone does not name a segment. */
  segments: MeterSegment[];
  value?: never;
  min?: never;
  max?: never;
  showValue?: never;
}

export type MeterProps = MeterValueProps | MeterSegmentsProps;

export function Meter({ value, min = 0, max = 100, label, showValue = false, segments, className }: MeterProps) {
  if (segments) {
    const total = segments.reduce((sum, segment) => sum + segment.value, 0);
    const readout = segments.map((segment) => `${segment.label} ${segment.value}`).join(', ');

    return (
      <div className={className}>
        {/* role="meter" allows one value only, so the segmented bar is an image with every part in its name. */}
        <div className={styles.segments} role="img" aria-label={`${label}: ${readout}`}>
          {segments.map((segment) => (
            <span
              key={segment.label}
              style={{ width: total > 0 ? `${(segment.value / total) * 100}%` : 0, background: segment.color }}
            />
          ))}
        </div>
        <ul className={styles.legend}>
          {segments.map((segment) => (
            <li key={segment.label} className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: segment.color }} aria-hidden="true" />
              {segment.label}
              <span className={styles.legendValue}>{segment.value}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const clampedValue = Math.min(Math.max(value, min), max);
  const percentage = ((clampedValue - min) / (max - min)) * 100;

  return (
    <div className={[styles.meter, className].filter(Boolean).join(' ')}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.track} role="meter" aria-valuenow={clampedValue} aria-valuemin={min} aria-valuemax={max} aria-label={label}>
        <div className={styles.fill} style={{ width: `${percentage}%` }} />
      </div>
      {showValue && (
        <span className={styles.value} aria-hidden="true">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}
