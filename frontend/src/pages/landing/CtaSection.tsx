import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PRIMARY_CTA_HREF } from '@/lib/routes'
import { cta } from './content'

/** Spec §4.5: purple banner; side by side on tablet/desktop, stacked and centred on mobile. */
export function CtaSection() {
  return (
    <section
      id="get-started"
      tabIndex={-1}
      aria-labelledby="cta-title"
      className="mx-[7%] my-[35px] rounded-[22px] bg-gradient-cta px-[22px] py-[27px] text-center text-white outline-none tablet:mx-[6.5%] tablet:my-[55px] tablet:flex tablet:items-center tablet:justify-between tablet:gap-5 tablet:p-[35px] tablet:text-left"
    >
      <div>
        <h2 id="cta-title" className="mb-[7px] text-2xl leading-tight font-extrabold tracking-[-0.5px]">
          {cta.title}
        </h2>
        <p className="text-[13px]">{cta.description}</p>
      </div>
      <Button asChild variant="white" className="mt-[18px] tablet:mt-0">
        <Link to={PRIMARY_CTA_HREF}>
          {cta.button} <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  )
}
