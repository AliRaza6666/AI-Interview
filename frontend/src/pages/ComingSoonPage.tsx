import { Link } from 'react-router'
import { ArrowRight, Rocket } from 'lucide-react'
import { PageMessage } from '@/components/PageMessage'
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
    <PageMessage
      titleId="coming-soon-title"
      eyebrow="Coming soon"
      title={`${pageName} is on its way`}
      icon={Rocket}
      description={
        <>
          We&apos;re still building this part of Career Compass. In the meantime, take a look at what the
          platform will help you do.
        </>
      }
    >
      <Button asChild>
        <Link to={ROUTES.home}>Back to home</Link>
      </Button>
      <Button asChild variant="secondary">
        <Link to={sectionHref('features')}>
          Explore features <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </PageMessage>
  )
}
