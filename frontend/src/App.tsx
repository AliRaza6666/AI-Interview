import { Route, Routes } from 'react-router'
import { PublicLayout } from '@/components/PublicLayout'
import { AboutPage } from '@/pages/about/AboutPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { LandingPage } from '@/pages/landing/LandingPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ROUTES } from '@/lib/routes'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<LandingPage />} />
        <Route path={ROUTES.about} element={<AboutPage />} />
        <Route path={ROUTES.login} element={<ComingSoonPage pageName="Sign in" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
