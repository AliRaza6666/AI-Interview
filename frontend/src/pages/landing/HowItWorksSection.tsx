import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/lib/routes'
import { howItWorks, steps } from './content'

/**
 * Spec §4.4: three numbered steps; one column on mobile. The cards rise in one after another,
 * and a button under them opens the full /how-it-works page.
 */
export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      tabIndex={-1}
      aria-labelledby="how-it-works-title"
      className="bg-page px-[7%] py-16 outline-none tablet:px-[6.5%] tablet:py-20 desktop:py-24"
    >
      <SectionHeading
        id="how-it-works-title"
        eyebrow={howItWorks.eyebrow}
        title={howItWorks.title}
        description={howItWorks.description}
      />

      <ol className="grid grid-cols-1 gap-4 tablet:grid-cols-3 tablet:gap-5">
        {steps.map((step, index) => (
          <Reveal
            as="li"
            key={step.title}
            stagger={index}
            className="group hover-lift rounded-[22px] border border-line bg-surface p-6 shadow-card tablet:p-7"
          >
            <span
              aria-hidden="true"
              className="icon-pop mb-5 grid size-11 place-items-center rounded-[13px] border border-purple-line bg-purple-light text-[15px] font-extrabold text-purple-deep tabular-nums"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="mb-2 text-lg leading-snug font-extrabold tracking-[-0.3px] text-ink tablet:text-xl">
              {step.title}
            </h3>
            <p className="text-[15px] leading-[1.7] text-muted-foreground">{step.description}</p>
          </Reveal>
        ))}
      </ol>

      <Reveal className="mt-10 text-center" stagger={3}>
        <Button asChild variant="secondary">
          <Link to={ROUTES.howItWorks}>
            {howItWorks.link} <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </Reveal>
    </section>
  )
}
