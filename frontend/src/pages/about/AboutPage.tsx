import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { Eyebrow } from '@/components/Eyebrow'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/hooks/usePageTitle'
import { PRIMARY_CTA_HREF } from '@/lib/routes'
import { cn } from '@/lib/utils'
import {
  aboutCta,
  aboutHero,
  aboutStats,
  faqCategories,
  faqHeading,
  faqs,
  founders,
  missionHeading,
  missionPoints,
  teamHeading,
  type FaqCategory,
} from './aboutContent'
import { FaqAccordion } from './FaqAccordion'
import { FounderCard } from './FounderCard'

/**
 * Public About page at /about. Rendered inside PublicLayout (landing navbar + footer).
 * Static content only: all copy lives in ./aboutContent.ts. Design: design/landing.html.
 */
export function AboutPage() {
  usePageTitle('About')

  return (
    <>
      <HeroSection />
      <MissionSection />
      <TeamSection />
      <FaqSection />
      <CtaSection />
    </>
  )
}

function HeroSection() {
  return (
    <section
      aria-labelledby="about-title"
      className="px-[7%] pt-[42px] pb-10 text-center tablet:px-[6.5%] tablet:pt-[54px] tablet:pb-[52px]"
    >
      <Eyebrow className="mb-5">{aboutHero.eyebrow}</Eyebrow>

      <h1
        id="about-title"
        className="mx-auto max-w-[760px] text-[clamp(38px,11vw,51px)] leading-[1.08] font-[850] tracking-[-2px] tablet:text-[clamp(39px,5vw,59px)] tablet:tracking-[-2.8px]"
      >
        {aboutHero.titleStart}{' '}
        {/* Own line at every width, like the landing hero ("… and / Shape Your Future."). */}
        <span className="block text-orange-text">{aboutHero.titleAccent}</span>
      </h1>

      <p className="mx-auto mt-[17px] max-w-[560px] text-sm leading-[1.85] text-muted-foreground tablet:mt-5">
        {aboutHero.description}
      </p>

      <ul className="mt-[27px] flex justify-center gap-6 tablet:mt-[35px] tablet:gap-7 desktop:gap-[42px]">
        {aboutStats.map((stat) => (
          <li key={stat.label}>
            <strong className="block text-[25px] leading-[1.1] font-extrabold tracking-[-0.8px] tabular-nums">
              {stat.value}
            </strong>
            <span className="mt-1 block text-xs leading-snug text-muted-foreground">{stat.label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function MissionSection() {
  return (
    <section
      aria-labelledby="mission-title"
      className="bg-page px-[7%] py-12 tablet:px-[6.5%] tablet:py-[54px]"
    >
      <h2 id="mission-title" className="sr-only">
        {missionHeading}
      </h2>

      <ul className="grid grid-cols-1 gap-[18px] tablet:grid-cols-3">
        {missionPoints.map(({ title, description, icon: Icon }) => (
          <li key={title} className="rounded-[17px] border border-line bg-surface p-[22px]">
            <span
              aria-hidden="true"
              className="mb-[13px] grid size-[34px] place-items-center rounded-[11px] bg-purple-light text-purple-strong"
            >
              <Icon className="size-[18px]" />
            </span>
            <h3 className="mb-1.5 text-[15px] font-bold">{title}</h3>
            <p className="text-[13px] text-muted-foreground">{description}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function TeamSection() {
  return (
    <section
      id="team"
      tabIndex={-1}
      aria-labelledby="team-title"
      className="px-[7%] py-12 outline-none tablet:px-[6.5%] tablet:py-[62px]"
    >
      <SectionHeading titleId="team-title" {...teamHeading} />

      <ul className="grid grid-cols-1 gap-[18px] min-[560px]:grid-cols-2 desktop:grid-cols-4">
        {founders.map((founder) => (
          // One column (< 560px): cap the card width so the square photo doesn't fill the screen.
          <li key={founder.id} className="mx-auto w-full max-w-[360px] min-[560px]:max-w-none">
            <FounderCard founder={founder} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** "AI & Privacy" -> "ai-privacy", for tab and panel ids. */
function slug(category: FaqCategory): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

/**
 * Tabs follow the WAI-ARIA tabs pattern: roving tabindex, Left/Right arrows (wrapping), Home/End,
 * and the tab is selected as soon as it gets focus. All four panels stay mounted (inactive ones
 * `hidden`), so every tab's aria-controls points at a real element and each tab keeps its own
 * open question.
 */
function FaqSection() {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>(faqCategories[0])
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = faqCategories.length - 1
    let next: number
    switch (event.key) {
      case 'ArrowRight':
        next = index === last ? 0 : index + 1
        break
      case 'ArrowLeft':
        next = index === 0 ? last : index - 1
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = last
        break
      default:
        return
    }
    event.preventDefault()
    setActiveCategory(faqCategories[next])
    tabRefs.current[next]?.focus()
  }

  return (
    <section
      id="faq"
      tabIndex={-1}
      aria-labelledby="faq-title"
      className="bg-page px-[7%] py-12 outline-none tablet:px-[6.5%] tablet:py-[62px]"
    >
      <SectionHeading titleId="faq-title" {...faqHeading} />

      {/*
        Scrolls sideways on narrow phones. There, both edges fade out so the bar visibly continues;
        the 20px side padding keeps the first and last tab clear of the fade at either scroll end.
        pt/pb leave room for the active tab's shadow. The bar fits from 681px up, so no fade there.
      */}
      <div className="mb-4 overflow-x-auto px-5 pt-1 pb-3 [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%_-_20px),transparent)] [scrollbar-width:none] tablet:mb-5 tablet:px-0 tablet:[mask-image:none] [&::-webkit-scrollbar]:hidden">
        <div
          role="tablist"
          aria-label="FAQ categories"
          className="mx-auto flex w-max gap-1 rounded-full bg-purple-soft p-1"
        >
          {faqCategories.map((category, index) => {
            const isActive = category === activeCategory
            return (
              <button
                key={category}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                type="button"
                role="tab"
                id={`faq-tab-${slug(category)}`}
                aria-selected={isActive}
                aria-controls={`faq-panel-${slug(category)}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveCategory(category)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
                className={cn(
                  // Same weight in both states so the tabs don't shift when switching.
                  'rounded-full px-4 py-2 text-[13px] font-bold whitespace-nowrap transition-[color,background-color,box-shadow] duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none tablet:px-5',
                  isActive ? 'bg-surface text-purple-dark shadow-tab' : 'text-ink-soft hover:text-purple-dark',
                )}
              >
                {category}
              </button>
            )
          })}
        </div>
      </div>

      {faqCategories.map((category) => (
        <div
          key={category}
          role="tabpanel"
          id={`faq-panel-${slug(category)}`}
          aria-labelledby={`faq-tab-${slug(category)}`}
          hidden={category !== activeCategory}
        >
          <FaqAccordion faqs={faqs.filter((faq) => faq.category === category)} />
        </div>
      ))}
    </section>
  )
}

/** Same banner as the landing CTA: side by side from 681px, stacked and centred on mobile. */
function CtaSection() {
  return (
    <section
      aria-labelledby="about-cta-title"
      className="mx-[7%] my-[35px] rounded-[22px] bg-gradient-cta px-[22px] py-[27px] text-center text-white tablet:mx-[6.5%] tablet:my-[55px] tablet:flex tablet:items-center tablet:justify-between tablet:gap-5 tablet:p-[35px] tablet:text-left"
    >
      <div>
        <h2 id="about-cta-title" className="mb-[7px] text-2xl leading-tight font-extrabold tracking-[-0.5px]">
          {aboutCta.title}
        </h2>
        <p className="text-[13px]">{aboutCta.description}</p>
      </div>
      <Button asChild variant="white" className="mt-[18px] tablet:mt-0">
        <Link to={PRIMARY_CTA_HREF}>
          {aboutCta.button} <ArrowUpRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  )
}

interface SectionHeadingProps {
  titleId: string
  eyebrow: string
  title: string
  description: string
}

/** Centred eyebrow + h2 + muted subtitle, as in the landing "How it works" section. */
function SectionHeading({ titleId, eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="mx-auto mb-[30px] max-w-[560px] text-center">
      <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
      <h2 id={titleId} className="mb-[9px] text-[28px] leading-tight font-extrabold tracking-[-0.8px]">
        {title}
      </h2>
      <p className="text-[13px] text-muted-foreground">{description}</p>
    </div>
  )
}
