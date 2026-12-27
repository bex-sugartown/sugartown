import { useEffect } from 'react'

/**
 * Call `onChange` each time data-theme changes on <html>, from the toggle or from devtools (#335).
 * Pass a stable function (useCallback): a new one re-attaches the observer.
 * @param {() => void} onChange
 */
export function useThemeChange(onChange) {
  useEffect(() => {
    const observer = new MutationObserver(() => onChange())
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [onChange])
}
