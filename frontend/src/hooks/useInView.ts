import { useEffect, useState } from 'react'

/**
 * True once the element's top has scrolled above the bottom 10% of the viewport; then stays true.
 * (A margin rather than an area threshold, so it also works for elements taller than the screen.)
 *
 * Returns a callback ref, so it works on any element type: `const [ref, inView] = useInView()` then
 * `<li ref={ref}>`.
 */
export function useInView<T extends Element = HTMLElement>(rootMargin = '0px 0px -10% 0px') {
  const [node, setNode] = useState<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (!node || inView) return

    const observer = new IntersectionObserver(
      (entries) => {
        // Any entry: a fast scroll can deliver "entered" and "left" in the same batch.
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [node, inView, rootMargin])

  return [setNode, inView] as const
}
