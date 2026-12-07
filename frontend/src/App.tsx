import { Route, Routes } from 'react-router'
import { PublicLayout } from '@/components/PublicLayout'
import { AboutPage } from '@/pages/about/AboutPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { GetStartedPage } from '@/pages/get-started/GetStartedPage'
import { HowItWorksPage } from '@/pages/how-it-works/HowItWorksPage'
import { LandingPage } from '@/pages/landing/LandingPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { OnboardingPage } from '@/pages/onboarding/OnboardingPage'
import { ROUTES } from '@/lib/routes'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<LandingPage />} />
        <Route path={ROUTES.about} element={<AboutPage />} />
        <Route path={ROUTES.howItWorks} element={<HowItWorksPage />} />
        {/* Auth screen: same page for the three paths, tab picked from the path or ?tab=. */}
        <Route path={ROUTES.getStarted} element={<GetStartedPage />} />
        <Route path={ROUTES.signup} element={<GetStartedPage />} />
        <Route path={ROUTES.login} element={<GetStartedPage />} />
        {/* Linked from the onboarding done screen; their tickets aren't built yet. */}
        <Route path={ROUTES.resume} element={<ComingSoonPage pageName="Resume Analysis" />} />
        <Route path={ROUTES.tests} element={<ComingSoonPage pageName="Mock Tests" />} />
        <Route path={ROUTES.interview} element={<ComingSoonPage pageName="Mock Interview" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Onboarding wizard: its own focused page shell (logo + log out), no landing navbar/footer. */}
      <Route path={ROUTES.onboarding} element={<OnboardingPage />} />
    </Routes>
  )
}
