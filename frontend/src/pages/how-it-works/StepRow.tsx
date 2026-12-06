import { Check, Sparkles } from 'lucide-react'
import { useInView } from '@/hooks/useInView'
import { cn } from '@/lib/utils'
import { featureStyles, type Step } from './howItWorksContent'
import { IllustrationSlot } from './IllustrationSlot'

interface StepRowProps {
  step: Step
  /** Desktop only: image on the left, text on the right (every second row). */
  reverse: boolean
  isFirst: boolean
  isLast: boolean
}

/**
 * One step of the timeline (an <li> of the steps <ol>).
 * Desktop (≥901px): three columns, text | number on the centre line | image, swapped when `reverse`.
 * Below 901px: the line and number move to the left edge; text, then image, stacked on the right.
 * Each li draws its own piece of the line, reaching through its bottom padding to the next number.
 *
 * Motion, the first time the row scrolls into view (motion-safe only; with reduced motion everything
 * is simply visible): the number pops in, its piece of the line draws downwards, the text rises in
 * and the image follows 150ms later.
 */
export function StepRow({ step, reverse, isFirst, isLast }: StepRowProps) {
  const [rowRef, revealed] = useInView()
  const style = featureStyles[step.feature]
  const Icon = step.icon

  const reveal = revealed ? 'motion-safe:animate-rise' : 'motion-safe:opacity-0'

  return (
    // pb-14 / desktop:pb-24 must match the line's -bottom-14 / desktop:-bottom-24 below.
    <li
      ref={rowRef}
      className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 gap-y-7 pb-14 last:pb-0 tablet:gap-x-7 desktop:grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] desktop:gap-x-16 desktop:pb-24 desktop:last:pb-0"
    >
      {/* Number on the line: left column spanning both rows; desktop: centre column. */}
      <div className="relative col-start-1 row-start-1 row-end-3 flex items-start justify-center desktop:col-start-2 desktop:row-end-2 desktop:items-center">
        <span
          aria-hidden="true"
          className={cn(
            'absolute left-1/2 w-0.5 origin-top -translate-x-1/2 rounded-full bg-purple/20',
            'motion-safe:transition-[scale] motion-safe:duration-[1200ms] motion-safe:ease-smooth',
            !revealed && 'motion-safe:scale-y-0',
            isFirst ? 'top-0 desktop:top-1/2' : 'top-0',
            isLast ? 'hidden desktop:block desktop:bottom-1/2' : '-bottom-14 desktop:-bottom-24',
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            'relative grid size-11 place-items-center rounded-[13px] border border-purple-line bg-purple-light text-[15px] font-extrabold text-purple-deep tabular-nums ring-[6px] ring-surface',
            revealed ? 'motion-safe:animate-pop' : 'motion-safe:opacity-0',
          )}
        >
          {step.number}
        </span>
      </div>

      {/* Text */}
      <div
        className={cn(
          'col-start-2 row-start-1 min-w-0 self-center desktop:max-w-[500px]',
          reverse ? 'desktop:col-start-3' : 'desktop:col-start-1 desktop:justify-self-end',
          reveal,
        )}
      >
        <div className="mb-4 flex items-center gap-3">
          <span
            aria-hidden="true"
            className={cn('grid size-10 shrink-0 place-items-center rounded-xl text-white shadow-card', style.tile)}
          >
            <Icon className="size-5" />
          </span>
          <p className={cn('text-xs font-extrabold tracking-[0.6px] uppercase', style.text)}>{step.label}</p>
        </div>

        <h3 className="text-[22px] leading-tight font-extrabold tracking-[-0.6px] text-ink tablet:text-2xl">
          {step.title}
        </h3>
        <p className="mt-3 text-[15px] leading-[1.75] text-muted-foreground tablet:text-base">{step.description}</p>

        <ul className="mt-5 space-y-3">
          {step.topics && (
            <li className="flex gap-3">
              <CheckDot className={cn(style.tint, style.text)} />
              <span className="sr-only">Topics: </span>
              <ul className="flex flex-wrap gap-2">
                {step.topics.map((topic) => (
                  <li
                    key={topic}
                    className={cn('rounded-full px-3 py-1 text-[13px] font-bold', style.tint, style.text)}
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            </li>
          )}
          {step.bullets.map((bullet) => (
            <li key={bullet} className="flex gap-3 text-[15px] leading-relaxed text-ink-soft">
              <CheckDot className={cn(style.tint, style.text)} />
              {bullet}
            </li>
          ))}
        </ul>

        {step.tip && (
          <p className="mt-6 flex gap-3 rounded-[16px] border border-purple-line bg-purple-light px-5 py-4 text-sm leading-relaxed text-ink">
            <Sparkles aria-hidden="true" className="mt-0.5 size-[18px] shrink-0 text-purple" />
            <span>
              <span className="sr-only">AI tip: </span>
              {step.tip}
            </span>
          </p>
        )}
      </div>

      {/* Image: below the text on phones/tablets (capped width), beside it on desktop. */}
      <div
        className={cn(
          'col-start-2 row-start-2 w-full max-w-[560px] self-center desktop:row-start-1 desktop:max-w-none',
          reverse ? 'desktop:col-start-1' : 'desktop:col-start-3',
          reveal,
        )}
        style={{ animationDelay: '150ms' }}
      >
        <IllustrationSlot src={step.image.src} alt={step.image.alt} accent={step.feature} icon={step.icon} />
      </div>
    </li>
  )
}

function CheckDot({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={cn('mt-[3px] grid size-5 shrink-0 place-items-center rounded-full', className)}>
      <Check className="size-3" strokeWidth={3} />
    </span>
  )
}
