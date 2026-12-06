import { useId, useState } from 'react'
import { ChevronDown, CircleHelp } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Faq } from './aboutContent'

/**
 * FAQ list where one answer is open at a time; the first one starts open.
 * Each question is a <button aria-expanded> inside an <h3>. The answer animates its height
 * (grid rows 0fr -> 1fr) and opacity; with reduced motion it switches instantly. Closed answers
 * are `inert`, so they are hidden from screen readers and keyboard focus.
 */
export function FaqAccordion({ faqs }: { faqs: readonly Faq[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const baseId = useId()

  return (
    <ul className="mx-auto flex max-w-[760px] flex-col gap-3">
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index
        const buttonId = `${baseId}-question-${index}`
        const panelId = `${baseId}-answer-${index}`

        return (
          <li
            key={faq.question}
            className={cn(
              'rounded-[18px] border transition-[background-color,border-color,box-shadow] duration-300 ease-smooth motion-reduce:transition-none',
              isOpen
                ? 'border-purple-line bg-purple-light/50'
                : 'border-line bg-surface hover:border-purple-line hover:shadow-card',
            )}
          >
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center gap-3 rounded-[17px] px-5 py-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 tablet:px-6 tablet:py-5"
              >
                <CircleHelp aria-hidden="true" className="hidden size-5 shrink-0 text-purple tablet:block" />
                <span
                  className={cn(
                    'flex-1 text-[15px] leading-snug font-bold transition-colors duration-200 motion-reduce:transition-none tablet:text-base',
                    isOpen ? 'text-purple-dark' : 'text-ink',
                  )}
                >
                  {faq.question}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    'size-5 shrink-0 transition-[rotate,color] duration-300 ease-smooth motion-reduce:transition-none',
                    isOpen ? 'rotate-180 text-purple-dark' : 'text-muted-foreground',
                  )}
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!isOpen}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-400 ease-smooth motion-reduce:transition-none',
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
                {/* ink-soft rather than muted: muted is just under 4.5:1 on the tinted open row. */}
                {/* tablet:pl-14 lines the answer up with the question text (24px padding + 20px icon + 12px gap). */}
                <p className="px-5 pb-5 text-[15px] leading-[1.75] text-ink-soft tablet:pr-6 tablet:pl-14">{faq.answer}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
