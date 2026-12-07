import { CircleCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { onboardingCopy, type PathOption } from '../get-started/getStartedContent'
import { IllustrationSlot } from '../how-it-works/IllustrationSlot'
import { featureStyles } from '../how-it-works/howItWorksContent'
import type { StartPath } from './onboardingModel'
import { RadioCards } from './RadioCards'
import { StepHeader } from './StepHeader'

interface StepChoosePathProps {
  value: StartPath | null
  onChange: (path: StartPath) => void
}

const copy = onboardingCopy.choosePath
const OPTIONS: readonly PathOption[] = copy.options
const VALUES = OPTIONS.map((option) => option.value)

/** Step 1: manual or CV. Two option cards (side by side from 681px) with an "OR" badge between them. */
export function StepChoosePath({ value, onChange }: StepChoosePathProps) {
  return (
    <>
      <StepHeader titleId="step-path-title" title={copy.title} subtitle={copy.subtitle} />

      <div className="relative mt-6">
        <RadioCards
          options={VALUES}
          value={value}
          onChange={onChange}
          labelledBy="step-path-title"
          described
          className="grid gap-4 tablet:grid-cols-2 tablet:gap-5"
          optionClassName={(checked) =>
            cn(
              'relative flex flex-col rounded-[20px] border p-3 transition-[border-color,background-color,box-shadow] duration-200 motion-reduce:transition-none',
              checked
                ? 'border-purple bg-purple-light shadow-card'
                : 'border-line bg-surface shadow-card hover:border-purple/35',
            )
          }
          renderOption={(option, { checked, labelId, descriptionId }) => {
            const item = OPTIONS.find((candidate) => candidate.value === option)!
            const style = featureStyles[item.accent]
            return (
              <>
                {checked && (
                  <CircleCheck
                    aria-hidden="true"
                    className="absolute top-5 right-5 z-10 size-6 rounded-full bg-surface text-purple motion-safe:animate-pop"
                  />
                )}
                <IllustrationSlot
                  src={item.image.src}
                  alt={item.image.alt}
                  accent={item.accent}
                  icon={item.image.icon}
                  cards={false}
                  className="aspect-[16/9] rounded-[14px]"
                />
                {/* Not headings: a radio's content is read as its label. */}
                <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
                  <p id={labelId} className="text-[17px] leading-snug font-extrabold tracking-[-0.3px] text-ink">
                    {item.title}
                  </p>
                  <p id={descriptionId} className="mt-1.5 text-[13.5px] leading-[1.6] text-muted-foreground">
                    {item.description}
                  </p>
                  {/* mt-auto lines the chips up when the descriptions differ in length. */}
                  <div className="mt-auto pt-3">
                    <span
                      className={cn(
                        'inline-block rounded-full px-3 py-1 text-xs font-bold',
                        style.tint,
                        style.text,
                        // The brand tint is purple-light, the same as a selected card: use white there.
                        checked && item.accent === 'profile' && 'bg-surface',
                      )}
                    >
                      {item.chip}
                    </span>
                  </div>
                </div>
              </>
            )
          }}
        />

        {/* "OR" between the cards: centred on the gap (side by side) or between them (stacked). */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 grid size-10 -translate-1/2 place-items-center rounded-full border border-line bg-surface text-[11px] font-extrabold tracking-[0.5px] text-muted-foreground shadow-card"
        >
          {copy.or}
        </span>
      </div>
    </>
  )
}
