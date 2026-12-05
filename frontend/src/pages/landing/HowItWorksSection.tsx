import { howItWorks, steps } from './content'

/** Spec §4.4: three numbered steps; one column on mobile. */
export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      tabIndex={-1}
      aria-labelledby="how-it-works-title"
      className="bg-page px-[7%] py-12 text-center outline-none tablet:px-[6.5%] tablet:py-[62px]"
    >
      <h2 id="how-it-works-title" className="mb-[9px] text-[28px] leading-tight font-extrabold tracking-[-0.8px]">
        {howItWorks.title}
      </h2>
      <p className="mb-[30px] text-[13px] text-muted-foreground">{howItWorks.description}</p>

      <ol className="grid grid-cols-1 gap-[18px] text-left tablet:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-[17px] border border-line bg-surface p-[22px]">
            <span
              aria-hidden="true"
              className="mb-[13px] grid size-[34px] place-items-center rounded-[11px] bg-purple-light text-sm font-extrabold text-purple-deep tabular-nums"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="mb-1.5 text-[15px] font-bold">{step.title}</h3>
            <p className="text-[13px] text-muted-foreground">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
