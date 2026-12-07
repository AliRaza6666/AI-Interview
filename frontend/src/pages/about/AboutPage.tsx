import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import { CtaBanner } from '@/components/CtaBanner'
import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'
import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/hooks/usePageTitle'
import { PRIMARY_CTA_HREF } from '@/lib/routes'
import { cn } from '@/lib/utils'
import {
  aboutCta,
  aboutHero,
  aboutHeroCards,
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
import { FounderCard, FounderPhoto } from './FounderCard'

/*
 * Layout follows the landing and How It Works pages: two-column hero (text + art), then sections
 * with a SectionHeading, side padding 7% / 6.5%, vertical padding 64 → 80 → 96px, alternating
 * white and bg-page backgrounds, and the CtaBanner at the end.
 */
const SECTION_X = 'px-[7%] tablet:px-[6.5%]'
const SECTION_Y = 'py-16 tablet:py-20 desktop:py-24'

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

/** Two columns like the landing and How It Works heroes; stacked and centred below 681px. */
function HeroSection() {
  return (
    <section
      aria-labelledby="about-title"
      className="grid items-center gap-10 px-[7%] pt-[42px] pb-12 text-center tablet:min-h-[490px] tablet:grid-cols-[1.02fr_0.98fr] tablet:gap-6 tablet:px-[6.5%] tablet:pt-[38px] tablet:pb-14 tablet:text-left desktop:gap-[35px] desktop:pt-[54px]"
    >
      <div>
        <Eyebrow className="mb-5 enter-0">{aboutHero.eyebrow}</Eyebrow>

        <h1
          id="about-title"
          className="mx-auto max-w-[570px] enter-1 text-[clamp(38px,11vw,51px)] leading-[1.08] font-[850] tracking-[-2px] text-ink tablet:mx-0 tablet:text-[clamp(39px,5vw,59px)] tablet:tracking-[-2.8px]"
        >
          {aboutHero.titleStart}{' '}
          {/* Own line at every width, like the landing hero ("… and / Shape Your Future."). */}
          <span className="block text-orange-text">{aboutHero.titleAccent}</span>
        </h1>

        <p className="mx-auto mt-[17px] mb-[22px] max-w-[500px] enter-2 text-sm leading-[1.85] text-muted-foreground tablet:mx-0 tablet:mt-5 tablet:mb-[25px]">
          {aboutHero.description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-[13px] enter-3 tablet:justify-start">
          <Button asChild>
            <Link to={PRIMARY_CTA_HREF}>
              {aboutHero.primaryCta} <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
          {/* PublicLayout's useScrollToHash scrolls smoothly (instantly with reduced motion) and focuses #team. */}
          <Button asChild variant="secondary">
            <Link to="#team">{aboutHero.secondaryCta}</Link>
          </Button>
        </div>

        <ul className="mt-[27px] flex enter-4 justify-center gap-6 tablet:mt-[35px] tablet:justify-start tablet:gap-7 desktop:gap-[42px]">
          {aboutStats.map((stat) => (
            <li key={stat.label}>
              <strong className="block text-[25px] leading-[1.1] font-extrabold tracking-[-0.8px] text-ink tabular-nums">
                {stat.value}
              </strong>
              <span className="mt-1 block text-xs leading-snug text-muted-foreground">{stat.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <HeroArt />
    </section>
  )
}

/**
 * The four founders as a photo collage in the landing hero's orbit, with two floating cards.
 * Decorative (the Team section below has the real cards), so it is hidden from screen readers.
 * Rises in with the text, then floats gently (motion-safe only).
 */
function HeroArt() {
  const [campus, team] = aboutHeroCards
  const CampusIcon = campus.icon
  const TeamIcon = team.icon
  const floatCard =
    'absolute z-10 flex items-center gap-2.5 rounded-[15px] border border-line bg-surface px-3.5 py-3 text-left shadow-float'

  return (
    <div aria-hidden="true" className="enter-2">
      <div className="relative mx-auto aspect-square w-full max-w-[460px] select-none">
        {/* Orbit, as the landing .orbit: light disc, darker band, light core, two thin rings. */}
        <div className="absolute inset-[3%] rounded-full bg-purple-soft">
          <div className="absolute inset-[9%] rounded-full bg-purple-light" />
          <div className="absolute inset-[20%] rounded-full bg-purple-soft" />
          <div className="absolute inset-[13%] rounded-full border border-surface" />
          <div className="absolute inset-[27%] rounded-full border border-purple/20" />
        </div>
        <span className="absolute inset-0 motion-safe:animate-orbit">
          <span className="absolute top-[3%] left-1/2 size-3 -translate-x-1/2 rounded-full bg-orange ring-4 ring-surface" />
        </span>
        <Sparkles className="absolute top-[8%] right-[12%] size-6 text-purple/50" />
        <Sparkles className="absolute bottom-[14%] left-[6%] size-4 text-orange" />

        {/* 2 × 2 photos; the right column sits a little lower, like a staggered collage. */}
        <ul className="absolute top-1/2 left-1/2 grid w-[64%] -translate-1/2 grid-cols-2 gap-3 motion-safe:animate-float">
          {founders.map((founder, index) => (
            <li key={founder.id} className={cn(index % 2 === 1 && 'translate-y-5')}>
              <FounderPhoto
                name={founder.name}
                src={founder.photo}
                decorative
                className="rounded-[20px] border-4 border-surface shadow-float"
              />
            </li>
          ))}
        </ul>

        <div className={cn(floatCard, 'top-[10%] left-0')}>
          <span className="grid size-[30px] place-items-center rounded-[10px] bg-purple-light text-purple-deep">
            <CampusIcon className="size-4" />
          </span>
          <span>
            <strong className="block text-[13px] leading-tight font-extrabold text-ink">{campus.label}</strong>
            <small className="block text-[11px] leading-tight text-muted-foreground">{campus.caption}</small>
          </span>
        </div>
        <div className={cn(floatCard, 'right-0 bottom-[9%]')}>
          <span className="grid size-[30px] place-items-center rounded-[10px] bg-tone-orange/15 text-tone-orange-strong">
            <TeamIcon className="size-4" />
          </span>
          <span>
            <strong className="block text-[13px] leading-tight font-extrabold text-ink">{team.label}</strong>
            <small className="block text-[11px] leading-tight text-muted-foreground">{team.caption}</small>
          </span>
        </div>
      </div>
    </div>
  )
}

function MissionSection() {
  return (
    <section aria-labelledby="mission-title" className={cn('bg-page', SECTION_X, SECTION_Y)}>
      <SectionHeading id="mission-title" {...missionHeading} />

      <ul className="mx-auto grid max-w-[1160px] grid-cols-1 gap-4 tablet:grid-cols-3 tablet:gap-5">
        {missionPoints.map(({ title, description, icon: Icon }, index) => (
          <Reveal
            as="li"
            key={title}
            stagger={index}
            className="group hover-lift rounded-[22px] border border-line bg-surface p-6 shadow-card tablet:p-8"
          >
            <div className="mb-5 flex items-start justify-between">
              <span
                aria-hidden="true"
                className="icon-pop grid size-12 place-items-center rounded-[14px] bg-gradient-cta text-white shadow-card"
              >
                <Icon className="size-6" />
              </span>
              <span aria-hidden="true" className="text-sm font-extrabold text-purple/40 tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>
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
      className={cn('outline-none', SECTION_X, SECTION_Y)}
    >
      <SectionHeading id="team-title" {...teamHeading} />

      <ul className="mx-auto grid max-w-[1160px] grid-cols-1 gap-5 min-[560px]:grid-cols-2 desktop:grid-cols-4">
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
      className={cn('bg-page outline-none', SECTION_X, SECTION_Y)}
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
