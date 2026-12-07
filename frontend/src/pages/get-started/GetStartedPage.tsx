import { useLocation, useSearchParams } from 'react-router'
import { usePageTitle } from '@/hooks/usePageTitle'
import { ROUTES, type AuthTab } from '@/lib/routes'
import { AuthCard } from './AuthCard'
import { BrandPanel } from './BrandPanel'
import { pageTitles } from './getStartedContent'

/**
 * /get-started, /signup and /login: brand panel + auth card, split in two from 901px.
 * Rendered inside PublicLayout, so the landing navbar and footer link to every other public page.
 * The tab comes from ?tab=signup|login, else from the path (/login -> Log in, otherwise Create account);
 * switching tabs updates ?tab= without adding a history entry. Design: design/landing.html.
 */
export function GetStartedPage() {
  usePageTitle(pageTitles.getStarted)
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = resolveTab(searchParams.get('tab'), pathname)

  const onTabChange = (next: AuthTab) => {
    setSearchParams({ tab: next }, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="desktop:grid desktop:min-h-[640px] desktop:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)]">
      <BrandPanel />
      <div className="flex items-center justify-center px-[4%] pt-6 pb-10 xs:px-[6%] tablet:px-8 tablet:pt-4 tablet:pb-14 desktop:py-12">
        <AuthCard tab={tab} onTabChange={onTabChange} />
      </div>
    </div>
  )
}

function resolveTab(param: string | null, pathname: string): AuthTab {
  if (param === 'signup' || param === 'login') return param
  return pathname === ROUTES.login ? 'login' : 'signup'
}
