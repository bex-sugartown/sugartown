import { useState } from 'react';
import styles from './Avatar.module.css';

export type AvatarSize = 'lg' | 'xl';

export interface AvatarProps {
  /** Image URL. Initials are drawn when it is missing or does not load (#510). */
  src?: string;
  /** The person's name: the accessible name, and the source of the initials. */
  name: string;
  /** `lg` is 40px, for a list of people; `xl` is 88px, for a profile page. */
  size?: AvatarSize;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function Avatar({ src, name, size = 'xl' }: AvatarProps) {
  // The address that failed, not a flag, so a new `src` is tried again.
  const [failedSrc, setFailedSrc] = useState<string>();

  return (
    <div
      className={[styles.avatar, styles[size]].filter(Boolean).join(' ')}
      aria-label={name}
      role="img"
    >
      {src && src !== failedSrc ? (
        <img src={src} alt={name} className={styles.image} onError={() => setFailedSrc(src)} />
      ) : (
        <span className={styles.initials} aria-hidden="true">
          {getInitials(name)}
        </span>
      )}
    </div>
  );
}
