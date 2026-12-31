/**
 * ThemeToggle — Sugartown Pink Moon
 *
 * Toggles between data-theme="light-pink-moon" and data-theme="dark-pink-moon" on <html>.
 * Persists preference to localStorage['st-theme'].
 * Default: light-pink-moon (set by inline script in index.html).
 *
 * Classic modes (dark/light) are accepted from localStorage for backward compat
 * but the toggle always switches to Pink Moon variants.
 */
import { useState, useEffect, useCallback } from 'react'
import { Sun, Moon } from 'lucide-react'
import { IconButton } from '@sugartown/design-system'
import { useThemeChange } from '../lib/useThemeChange'

const STORAGE_KEY = 'st-theme'
const LIGHT = 'light-pink-moon'
const DARK = 'dark-pink-moon'

function isDarkTheme(t) {
  return t === DARK || t === 'dark'
}

/** @param {{ className?: string }} props */
export default function ThemeToggle({ className }) {
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute('data-theme') ?? LIGHT
  )

  // If the inline theme-init script didn't run (e.g. prerendered pages), sync
  // the resolved default back to the DOM so CSS [data-theme] selectors match.
  useEffect(() => {
    if (!document.documentElement.hasAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', theme)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Sync React state if data-theme is changed externally (e.g. devtools)
  useThemeChange(useCallback(() => setTheme(document.documentElement.getAttribute('data-theme') ?? LIGHT), []))

  function toggle() {
    const next = isDarkTheme(theme) ? LIGHT : DARK
    document.documentElement.setAttribute('data-theme', next)
    localStorage.setItem(STORAGE_KEY, next)
    setTheme(next)
  }

  const dark = isDarkTheme(theme)

  return (
    <IconButton
      shape="circle"
      className={className}
      onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </IconButton>
  )
}
