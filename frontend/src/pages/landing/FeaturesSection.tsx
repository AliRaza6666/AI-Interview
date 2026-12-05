import { cn } from '@/lib/utils'
import { features, featuresHeading, type Feature, type FeatureTone } from './content'

const toneClasses: Record<FeatureTone, string> = {
  pink: 'bg-feature-pink',
  purple: 'bg-feature-purple',
  blue: 'bg-feature-blue',
  orange: 'bg-feature-orange',
}

/** Spec §4.3: 4 columns on desktop, 2 on tablet/mobile, 1 on small phones. */
export function FeaturesSection() {
  return (
    <section
      id="features"
      tabIndex={-1}
      aria-labelledby="features-title"
      className="px-[7%] pt-5 pb-12 outline-none tablet:px-[6.5%] tablet:pt-2 tablet:pb-[66px]"
    >
      <div className="mb-[23px] tablet:flex tablet:items-end tablet:justify-between tablet:gap-5">
        <h2
          id="features-title"
          className="max-w-[330px] text-[23px] leading-tight font-extrabold tracking-[-0.7px]"
        >
          {featuresHeading.title}
        </h2>
        <p className="mt-[9px] max-w-[360px] text-[13px] text-muted-foreground tablet:mt-0">
          {featuresHeading.description}
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-[11px] xs:grid-cols-2 tablet:gap-[17px] desktop:grid-cols-4">
        {features.map((feature) => (
          <li key={feature.title}>
            <FeatureCard feature={feature} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function FeatureCard({ feature }: { feature: Feature }) {
  const Icon = feature.icon
  return (
    <article
      className={cn(
        'relative h-full min-h-[145px] overflow-hidden rounded-[20px] px-[15px] py-[18px] text-white transition-transform duration-200 hover:-translate-y-[5px] motion-reduce:transition-none motion-reduce:hover:translate-y-0 xs:min-h-[160px] tablet:min-h-[175px] tablet:px-5 tablet:py-[23px]',
        // Faint ring in the bottom-right corner, as in the design.
        "after:pointer-events-none after:absolute after:-right-[38px] after:-bottom-[52px] after:size-[120px] after:rounded-full after:border after:border-white/25 after:content-['']",
        toneClasses[feature.tone],
      )}
    >
      <span
        aria-hidden="true"
        className="mb-5 grid size-[38px] place-items-center rounded-xl bg-white/20"
      >
        <Icon className="size-5" />
      </span>
      <h3 className="mb-1.5 text-sm leading-tight font-bold tablet:text-base">{feature.title}</h3>
      <p className="max-w-[210px] text-xs leading-normal">{feature.description}</p>
    </article>
  )
}
