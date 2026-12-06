import { Fragment } from 'react'
import { Link } from 'react-router'
import { ArrowDown, ArrowRight, ArrowUpRight, CircleCheck, RefreshCw } from 'lucide-react'
import { CtaBanner } from '@/components/CtaBanner'
import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'
import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { useInView } from '@/hooks/useInView'
import { usePageTitle } from '@/hooks/usePageTitle'
import { PRIMARY_CTA_HREF } from '@/lib/routes'
import { cn } from '@/lib/utils'
import {
  answerLane,
  featureStyles,
  feedbackLoop,
  hero,
  howItWorksCta,
  interviewFormula,
  interviewHeading,
  journeyHeading,
  privacyHeading,
  privacyPoints,
  readinessExample,
  readinessHeading,
  readinessLegend,
  readinessNote,
  readinessParts,
  scoreLevel,
  scoreLevels,
  startHeading,
  startOptions,
  startResult,
  steps,
  webcamLane,
  type FlowLane,
  type ReadinessPart,
  type StartOption,
} from './howItWorksContent'
import { IllustrationSlot, ScoreChip } from './IllustrationSlot'
import { StepRow } from './StepRow'

/*
 * Type scale below the hero (the hero keeps the landing hero sizes):
 *   section title 30 → 36 → 40px · subtitle 15 → 16px · card title 18-24px · body 15-16px · small 13-14px.
 * Spacing: sections 64 → 80 → 96px tall padding; side padding 7% (phones) / 6.5%, as on the landing page.
 * Motion: hero rises in on load; cards rise in, one after another, as they scroll into view; the
 * timeline line draws itself, the interview bar fills and the readiness rings sweep to their weight.
 */
const SECTION_X = 'px-[7%] tablet:px-[6.5%]'
const SECTION_Y = 'py-16 tablet:py-20 desktop:py-24'

/** Small uppercase label above a card's content ("Worked example", "Score colours"). */
const CARD_LABEL = 'text-xs font-extrabold tracking-[0.6px] text-muted-foreground uppercase'

/**
 * Public How It Works page at /how-it-works. Rendered inside PublicLayout (landing navbar + footer).
 * Static content only: all copy lives in ./howItWorksContent.ts. Design: design/landing.html.
 * Breakpoints: tablet = 681px (two-column hero), desktop = 901px (centre timeline),
 * xl = 1280px (horizontal interview flow, which needs ~190px per card at this text size).
 */
export function HowItWorksPage() {
  usePageTitle('How It Works')

  return (
    <>
      <HeroSection />
      <StartSection />
      <JourneySection />
      <InterviewSection />
      <ReadinessSection />
      <LoopSection />
      <PrivacySection />
      <CtaBanner
        titleId="hiw-cta-title"
        title={howItWorksCta.title}
        description={howItWorksCta.description}
        buttonLabel={howItWorksCta.button}
      />
    </>
  )
}

