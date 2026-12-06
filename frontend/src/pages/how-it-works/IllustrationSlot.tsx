import { useState } from 'react'
import { Sparkles, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  featureStyles,
  placeholderChart,
  placeholderSamples,
  scoreLevel,
  scoreLevels,
  type FeatureKey,
} from './howItWorksContent'

interface IllustrationSlotProps {
  /** Fixed path in public/, e.g. "/how-it-works/step-2-resume.png". */
  src: string
  alt: string
  /** Feature colour for the backdrop and the placeholder's icon tile. */
  accent: FeatureKey
  /** Shown in the placeholder's icon tile. */
  icon: LucideIcon
  /**
   * Hero: loaded eagerly; once the image is there it is shown unframed, blending into the white hero
   * like the landing illustration. Step: lazy-loaded, framed on the feature tint.
   */
  variant?: 'step' | 'hero'
  className?: string
}

/**
 * Every image on the How It Works page goes through this slot. The box has a fixed 4:3 ratio, so the
 * layout never jumps. While the file loads, or if it does not exist yet, a drawn placeholder (orbit,
 * feature icon tile, two floating cards) fills a rounded tinted frame, so the team can drop the real
 * images into public/how-it-works/ later with no code change.
 */
export function IllustrationSlot({ src, alt, accent, icon, variant = 'step', className }: IllustrationSlotProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const isHero = variant === 'hero'
  const bare = isHero && status === 'loaded'
  // The hero and the profile/dashboard slots sit on purple-light; the others on a 12% feature tint.
  const backdrop = isHero ? 'bg-purple-light' : featureStyles[accent].tint

  return (
    <div
      className={cn(
        // @container: the placeholder scales its cards with the slot width (cqw units below).
        '@container relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border transition-[background-color,border-color] duration-300 motion-reduce:transition-none',
        bare ? 'border-transparent' : cn('border-line', backdrop),
        className,
      )}
    >
      {status !== 'loaded' && <Placeholder accent={accent} icon={icon} />}

      {status !== 'error' && (
        <img
          src={src}
          alt={alt}
          width={1200}
          height={900}
          loading={isHero ? 'eager' : 'lazy'}
          fetchPriority={isHero ? 'high' : undefined}
          decoding="async"
          draggable={false}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={cn(
            'absolute object-contain transition-opacity duration-300 select-none motion-reduce:transition-none',
            isHero
              ? // Full box; the outer 5% fades out so a near-white image background has no visible edge.
                'inset-0 size-full mask-x-from-95% mask-y-from-95%'
              : // 18px margin; drop-shadow follows the visible image, not the box.
                'inset-[18px] size-[calc(100%_-_36px)] drop-shadow-card',
            status === 'loaded' ? 'opacity-100' : 'opacity-0',
          )}
        />
      )}
    </div>
  )
}

/** Chart bars from the landing hero card: heights and the four chart colours, in order. */
const CHART_BARS = [
  { height: 'h-[40%]', color: 'bg-chart-1' },
  { height: 'h-[70%]', color: 'bg-chart-2' },
  { height: 'h-[52%]', color: 'bg-chart-3' },
  { height: 'h-[88%]', color: 'bg-chart-4' },
  { height: 'h-full', color: 'bg-chart-2' },
] as const

/**
 * Decorative stand-in for a missing image, drawn like the landing hero art: faint orbit circles, the
 * feature icon tile in the middle and two white floating cards (a sample score and a mini chart).
 * Everything is sized in em from a font size tied to the slot width, so it looks the same from a
 * 250px phone column to a 560px hero.
 */
function Placeholder({ accent, icon: Icon }: { accent: FeatureKey; icon: LucideIcon }) {
  const style = featureStyles[accent]
  const sample = placeholderSamples[accent]
  const floatCard =
    'absolute rounded-[max(10px,1.25em)] border border-line bg-surface px-[1.1em] py-[0.85em] shadow-float'

  return (
    <div aria-hidden="true" className="absolute inset-0 text-[clamp(7px,2.5cqw,12px)] select-none">
      {/* Orbit, as the landing .orbit: light disc, darker band, light core, two thin rings. */}
      <div className="absolute top-1/2 left-1/2 aspect-square h-[88%] -translate-1/2 rounded-full bg-surface/55">
        <div className={cn('absolute inset-[8%] rounded-full', style.tint)} />
        <div className="absolute inset-[19%] rounded-full bg-surface/75" />
        <div className="absolute inset-[12%] rounded-full border border-surface" />
        <div className={cn('absolute inset-[27%] rounded-full border', style.ring)} />
      </div>

      <Sparkles className="absolute top-[11%] right-[13%] size-[2.4em] text-purple/45" />
      <Sparkles className="absolute top-[24%] right-[6%] size-[1.4em] text-purple/30" />

      {/* Feature icon tile. */}
      <div
        className={cn(
          'absolute top-1/2 left-1/2 grid size-[5.33em] -translate-1/2 place-items-center rounded-[1.6em] text-white shadow-float',
          style.tile,
        )}
      >
        <Icon className="size-[2.4em]" strokeWidth={1.8} />
      </div>

      {/* Card 1: sample score. */}
      <div className={cn(floatCard, 'top-[9%] left-[5%] flex items-center gap-[0.8em]')}>
        <span
          className={cn('grid size-[2.6em] shrink-0 place-items-center rounded-[max(8px,0.85em)]', style.tint, style.text)}
        >
          <Icon className="size-[1.35em]" />
        </span>
        <span>
          <strong className="block text-[1.05em] leading-tight font-extrabold whitespace-nowrap text-ink">
            {sample.label}
          </strong>
          <ScoreChip score={sample.score} className="mt-[0.4em] text-[0.8em]" />
        </span>
      </div>

      {/* Card 2: mini progress chart. */}
      <div className={cn(floatCard, 'right-[5%] bottom-[8%] w-[13.5em]')}>
        <strong className="block text-[1.05em] leading-tight font-extrabold text-ink">{placeholderChart.title}</strong>
        <small className="mt-[0.2em] hidden text-[0.75em] leading-tight text-muted-foreground @sm:block">
          {placeholderChart.caption}
        </small>
        <div className="mt-[0.7em] flex h-[4.4em] items-end gap-[0.55em] px-[0.25em]">
          {CHART_BARS.map((bar, index) => (
            <i key={index} className={cn('block flex-1 rounded-t-[5px] rounded-b-[2px]', bar.height, bar.color)} />
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * Score chip in the score colours (≥75 good, 50-74 improving, <50 needs work), e.g. "82 Good".
 * Padding is in em, so the chip scales with the font size given in className (default 12px).
 */
export function ScoreChip({ score, className }: { score: number; className?: string }) {
  const level = scoreLevels[scoreLevel(score)]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-[0.4em] rounded-full px-[0.75em] py-[0.3em] text-xs leading-tight font-bold whitespace-nowrap',
        level.chip,
        className,
      )}
    >
      <span className="font-extrabold tabular-nums">{score}</span>
      {level.label}
    </span>
  )
}
