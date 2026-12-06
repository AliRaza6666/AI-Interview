import { Reveal } from '@/components/Reveal'
import { SectionHeading } from '@/components/SectionHeading'
import { cn } from '@/lib/utils'
import { features, featuresHeading, type Feature, type FeatureTone } from './content'

const toneClasses: Record<FeatureTone, string> = {
  pink: 'bg-feature-pink',
  purple: 'bg-feature-purple',
  blue: 'bg-feature-blue',
  orange: 'bg-feature-orange',
}

/**
 * Spec §4.3: 4 columns on desktop, 2 on tablet/mobile, 1 on small phones.
 * Cards rise in one after another as the grid scrolls into view.
 */
export function FeaturesSection() {
  return (
    <section
      id="features"
      tabIndex={-1}
      aria-labelledby="features-title"
      className="px-[7%] pt-10 pb-16 outline-none tablet:px-[6.5%] tablet:pt-12 tablet:pb-20 desktop:pb-24"
    >
      <SectionHeading
        id="features-title"
        align="split"
        eyebrow={featuresHeading.eyebrow}
        title={featuresHeading.title}
        description={featuresHeading.description}
      />

      <ul className="grid grid-cols-1 gap-4 xs:grid-cols-2 tablet:gap-5 desktop:grid-cols-4">
        {features.map((feature, index) => (
          <Reveal as="li" key={feature.title} stagger={index}>
            <FeatureCard feature={feature} />
          </Reveal>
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
        'group hover-lift relative h-full min-h-[180px] overflow-hidden rounded-[22px] p-6 text-white tablet:min-h-[220px] tablet:p-7',
        // Faint ring in the bottom-right corner, as in the design; it grows a little on hover.
        "after:pointer-events-none after:absolute after:-right-[38px] after:-bottom-[52px] after:size-[130px] after:rounded-full after:border after:border-white/25 after:transition-[scale] after:duration-500 after:ease-smooth after:content-[''] group-hover:after:scale-125 motion-reduce:after:transition-none",
        toneClasses[feature.tone],
      )}
    >
      <span aria-hidden="true" className="icon-pop mb-6 grid size-11 place-items-center rounded-[13px] bg-white/20">
        <Icon className="size-[22px]" />
      </span>
      <h3 className="mb-2 text-lg leading-tight font-extrabold tracking-[-0.3px] tablet:text-xl">{feature.title}</h3>
      <p className="max-w-[240px] text-sm leading-[1.65]">{feature.description}</p>
    </article>
  )
}
