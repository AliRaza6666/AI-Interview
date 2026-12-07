import { CircleCheck } from 'lucide-react'
import { IllustrationSlot } from '../how-it-works/IllustrationSlot'
import { brandPanel, images } from './getStartedContent'

/**
 * Left side of /get-started (the navbar above already carries the logo).
 *   ≥901px:   full purple panel (heading, text, illustration, checklist).
 *   681-900:  short purple strip above the card (heading, text).
 *   <681px:   hidden; the card follows the navbar directly.
 */
export function BrandPanel() {
  return (
    <aside
      aria-label={brandPanel.regionLabel}
      className="relative isolate m-3.5 hidden overflow-hidden rounded-[22px] bg-gradient-cta px-7 py-6 text-white tablet:block desktop:flex desktop:flex-col desktop:px-9 desktop:py-9"
    >
      {/* Faint white rings, like the landing feature and CTA cards. */}
      <span
        aria-hidden="true"
        className="absolute -top-20 -right-16 -z-10 size-[220px] rounded-full border border-white/20 desktop:-top-24 desktop:size-[300px]"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-24 -left-20 -z-10 hidden size-[260px] rounded-full border border-white/15 desktop:block"
      />

      {/* Not a heading: the page's h1 is the card title, so the outline starts there. */}
      <p className="max-w-[420px] text-[26px] leading-[1.12] font-[850] tracking-[-1.2px] enter-0 desktop:text-[32px]">
        {brandPanel.title}
      </p>
      <p className="mt-2.5 max-w-[400px] text-sm leading-[1.7] text-white/82 enter-1">{brandPanel.description}</p>

      {/* Desktop only: illustration (centred in the free height) and checklist. */}
      <div className="hidden enter-2 desktop:my-auto desktop:block desktop:py-6">
        <IllustrationSlot
          variant="step"
          src={images.brand.src}
          alt={images.brand.alt}
          accent="profile"
          icon={images.brand.icon}
          badge={brandPanel.badge}
          className="mx-auto max-w-[420px] border-white/30 shadow-float"
        />
      </div>

      <ul className="hidden space-y-2.5 enter-3 desktop:block">
        {brandPanel.checklist.map((item) => (
          <li key={item} className="flex items-center gap-2.5 text-sm font-semibold">
            <CircleCheck aria-hidden="true" className="size-[18px] shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </aside>
  )
}
