import type { HTMLAttributes } from 'react'
import { useInView } from '@/hooks/useInView'
import { staggerDelay } from '@/lib/motion'
import { cn } from '@/lib/utils'

type RevealTag = 'div' | 'li' | 'section' | 'article'

interface RevealProps extends HTMLAttributes<HTMLElement> {
  /** Element to render (default div). Use li inside lists so the markup stays valid. */
  as?: RevealTag
  /** Position in a staggered group: item n starts n × 90ms after the first (capped at 6). */
  stagger?: number
  /** rise (default): fade in and move up 24px. pop: fade in and grow from 85%. */
  effect?: 'rise' | 'pop'
}

/**
 * Scroll reveal: the element fades in (and rises) the first time it scrolls into view.
 * Only on motion-safe: with reduced motion it is always visible. It animates `transform`, so hover
 * effects on the same element (hover-lift uses `translate`) keep working.
 */
export function Reveal({ as: Tag = 'div', stagger = 0, effect = 'rise', className, style, ...props }: RevealProps) {
  const [ref, inView] = useInView()
  const delay = staggerDelay(stagger)

  return (
    <Tag
      ref={ref}
      data-reveal={inView ? 'in' : 'out'}
      style={delay ? { ...style, animationDelay: `${delay}ms` } : style}
      className={cn(
        inView ? (effect === 'pop' ? 'motion-safe:animate-pop' : 'motion-safe:animate-rise') : 'motion-safe:opacity-0',
        className,
      )}
      {...props}
    />
  )
}
