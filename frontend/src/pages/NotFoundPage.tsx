import { Link } from 'react-router'
import { Eyebrow } from '@/components/Eyebrow'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/hooks/usePageTitle'
import { ROUTES } from '@/lib/routes'

/** Fallback for unknown URLs. */
export function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <section
      aria-labelledby="not-found-title"
      className="flex min-h-[60vh] flex-col items-center justify-center px-[7%] py-16 text-center"
    >
      <Eyebrow className="mb-5">404</Eyebrow>
      <h1
        id="not-found-title"
        className="text-[clamp(30px,7vw,44px)] leading-[1.1] font-[850] tracking-[-1.5px]"
      >
        Page not found
      </h1>
      <p className="mt-4 max-w-[440px] text-sm leading-[1.85] text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <Button asChild className="mt-7">
        <Link to={ROUTES.home}>Back to home</Link>
      </Button>
    </section>
  )
}