/** Two columns like the landing hero; stacked and centred below 681px. */
function HeroSection() {
  return (
    <section
      aria-labelledby="hiw-title"
      className="grid items-center gap-8 px-[7%] pt-[42px] pb-10 text-center tablet:min-h-[490px] tablet:grid-cols-[1.02fr_0.98fr] tablet:gap-2.5 tablet:px-[6.5%] tablet:pt-[38px] tablet:pb-12 tablet:text-left desktop:gap-[35px] desktop:pt-[54px]"
    >
      <div>
        <Eyebrow className="mb-5 enter-0">{hero.eyebrow}</Eyebrow>

        <h1
          id="hiw-title"
          className="mx-auto max-w-[570px] enter-1 text-[clamp(38px,11vw,51px)] leading-[1.08] font-[850] tracking-[-2px] text-ink tablet:mx-0 tablet:text-[clamp(39px,5vw,59px)] tablet:tracking-[-2.8px]"
        >
          {hero.titleStart} <span className="text-orange-text">{hero.titleAccent}</span>
        </h1>

        <p className="mx-auto mt-[17px] mb-[22px] max-w-[470px] enter-2 text-sm leading-[1.85] text-muted-foreground tablet:mx-0 tablet:mt-5 tablet:mb-[25px]">
          {hero.description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-[13px] enter-3 tablet:justify-start">
          <Button asChild>
            <Link to={PRIMARY_CTA_HREF}>
              {hero.primaryCta} <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
          {/* PublicLayout's useScrollToHash scrolls smoothly (instantly with reduced motion) and focuses #steps. */}
          <Button asChild variant="secondary">
            <Link to="#steps">{hero.secondaryCta}</Link>
          </Button>
        </div>
      </div>

      {/* Rises in with the text, then floats gently (motion-safe only). */}
      <div className="enter-2">
        <IllustrationSlot
          variant="hero"
          src={hero.image.src}
          alt={hero.image.alt}
          accent="profile"
          icon={hero.icon}
          className="mx-auto max-w-[600px] motion-safe:animate-float"
        />
      </div>
    </section>
  )
}

function StartSection() {
  const [manual, upload] = startOptions

  return (
    <section aria-labelledby="hiw-start-title" className={cn('bg-page', SECTION_X, SECTION_Y)}>
      <SectionHeading id="hiw-start-title" {...startHeading} />

      <div className="mx-auto grid max-w-[1000px] gap-4 tablet:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] tablet:gap-6">
        <Reveal>
          <StartCard option={manual} />
        </Reveal>
        <Reveal effect="pop" stagger={1} className="flex items-center justify-center">
          <span className="grid size-10 place-items-center rounded-full border border-line bg-surface text-xs font-extrabold tracking-[0.5px] text-muted-foreground shadow-card">
            OR
          </span>
        </Reveal>
        <Reveal stagger={2}>
          <StartCard option={upload} />
        </Reveal>
      </div>

      {/* Both paths meet in one profile. */}
      <Reveal stagger={3}>
        <span aria-hidden="true" className="mx-auto my-4 block h-8 w-0.5 rounded-full bg-purple/25" />
        <p className="mx-auto flex w-fit max-w-full items-center gap-3 rounded-[22px] border border-line bg-surface px-6 py-3.5 text-[15px] leading-snug font-semibold text-ink shadow-card tablet:rounded-full">
          <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-score-good" />
          {startResult}
        </p>
      </Reveal>
    </section>
  )
}

function StartCard({ option }: { option: StartOption }) {
  const style = featureStyles[option.feature]
  const Icon = option.icon

  return (
    <article className="group hover-lift flex h-full flex-col rounded-[22px] border border-line bg-surface p-6 shadow-card tablet:p-8">
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className={cn('icon-pop grid size-12 shrink-0 place-items-center rounded-[14px] text-white shadow-card', style.tile)}
        >
          <Icon className="size-6" />
        </span>
        <span className={cn('rounded-full px-3 py-1.5 text-xs font-bold', style.tint, style.text)}>{option.chip}</span>
      </div>

      <h3 className="mt-5 text-xl leading-snug font-extrabold tracking-[-0.5px] text-ink tablet:text-[22px]">
        {option.title}
      </h3>
      <p className="mt-2 text-[15px] leading-[1.7] text-muted-foreground">{option.description}</p>

      {/* mt-auto lines the two checklists up when the descriptions differ in length. */}
      <div className="mt-auto pt-6">
        <ol className="space-y-3 border-t border-line pt-5">
          {option.checklist.map((item) => (
            <li key={item} className="flex items-center gap-3 text-[15px] font-semibold text-ink-soft">
              <CircleCheck aria-hidden="true" className={cn('size-5 shrink-0', style.text)} />
              {item}
            </li>
          ))}
        </ol>
      </div>
    </article>
  )
}

/** The six steps. #steps is the target of the hero's "See the Steps" button. */
function JourneySection() {
  return (
    <section
      id="steps"
      tabIndex={-1}
      aria-labelledby="hiw-steps-title"
      className={cn('outline-none', SECTION_X, SECTION_Y)}
    >
      <SectionHeading id="hiw-steps-title" {...journeyHeading} />

      <ol className="mx-auto max-w-[1120px]">
        {steps.map((step, index) => (
          <StepRow
            key={step.number}
            step={step}
            reverse={index % 2 === 1}
            isFirst={index === 0}
            isLast={index === steps.length - 1}
          />
        ))}
      </ol>
    </section>
  )
}

/**
 * Two lanes. xl (≥1280px): horizontal rows on the same 5-column grid, so the webcam lane starts under
 * "You answer". Tablet and small laptops: the two lanes side by side as vertical lists.
 * Phones: one lane after the other.
 */
function InterviewSection() {
  return (
    <section aria-labelledby="hiw-interview-title" className={cn('bg-page', SECTION_X, SECTION_Y)}>
      <SectionHeading id="hiw-interview-title" {...interviewHeading} />

      <div className="mx-auto grid max-w-[1160px] gap-12 tablet:grid-cols-2 tablet:gap-8 xl:grid-cols-1 xl:gap-10">
        <div>
          <LaneHeader lane={answerLane} />
          <FlowList lane={answerLane} className="xl:grid-cols-5" />
        </div>

        {/* xl: columns 2-5 of the same 5-column grid, so it starts under "You answer". */}
        <div className="xl:grid xl:grid-cols-5 xl:gap-x-9">
          <LaneHeader lane={webcamLane} className="xl:col-span-4 xl:col-start-2" />
          <FlowList lane={webcamLane} className="xl:col-span-4 xl:col-start-2 xl:grid-cols-4" />
        </div>
      </div>

      <FormulaCard />
    </section>
  )
}

/** Lane name as a small pill (with the lane's colour dot), plus its optional hint beside it. */
function LaneHeader({ lane, className }: { lane: FlowLane; className?: string }) {
  return (
    <div className={cn('mb-5 flex flex-wrap items-center gap-x-3 gap-y-2', className)}>
      <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-extrabold tracking-[0.6px] whitespace-nowrap text-ink-soft uppercase shadow-card">
        <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', featureStyles[lane.feature].dot)} />
        {lane.label}
      </p>
      {lane.hint && <p className="text-sm text-muted-foreground">{lane.hint}</p>}
    </div>
  )
}

/** Cards joined by arrows: ArrowDown below 1280px, ArrowRight from 1280px. The last node is the lane's result. */
function FlowList({ lane, className }: { lane: FlowLane; className?: string }) {
  const style = featureStyles[lane.feature]
  const lastIndex = lane.nodes.length - 1

  return (
    <ol className={cn('grid gap-9', className)}>
      {lane.nodes.map((node, index) => {
        const Icon = node.icon
        const isResult = index === lastIndex
        return (
          // Cards appear in order, so the flow reads step by step as it scrolls in.
          <Reveal
            as="li"
            key={node.title}
            stagger={index}
            className={cn(
              'group hover-lift relative flex items-start gap-4 rounded-[18px] border p-5 xl:block',
              isResult ? cn('border-transparent', style.tint) : 'border-line bg-surface shadow-card',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'icon-pop grid size-11 shrink-0 place-items-center rounded-[13px]',
                isResult ? cn('text-white shadow-card', style.tile) : cn(style.tint, style.text),
              )}
            >
              <Icon className="size-5" />
            </span>
            <div className="min-w-0 xl:mt-4">
              <h3 className="text-base leading-snug font-extrabold text-ink">{node.title}</h3>
              <p className="mt-1 text-sm leading-[1.6] text-muted-foreground">{node.description}</p>
            </div>

            {/* 20px arrow centred in the 36px gap to the next card. */}
            {!isResult && (
              <>
                <ArrowDown
                  aria-hidden="true"
                  className={cn('absolute -bottom-7 left-1/2 size-5 -translate-x-1/2 xl:hidden', style.text)}
                />
                <ArrowRight
                  aria-hidden="true"
                  className={cn('absolute top-1/2 -right-7 hidden size-5 -translate-y-1/2 xl:block', style.text)}
                />
              </>
            )}
          </Reveal>
        )
      })}
    </ol>
  )
}

/** Overall = 70% answers + 30% behaviour, as text and as a stacked bar (CLAUDE.md "Interview"). */
function FormulaCard() {
  const { title, parts, note } = interviewFormula
  const [barRef, barInView] = useInView()

  return (
    <Reveal className="mx-auto mt-14 max-w-[780px] rounded-[22px] border border-line bg-surface p-6 shadow-card tablet:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1.5">
        <h3 className="text-lg font-extrabold tracking-[-0.3px] text-ink tablet:text-xl">{title}</h3>
        <p className="text-[15px] font-semibold text-ink-soft tabular-nums tablet:text-base">
          ={' '}
          {parts.map((part, index) => (
            <Fragment key={part.label}>
              {index > 0 && ' + '}
              <span className={cn('font-extrabold', featureStyles[part.feature].text)}>{part.weight}%</span>{' '}
              {part.label.toLowerCase()}
            </Fragment>
          ))}
        </p>
      </div>

      {/*
        The text above already states the split. The bar fills from the left the first time it is
        on screen (clip-path from "everything clipped" to "nothing clipped").
      */}
      <div
        ref={barRef}
        aria-hidden="true"
        className={cn(
          'mt-5 flex h-12 gap-1.5 overflow-hidden rounded-full motion-safe:transition-[clip-path] motion-safe:delay-200 motion-safe:duration-[1400ms] motion-safe:ease-smooth',
          barInView ? '[clip-path:inset(0)]' : 'motion-safe:[clip-path:inset(0_100%_0_0)]',
        )}
      >
        {parts.map((part) => (
          <span
            key={part.label}
            style={{ flexGrow: part.weight, flexBasis: 0 }}
            className={cn(
              'flex items-center px-5 text-sm font-extrabold text-white tabular-nums',
              featureStyles[part.feature].tile,
            )}
          >
            {part.weight}%
          </span>
        ))}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center gap-2">
            <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', featureStyles[part.feature].dot)} />
            <span>
              <strong className="font-bold text-ink">{part.label}:</strong> {part.detail}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-5 rounded-[14px] bg-page px-4 py-3 text-sm text-muted-foreground">{note}</p>
    </Reveal>
  )
}

/** Readiness = 40% tests + 35% interviews + 25% resume (CLAUDE.md "Readiness"), with a worked example. */
function ReadinessSection() {
  // Integer maths (score × percent / 100) so 60 × 35% is exactly 21, not 20.999….
  const contributions = readinessParts.map((part) => (part.exampleScore * part.weight) / 100)
  const total = contributions.reduce((sum, value) => sum + value, 0)

  return (
    <section aria-labelledby="hiw-readiness-title" className={cn(SECTION_X, SECTION_Y)}>
      <SectionHeading id="hiw-readiness-title" {...readinessHeading} />

      <ul className="mx-auto grid max-w-[1040px] gap-4 tablet:grid-cols-3 tablet:gap-5">
        {readinessParts.map((part, index) => (
          <Reveal
            as="li"
            key={part.label}
            stagger={index}
            className="hover-lift flex items-center gap-5 rounded-[22px] border border-line bg-surface p-6 shadow-card tablet:flex-col tablet:p-8 tablet:text-center"
          >
            <WeightRing part={part} delay={index * 150} />
            <div>
              <h3 className="text-lg font-extrabold tracking-[-0.3px] text-ink tablet:text-xl">{part.label}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{part.description}</p>
            </div>
          </Reveal>
        ))}
      </ul>

      <div className="mx-auto mt-5 grid max-w-[1040px] gap-4 tablet:grid-cols-[1.3fr_1fr] tablet:gap-5">
        <Reveal className="rounded-[22px] border border-line bg-page p-6 tablet:p-7">
          <table className="w-full text-[15px] tabular-nums">
            <caption className={cn(CARD_LABEL, 'mb-3 text-left')}>{readinessExample.title}</caption>
            <tbody>
              {readinessParts.map((part, index) => (
                <tr key={part.label} className="border-b border-line">
                  <th scope="row" className="py-2.5 pr-3 text-left font-semibold text-ink-soft">
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={cn('size-2.5 shrink-0 rounded-full', featureStyles[part.feature].dot)}
                      />
                      {part.label}
                    </span>
                  </th>
                  <td className="py-2.5 text-right whitespace-nowrap text-muted-foreground">
                    {part.exampleScore} × {part.weight}%
                  </td>
                  <td className="w-14 py-2.5 text-right font-extrabold text-ink">{contributions[index]}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="pt-4 text-left font-extrabold text-ink">
                  {readinessExample.totalLabel}
                </th>
                <td colSpan={2} className="pt-4 text-right">
                  <ScoreChip score={total} className="text-sm" />
                </td>
              </tr>
            </tfoot>
          </table>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{readinessNote}</p>
        </Reveal>

        <Reveal stagger={1} className="flex flex-col rounded-[22px] border border-line bg-page p-6 tablet:p-7">
          <p className={cn(CARD_LABEL, 'mb-4')}>{readinessLegend.title}</p>
          <ul className="space-y-3.5">
            {readinessLegend.samples.map((score) => (
              <li key={score} className="flex items-center justify-between gap-3">
                <ScoreChip score={score} className="text-sm" />
                <span className="text-sm font-semibold text-ink-soft tabular-nums">
                  {scoreLevels[scoreLevel(score)].range}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-auto pt-5 text-sm leading-relaxed text-muted-foreground">{readinessLegend.note}</p>
        </Reveal>
      </div>
    </section>
  )
}

/**
 * Ring filled to the part's weight. The arc sweeps from 0 to the weight the first time the ring is on
 * screen (stroke-dasharray transition, `delay` ms after its card). With reduced motion it is drawn
 * at once.
 */
function WeightRing({ part, delay }: { part: ReadinessPart; delay: number }) {
  const style = featureStyles[part.feature]
  const [ringRef, inView] = useInView()

  return (
    <div ref={ringRef} className="relative grid size-24 shrink-0 place-items-center tablet:size-[112px]">
      <svg viewBox="0 0 112 112" aria-hidden="true" className="absolute inset-0 size-full -rotate-90">
        <circle cx="56" cy="56" r="48" fill="none" strokeWidth="10" className={style.track} />
        <circle
          cx="56"
          cy="56"
          r="48"
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          pathLength={100}
          // Hidden until it starts, so the round cap doesn't show a dot at 0. Set as style (not SVG
          // attributes) so the CSS transition runs.
          style={{
            strokeDasharray: inView ? `${part.weight} 100` : '0 100',
            opacity: inView ? 1 : 0,
            transitionDelay: `${delay + 200}ms`,
          }}
          className={cn(
            'transition-[stroke-dasharray,opacity] duration-[1400ms] ease-smooth motion-reduce:transition-none',
            style.stroke,
          )}
        />
      </svg>
      <span className="relative text-[28px] leading-none font-[850] tracking-[-1px] text-ink tabular-nums tablet:text-[32px]">
        {part.weight}
        <span className="text-base tracking-normal">%</span>
      </span>
    </div>
  )
}

function LoopSection() {
  return (
    <section
      aria-labelledby="hiw-loop-title"
      className={cn('bg-page pt-16 tablet:pt-20 desktop:pt-24', SECTION_X)}
    >
      <Reveal className="group relative mx-auto max-w-[1120px] overflow-hidden rounded-[26px] border border-line bg-surface p-7 shadow-card tablet:flex tablet:items-center tablet:gap-9 tablet:p-10">
        {/* Faint circles in the corner, echoing the loop. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border border-purple/15"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 size-44 rounded-full border border-purple/15"
        />

        <span
          aria-hidden="true"
          className="relative grid size-16 shrink-0 place-items-center rounded-[18px] bg-purple-light text-purple"
        >
          {/* Turns half a circle while the card is hovered. */}
          <RefreshCw className="size-7 transition-[rotate] duration-700 ease-smooth group-hover:rotate-180 motion-reduce:transition-none" />
        </span>

        <div className="relative mt-5 tablet:mt-0">
          <h2
            id="hiw-loop-title"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl leading-tight font-extrabold tracking-[-0.8px] text-ink tablet:text-[30px]"
          >
            {feedbackLoop.cycle.map((word, index) => (
              <Fragment key={word}>
                {index > 0 && (
                  <>
                    <span className="sr-only">, </span>
                    <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-purple" />
                  </>
                )}
                <span>{word}</span>
              </Fragment>
            ))}
          </h2>
          <p className="mt-3 max-w-[720px] text-[15px] leading-[1.75] text-muted-foreground tablet:text-base">
            {feedbackLoop.description}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {feedbackLoop.pills.map((pill) => (
              <li
                key={pill}
                className="inline-flex items-center gap-1.5 rounded-full bg-purple-soft px-4 py-2 text-[13.5px] font-bold text-purple-deep"
              >
                <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
                {pill}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}

function PrivacySection() {
  return (
    <section
      aria-labelledby="hiw-privacy-title"
      className={cn('bg-page pt-5 pb-16 tablet:pb-20 desktop:pb-24', SECTION_X)}
    >
      <h2 id="hiw-privacy-title" className="sr-only">
        {privacyHeading}
      </h2>
      <ul className="mx-auto grid max-w-[1120px] gap-4 tablet:grid-cols-3 tablet:gap-5">
        {privacyPoints.map(({ title, description, icon: Icon }, index) => (
          <Reveal
            as="li"
            key={title}
            stagger={index}
            className="group hover-lift flex items-start gap-4 rounded-[20px] border border-line bg-surface p-5 tablet:p-6"
          >
            <span
              aria-hidden="true"
              className="icon-pop grid size-11 shrink-0 place-items-center rounded-[13px] bg-purple-light text-purple-strong"
            >
              <Icon className="size-5" />
            </span>
            <div>
              <p className="text-[15px] leading-snug font-bold text-ink">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
