import React from 'react';
import styles from './Swatch.module.css';

export interface SwatchProps {
  /** CSS color value for the swatch dot. The label stays on the text colour so it keeps 4.5:1 (ST-270). null = outlined empty square. */
  color: string | null;
  /** Text label rendered beside the swatch. */
  label: string;
}

export const Swatch: React.FC<SwatchProps> = ({ color, label }) => {
  return (
    <span className={styles.swatch}>
      <span
        className={color ? styles.dot : `${styles.dot} ${styles.dotOutlined}`}
        style={color ? { background: color } : undefined}
        aria-hidden="true"
      />
      {label}
    </span>
  )
}
