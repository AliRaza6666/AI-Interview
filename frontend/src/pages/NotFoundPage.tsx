import { Link } from 'react-router'
import { ArrowRight, Compass } from 'lucide-react'
import { PageMessage } from '@/components/PageMessage'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/hooks/usePageTitle'
import { ROUTES } from '@/lib/routes'

/** Fallback for unknown URLs. */
export function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <PageMessage
      titleId="not-found-title"
      eyebrow="404"
      title="Page not found"
      icon={Compass}
      description={<>The page you&apos;re looking for doesn&apos;t exist or has moved.</>}
    >
      <Button asChild>
        <Link to={ROUTES.home}>Back to home</Link>
      </Button>
      <Button asChild variant="secondary">
        <Link to={ROUTES.howItWorks}>
          See how it works <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </PageMessage>
  )
}
