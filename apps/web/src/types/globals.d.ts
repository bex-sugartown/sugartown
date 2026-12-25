// Names the browser app reads that no import declares (#503). Type-check only: nothing here is built.
import 'react'

declare global {
  // Replaced at build time by vite.config.js `define`; read in lib/buildInfo.js.
  const __APP_VERSION__: string
  const __BUILD_DATE__: string

  interface Window {
    // Google Analytics, lib/consent.js
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    // reCAPTCHA, components/Form.jsx: set once its script has loaded
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    grecaptcha: any
  }
}

declare module 'react' {
  // Inline `style` may set a CSS custom property, such as '--grid-cols'.
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined
  }
}
