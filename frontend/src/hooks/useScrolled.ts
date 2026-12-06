import { useEffect, useState } from 'react'

/** True while the page is scrolled more than `offset` px down (passive scroll listener). */
export function useScrolled(offset = 8): boolean {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > offset)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [offset])

  return scrolled
}
