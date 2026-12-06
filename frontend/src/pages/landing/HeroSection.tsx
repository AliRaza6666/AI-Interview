import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Eyebrow } from '@/components/Eyebrow'
import { Button } from '@/components/ui/button'
import { PRIMARY_CTA_HREF, sectionHref } from '@/lib/routes'
import { hero, heroStats } from './content'
import { HeroArt } from './HeroArt'

/**
 * Spec §4.2: two columns on tablet/desktop, stacked and centred on mobile.
 * Entrance: eyebrow, title, text, buttons and stats rise in one after another (enter-0 … enter-4).
 */
export function HeroSection() {
  return (
    <section
      id="home"
      tabIndex={-1}
      aria-labelledby="hero-title"
      className="grid items-center gap-6 px-[7%] pt-[42px] pb-[25px] text-center outline-none tablet:min-h-[490px] tablet:grid-cols-[1.02fr_0.98fr] tablet:gap-2.5 tablet:px-[6.5%] tablet:pt-[38px] tablet:pb-12 tablet:text-left desktop:gap-[35px] desktop:pt-[54px]"
    >
      <div>
        <Eyebrow className="mb-5 enter-0">{hero.eyebrow}</Eyebrow>

        <h1
          id="hero-title"
          className="mx-auto max-w-[570px] enter-1 text-[clamp(38px,11vw,51px)] leading-[1.08] font-[850] tracking-[-2px] tablet:mx-0 tablet:text-[clamp(39px,5vw,59px)] tablet:tracking-[-2.8px]"
        >
          {hero.titleStart} <span className="text-orange-text">{hero.titleAccent}</span>
        </h1>

        <p className="mx-auto mt-[17px] mb-[22px] max-w-[470px] enter-2 text-sm leading-[1.85] text-muted-foreground tablet:mx-0 tablet:mt-5 tablet:mb-[25px]">
          {hero.description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-[13px] enter-3 tablet:justify-start">
          <Button asChild>
            <Link to={PRIMARY_CTA_HREF}>
              {hero.primaryCta} <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to={sectionHref('how-it-works')}>{hero.secondaryCta}</Link>
          </Button>
        </div>

        <ul className="mt-[27px] flex enter-4 justify-center gap-6 tablet:mt-[35px] tablet:justify-start tablet:gap-7 desktop:gap-[42px]">
          {heroStats.map((stat) => (
            <li key={stat.label}>
              <strong className="block text-[25px] leading-[1.1] font-extrabold tracking-[-0.8px]">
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
