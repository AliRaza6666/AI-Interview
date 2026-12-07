import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { onboardingCopy } from '../get-started/getStartedContent'

interface WizardProgressProps {
  /** Index of the current step (0-2), or the number of steps once everything is done. */
  current: number
}

/**
 * Three numbered tiles joined by a 2px line. Done: purple gradient tile with a check; current:
 * purple-light tile with a bold ink label; upcoming: white tile, muted label. Under 681px only the
 * numbers show (labels stay for screen readers). The line fills in purple as steps are done.
 */
export function WizardProgress({ current }: WizardProgressProps) {
  const steps = onboardingCopy.steps
  return (
    <ol aria-label={onboardingCopy.progressLabel} className="flex items-center">
      {steps.map((label, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'upcoming'
        const isLast = index === steps.length - 1
        return (
          <li
            key={label}
            aria-current={state === 'current' ? 'step' : undefined}
            className={cn('flex items-center', !isLast && 'flex-1')}
          >
            <span className="flex items-center gap-2.5">
              <span
                className={cn(
                  'grid size-[34px] shrink-0 place-items-center rounded-[11px] text-xs font-extrabold tabular-nums transition-[background-color,border-color,color] duration-300 motion-reduce:transition-none',
                  state === 'done' && 'bg-gradient-primary text-white shadow-btn',
                  state === 'current' && 'bg-purple-light text-purple-deep',
                  state === 'upcoming' && 'border border-line bg-surface text-muted-foreground',
                )}
              >
                {state === 'done' ? (
                  <Check aria-hidden="true" className="size-4 motion-safe:animate-pop" strokeWidth={3} />
                ) : (
                  <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                )}
              </span>
              <span
                className={cn(
                  'sr-only text-[13px] leading-tight whitespace-nowrap tablet:not-sr-only',
                  state === 'current' ? 'font-bold text-ink' : 'font-semibold text-muted-foreground',
                  state === 'done' && 'text-ink-soft',
                )}
              >
                {label}
                <span className="sr-only">
                  {state === 'done' ? ' (done)' : state === 'upcoming' ? ' (not started)' : ''}
                </span>
              </span>
            </span>

            {!isLast && (
              <span aria-hidden="true" className="relative mx-3 h-0.5 flex-1 overflow-hidden rounded-full bg-line">
                <span
                  className={cn(
                    'absolute inset-0 origin-left rounded-full bg-purple transition-transform duration-700 ease-smooth motion-reduce:transition-none',
                    index < current ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
