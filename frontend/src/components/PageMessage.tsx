import type { ReactNode } from 'react'
import { Sparkles, type LucideIcon } from 'lucide-react'
import { Eyebrow } from '@/components/Eyebrow'

interface PageMessageProps {
  /** id of the h1, for the section's aria-labelledby. */
  titleId: string
  eyebrow: string
  title: string
  description: ReactNode
  /** Shown in the gradient tile of the illustration. */
  icon: LucideIcon
  /** Buttons under the text. */
  children: ReactNode
}

/**
 * Centred one-message page (coming soon, 404): an illustration (icon tile in faint orbit rings, with
 * an orange dot circling it), then eyebrow, title, text and buttons. Everything rises in on load;
 * the tile floats and the dot orbits (motion-safe only).
 */
export function PageMessage({ titleId, eyebrow, title, description, icon: Icon, children }: PageMessageProps) {
  return (
    <section
      aria-labelledby={titleId}
      className="flex min-h-[60vh] flex-col items-center justify-center px-[7%] py-16 text-center tablet:py-20"
    >
      <div aria-hidden="true" className="relative mb-9 grid size-40 enter-0 place-items-center">
        <span className="absolute inset-0 rounded-full border border-purple/15" />
        <span className="absolute inset-5 rounded-full border border-purple/20 bg-purple-light/60" />
        <span className="absolute inset-0 motion-safe:animate-orbit">
          <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-orange ring-4 ring-surface" />
        </span>
        <Sparkles className="absolute top-5 right-3 size-4 text-purple" />
        <Sparkles className="absolute bottom-7 left-2 size-3 text-orange" />
        <span className="relative grid size-[72px] place-items-center rounded-[22px] bg-gradient-cta text-white shadow-btn motion-safe:animate-float">
          <Icon className="size-8" />
        </span>
      </div>

      <Eyebrow className="mb-5 enter-1">{eyebrow}</Eyebrow>
      <h1
        id={titleId}
        className="max-w-[600px] enter-2 text-[clamp(32px,7vw,48px)] leading-[1.1] font-[850] tracking-[-1.6px] text-ink"
      >
        {title}
      </h1>
      <p className="mt-4 max-w-[480px] enter-3 text-[15px] leading-[1.75] text-muted-foreground tablet:text-base">
        {description}
      </p>
      <div className="mt-8 flex enter-4 flex-wrap justify-center gap-3">{children}</div>
    </section>
  )
}
