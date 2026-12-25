import styles from './Avatar.module.css';

export type AvatarSize = 'lg' | 'xl';

export interface AvatarProps {
  /** Image URL — if omitted, initials fallback renders */
  src?: string;
  /** Name used to derive initials when src is absent */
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
  return (
    <div
      className={[styles.avatar, styles[size]].filter(Boolean).join(' ')}
      aria-label={name}
      role="img"
    >
      {src ? (
        <img src={src} alt={name} className={styles.image} />
      ) : (
        <span className={styles.initials} aria-hidden="true">
          {getInitials(name)}
        </span>
      )}
    </div>
  );
}
