import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * React Router does not scroll to `#section` after navigation. This hook does (spec FR-1, FR-2):
 * - with a hash: scrolls the matching element into view and moves keyboard focus to it
 *   (elements need tabIndex={-1} to receive focus);
 * - without a hash: scrolls to the top of the new page.
 * Runs on every navigation, including clicking the same link twice.
 */
export function useScrollToHash(): void {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (!target) return
      target.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' })
      if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash, key])
}
