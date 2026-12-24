import styles from './Skeleton.module.css';

export type SkeletonVariant = 'text' | 'block' | 'circle';

export interface SkeletonProps {
  variant?: SkeletonVariant;
  /** Width as a CSS value — defaults vary by variant */
  width?: string;
  /** Height as a CSS value — defaults vary by variant */
  height?: string;
  className?: string;
}

/**
 * Skeleton: a moving placeholder for a line, a block or a circle while content loads.
 *
 * Kept with no production use (#485, 2026-12-24): it is the only general loading placeholder.
 * StatTile draws its own loading state.
 */
export function Skeleton({ variant = 'text', width, height, className }: SkeletonProps) {
  return (
    <div
      className={[styles.skeleton, styles[variant], className].filter(Boolean).join(' ')}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}
