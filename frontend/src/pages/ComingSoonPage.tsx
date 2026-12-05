import { Link } from 'react-router'
import { Eyebrow } from '@/components/Eyebrow'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/hooks/usePageTitle'
import { ROUTES, sectionHref } from '@/lib/routes'

interface ComingSoonPageProps {
  /** What isn't built yet, e.g. "Sign in". */
  pageName: string
}

/**
 * Placeholder for documented routes whose ticket isn't built yet (spec FR-5).
 * No forms, no fake auth: just a message and a way back.
 */
export function ComingSoonPage({ pageName }: ComingSoonPageProps) {
  usePageTitle(`${pageName} – coming soon`)

  return (
    <section
      aria-labelledby="coming-soon-title"
      className="flex min-h-[60vh] flex-col items-center justify-center px-[7%] py-16 text-center"
    >
      <Eyebrow className="mb-5">Coming soon</Eyebrow>
      <h1
        id="coming-soon-title"
        className="max-w-[560px] text-[clamp(30px,7vw,44px)] leading-[1.1] font-[850] tracking-[-1.5px]"
      >
        {pageName} is on its way
      </h1>
      <p className="mt-4 max-w-[440px] text-sm leading-[1.85] text-muted-foreground">
        We&apos;re still building this part of Career Compass. In the meantime, take a look at what the
        platform will help you do.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to={ROUTES.home}>Back to home</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to={sectionHref('features')}>Explore features</Link>
        </Button>
      </div>
    </section>
  )
}
