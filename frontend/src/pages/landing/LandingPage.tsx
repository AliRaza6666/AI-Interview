import { usePageTitle } from '@/hooks/usePageTitle'
import { CtaSection } from './CtaSection'
import { FeaturesSection } from './FeaturesSection'
import { HeroSection } from './HeroSection'
import { HowItWorksSection } from './HowItWorksSection'

/** Public landing page at "/". Spec: specs/landing-page-spec.md. Design: design/landing.html. */
export function LandingPage() {
  usePageTitle()

  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CtaSection />
    </>
  )
}
