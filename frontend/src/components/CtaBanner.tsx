import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { Button } from '@/components/ui/button'
import { PRIMARY_CTA_HREF } from '@/lib/routes'

interface CtaBannerProps {
  /** id of the h2, for aria-labelledby. */
  titleId: string
  title: string
  description: string
  buttonLabel: string
  /** Makes the banner a link target (e.g. "get-started" on the landing page). */
  anchorId?: string
}

/**
 * Purple call-to-action banner that closes every public page. Side by side from 681px, stacked and
 * centred on phones. Faint white rings in the corner, as on the landing feature cards; they drift
 * apart a little while the banner is hovered.
 */
export function CtaBanner({ titleId, title, description, buttonLabel, anchorId }: CtaBannerProps) {
  return (
    <Reveal
      as="section"
      id={anchorId}
      tabIndex={anchorId ? -1 : undefined}
      aria-labelledby={titleId}
      className="group relative isolate mx-[7%] my-14 overflow-hidden rounded-[26px] bg-gradient-cta px-7 py-10 text-center text-white shadow-btn outline-none tablet:mx-[6.5%] tablet:my-20 tablet:flex tablet:items-center tablet:justify-between tablet:gap-8 tablet:px-12 tablet:py-12 tablet:text-left"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -bottom-28 -z-10 size-72 rounded-full border border-white/20 transition-[scale] duration-700 ease-smooth group-hover:scale-110 motion-reduce:transition-none"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -bottom-14 -z-10 size-40 rounded-full border border-white/20 transition-[scale] duration-700 ease-smooth group-hover:scale-90 motion-reduce:transition-none"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-20 -z-10 size-56 rounded-full bg-white/6"
      />

      <div>
        <h2 id={titleId} className="text-[28px] leading-tight font-extrabold tracking-[-0.8px] tablet:text-[34px]">
          {title}
        </h2>
        <p className="mt-2.5 text-[15px] leading-relaxed tablet:text-base">{description}</p>
      </div>
      <Button asChild variant="white" size="lg" className="mt-7 tablet:mt-0">
        <Link to={PRIMARY_CTA_HREF}>
          {buttonLabel} <ArrowUpRight aria-hidden="true" />
        </Link>
      </Button>
    </Reveal>
  )
}
