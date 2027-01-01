import { useSyncExternalStore } from 'react'

const PHONE_MEDIA = '(max-width: 767px)'

function subscribe(onChange) {
  const query = window.matchMedia(PHONE_MEDIA)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const isPhoneWidth = () => window.matchMedia(PHONE_MEDIA).matches

/** True below 768px, and kept true to the window as it changes. False when prerendered. */
export const usePhoneWidth = () => useSyncExternalStore(subscribe, isPhoneWidth, () => false)
