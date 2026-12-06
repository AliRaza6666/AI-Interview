import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CtaBanner } from '@/components/CtaBanner'
import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'
import { SectionHeading } from '@/components/SectionHeading'
import { usePageTitle } from '@/hooks/usePageTitle'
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
      <CtaBanner
        titleId="about-cta-title"
        title={aboutCta.title}
        description={aboutCta.description}
        buttonLabel={aboutCta.button}
      />
    </>
  )
}

function HeroSection() {
  return (
    <section
      aria-labelledby="about-title"
      className="px-[7%] pt-[42px] pb-10 text-center tablet:px-[6.5%] tablet:pt-[54px] tablet:pb-[52px]"
    >
      <Eyebrow className="mb-5 enter-0">{aboutHero.eyebrow}</Eyebrow>

      <h1
        id="about-title"
        className="mx-auto max-w-[760px] enter-1 text-[clamp(38px,11vw,51px)] leading-[1.08] font-[850] tracking-[-2px] tablet:text-[clamp(39px,5vw,59px)] tablet:tracking-[-2.8px]"
      >
        {aboutHero.titleStart}{' '}
        {/* Own line at every width, like the landing hero ("… and / Shape Your Future."). */}
        <span className="block text-orange-text">{aboutHero.titleAccent}</span>
      </h1>

      <p className="mx-auto mt-[17px] max-w-[560px] enter-2 text-sm leading-[1.85] text-muted-foreground tablet:mt-5">
        {aboutHero.description}
      </p>

      <ul className="mt-[27px] flex justify-center gap-6 tablet:mt-[35px] tablet:gap-7 desktop:gap-[42px]">
        {aboutStats.map((stat, index) => (
          // One after another: enter-3, enter-4, enter-5.
          <li key={stat.label} className={['enter-3', 'enter-4', 'enter-5'][index]}>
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
      className="bg-page px-[7%] py-16 tablet:px-[6.5%] tablet:py-20"
    >
      <h2 id="mission-title" className="sr-only">
        {missionHeading}
      </h2>

      <ul className="grid grid-cols-1 gap-4 tablet:grid-cols-3 tablet:gap-5">
        {missionPoints.map(({ title, description, icon: Icon }, index) => (
          <Reveal
            as="li"
            key={title}
            stagger={index}
            className="group hover-lift rounded-[22px] border border-line bg-surface p-6 shadow-card tablet:p-8"
          >
            <span
              aria-hidden="true"
              className="icon-pop mb-5 grid size-12 place-items-center rounded-[14px] bg-purple-light text-purple-strong"
            >
              <Icon className="size-6" />
            </span>
            <h3 className="mb-2 text-lg leading-snug font-extrabold tracking-[-0.3px] text-ink tablet:text-xl">
              {title}
            </h3>
            <p className="text-[15px] leading-[1.7] text-muted-foreground">{description}</p>
          </Reveal>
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
      className="px-[7%] py-16 outline-none tablet:px-[6.5%] tablet:py-20 desktop:py-24"
    >
      <SectionHeading id="team-title" {...teamHeading} />

      <ul className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 desktop:grid-cols-4">
        {founders.map((founder, index) => (
          // One column (< 560px): cap the card width so the square photo doesn't fill the screen.
          <Reveal
            as="li"
            key={founder.id}
            stagger={index}
            className="mx-auto w-full max-w-[360px] min-[560px]:max-w-none"
          >
            <FounderCard founder={founder} />
          </Reveal>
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
 * Motion: a white pill slides under the active tab, and the new panel fades up when it appears.
 */
function FaqSection() {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>(faqCategories[0])
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const activeIndex = faqCategories.indexOf(activeCategory)

  // Moves the sliding pill under the active tab, and again whenever that tab changes size (font load,
  // zoom). Written straight to the element's style: no re-render needed. The pill only animates after
  // its first placement, so it does not slide in from the left when the page opens.
  useLayoutEffect(() => {
    const tab = tabRefs.current[activeIndex]
    const indicator = indicatorRef.current
    if (!tab || !indicator) return

    const place = () => {
      indicator.style.width = `${tab.offsetWidth}px`
      indicator.style.translate = `${tab.offsetLeft}px 0`
    }
    place()
    const frame = requestAnimationFrame(() => {
      indicator.dataset.ready = 'true'
    })
    const observer = new ResizeObserver(place)
    observer.observe(tab)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [activeIndex])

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
      className="bg-page px-[7%] py-16 outline-none tablet:px-[6.5%] tablet:py-20 desktop:py-24"
    >
      <SectionHeading id="faq-title" {...faqHeading} />

      {/*
        Scrolls sideways on narrow phones. There, both edges fade out so the bar visibly continues;
        the 20px side padding keeps the first and last tab clear of the fade at either scroll end.
        pt/pb leave room for the active tab's shadow. The bar fits from 681px up, so no fade there.
      */}
      <Reveal className="mb-5 overflow-x-auto px-5 pt-1 pb-3 [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%_-_20px),transparent)] [scrollbar-width:none] tablet:mb-7 tablet:px-0 tablet:[mask-image:none] [&::-webkit-scrollbar]:hidden">
        <div
          role="tablist"
          aria-label="FAQ categories"
          className="relative mx-auto flex w-max gap-1 rounded-full bg-purple-soft p-1"
        >
          {/* Sliding active pill, positioned by the layout effect above. */}
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="absolute inset-y-1 left-0 rounded-full bg-surface shadow-tab data-[ready=true]:transition-[translate,width] data-[ready=true]:duration-500 data-[ready=true]:ease-smooth motion-reduce:transition-none!"
          />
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
                  // Same weight in both states so the tabs don't shift when switching. The white
                  // background is the sliding pill behind the tabs, not the tab itself.
                  'relative rounded-full px-4 py-2.5 text-sm font-bold whitespace-nowrap transition-colors duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none tablet:px-6',
                  isActive ? 'text-purple-dark' : 'text-ink-soft hover:text-purple-dark',
                )}
              >
                {category}
              </button>
            )
          })}
        </div>
      </Reveal>

      {faqCategories.map((category) => (
        <div
          key={category}
          role="tabpanel"
          id={`faq-panel-${slug(category)}`}
          aria-labelledby={`faq-tab-${slug(category)}`}
          hidden={category !== activeCategory}
          // Plays each time the panel is shown (an animation restarts when `hidden` is removed).
          className="motion-safe:animate-fade-up"
        >
          <FaqAccordion faqs={faqs.filter((faq) => faq.category === category)} />
        </div>
      ))}
    </section>
  )
}
