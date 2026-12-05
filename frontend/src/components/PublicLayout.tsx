import { Outlet } from 'react-router'
import { PublicFooter } from '@/components/PublicFooter'
import { PublicNavbar } from '@/components/PublicNavbar'
import { useScrollToHash } from '@/hooks/useScrollToHash'

/** Route layout for public pages: white rounded page shell with the landing navbar and footer. */
export function PublicLayout() {
  useScrollToHash()

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-purple-deep focus:shadow-float"
      >
        Skip to content
      </a>
      <div className="mx-auto my-2.5 w-[min(100%_-_20px,560px)] overflow-hidden rounded-[19px] border border-line bg-surface shadow-shell tablet:my-[18px] tablet:w-[min(1240px,100%_-_44px)] tablet:rounded-[26px]">
        <PublicNavbar />
        <main id="main" tabIndex={-1} className="outline-none">
          <Outlet />
        </main>
        <PublicFooter />
      </div>
    </>
  )
}
