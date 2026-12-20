import React, { useCallback, useRef } from 'react';
import styles from './SegmentedControl.module.css';
import { Chip } from '../Chip/Chip';
import { IconButton } from '../IconButton/IconButton';

export interface SegmentOption {
  /** Text label — required for the "chip" variant, optional for the "icon" variant */
  label?: string;
  /** Icon element — rendered instead of / alongside label */
  icon?: React.ReactNode;
  value: string;
  /** Accessible label when icon has no visible text */
  ariaLabel?: string;
  /**
   * Destination. When any option has an href the group is a set of views, not a radio group:
   * options with an href render as links (aria-current="page" when active), the rest as buttons
   * (aria-pressed), and arrow-key selection is off (ST-251).
   */
  href?: string;
}

export interface SegmentedControlProps {
  options: SegmentOption[];
  value: string;
  onChange: (value: string) => void;
  /**
   * "chip" — joined Chips with text labels (default; CWV mobile/desktop toggle, archive sort)
   * "icon" — spaced IconButtons (archive grid/list/graph toggle)
   */
  variant?: 'chip' | 'icon';
  /** Accessible label for the control group */
  'aria-label'?: string;
  /**
   * Sort direction of the active option ("chip" only). Shows an arrow in the active
   * segment and adds the direction to its accessible name. The parent flips it when the
   * active option is chosen again, since onChange fires with the same value (ST-275).
   */
  activeDirection?: 'asc' | 'desc';
  /** Which side of the label an option's icon sits on ("chip" only). Same prop and default as Chip. */
  iconPosition?: 'start' | 'end';
}

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  options,
  value,
  onChange,
  variant = 'chip',
  'aria-label': ariaLabel = 'View options',
  activeDirection,
  iconPosition = 'start',
}) => {
  const hasLinks = options.some((o) => o.href);
  const groupRef = useRef<HTMLDivElement>(null);
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const idx = options.findIndex((o) => o.value === value);
      let next = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % options.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + options.length) % options.length;
      if (next < 0) return;
      e.preventDefault();
      onChange(options[next].value);
      // Selection follows focus: move focus to the newly checked radio (#430). A tabindex of -1 still takes focus from script.
      groupRef.current?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
    },
    [options, value, onChange]
  );

  const groupClass = variant === 'chip' ? styles.group : styles.iconGroup;

  return (
    <div
      ref={groupRef}
      role={hasLinks ? 'group' : 'radiogroup'}
      aria-label={ariaLabel}
      className={groupClass}
      onKeyDown={hasLinks ? undefined : handleKeyDown}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        const showDirection = isActive && variant === 'chip' && activeDirection;
        const directionName = activeDirection === 'asc' ? 'ascending' : 'descending';
        const accessibleName = showDirection
          ? `${opt.ariaLabel ?? opt.label}, ${directionName}`
          : opt.ariaLabel ?? opt.label;
        // Radio groups: a radio per option with a roving tabindex. Link groups: links (aria-current) and
        // buttons (aria-pressed); Chip and IconButton set those themselves.
        const radio = !hasLinks && !opt.href;

        if (variant === 'icon') {
          return (
            <IconButton
              key={opt.value}
              href={opt.href}
              selected={isActive}
              aria-label={accessibleName ?? ''}
              onClick={() => onChange(opt.value)}
              {...(radio ? { role: 'radio', 'aria-checked': isActive, 'aria-pressed': undefined, tabIndex: isActive ? 0 : -1 } : {})}
            >
              {opt.icon}
            </IconButton>
          );
        }

        return (
          <Chip
            key={opt.value}
            variant="tag"
            size="sm"
            lift={false}
            href={opt.href}
            aria-current={opt.href && isActive ? 'page' : undefined}
            isActive={isActive}
            icon={opt.icon}
            iconPosition={iconPosition}
            aria-label={accessibleName}
            onClick={() => onChange(opt.value)}
            {...(radio ? { role: 'radio' as const, 'aria-checked': isActive, tabIndex: isActive ? 0 : -1 } : {})}
          >
            {opt.label}
            {showDirection && <span aria-hidden="true">{activeDirection === 'asc' ? '↑' : '↓'}</span>}
          </Chip>
        );
      })}
    </div>
  );
};
