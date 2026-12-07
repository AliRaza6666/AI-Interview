import { useEffect, useId, useRef, useState } from 'react'
import { Link, matchPath, useLocation } from 'react-router'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { BrandMark } from '@/components/BrandMark'
import { Button } from '@/components/ui/button'
import { useScrolled } from '@/hooks/useScrolled'
import { isAuthPath, PRIMARY_CTA_HREF, PUBLIC_NAV_LINKS, sectionHref } from '@/lib/routes'
import { cn } from '@/lib/utils'

/** Same value as --breakpoint-desktop in index.css: from this width the links show as a row. */
const DESKTOP_MEDIA_QUERY = '(min-width: 901px)'

/**
 * Navbar for public pages (landing, About, How It Works, and the /get-started auth screen). Spec §4.1, FR-3.
 * Below 901px the links collapse into a dropdown that opens from the menu button
 * (the full row does not fit between 681px and 900px).
 * A link to a page route (e.g. /about) is marked aria-current="page" and shown in purple-dark
 * while that page is open; section links (/#features) are never marked active.
 * The bar sticks to the top of the screen. Over the page top it is almost clear glass; once the page
 * scrolls it turns frosted white so the links stay readable over the content below.
 * On the auth screen the "Get Started" button is hidden: it would link to the page already open.
 */
export function PublicNavbar() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const navId = useId()
  const scrolled = useScrolled()
  const onAuthPage = isAuthPath(pathname)

  useEffect(() => {
    if (!menuOpen) return

    // Move focus into the panel so keyboard users land on the first link.
    headerRef.current?.querySelector<HTMLAnchorElement>(`[id="${navId}"] a`)?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggleRef.current?.focus()
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    const desktopQuery = window.matchMedia(DESKTOP_MEDIA_QUERY)
    const onViewportChange = () => {
      if (desktopQuery.matches) setMenuOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    desktopQuery.addEventListener('change', onViewportChange)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
      desktopQuery.removeEventListener('change', onViewportChange)
    }
  }, [menuOpen, navId])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header
      ref={headerRef}
      data-scrolled={scrolled}
      // Glass: 12% white + 16px backdrop blur (80% white once scrolled). The 1px edge is an inset ring
      // rather than a border so the bar's size and spacing don't change. z-30 keeps the bar and its
      // mobile dropdown above the page content scrolling underneath.
      className="sticky top-0 z-30 flex min-h-[70px] items-center justify-between gap-3 bg-surface/12 px-[6%] shadow-[0_8px_32px_rgb(76_57_145/0.08)] inset-ring inset-ring-surface/20 backdrop-blur-[16px] transition-[background-color,box-shadow] duration-300 data-[scrolled=true]:bg-surface/80 data-[scrolled=true]:shadow-[0_10px_34px_rgb(76_57_145/0.12)] tablet:min-h-[82px] tablet:gap-6 tablet:px-[6.5%]"
    >
      <Link
        to={sectionHref('home')}
        aria-label="Career Compass home"
        className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <BrandMark />
      </Link>

      <nav
        id={navId}
        aria-label="Main"
        className={cn(
          // Mobile and tablet: dropdown panel under the bar.
          'absolute inset-x-[6%] top-[calc(100%_-_4px)] z-10 rounded-[15px] border border-line bg-surface p-3 shadow-float tablet:inset-x-[6.5%]',
          menuOpen ? 'block origin-top motion-safe:animate-dropdown' : 'hidden',
          // Desktop: inline row.
          'desktop:static desktop:block desktop:border-0 desktop:bg-transparent desktop:p-0 desktop:shadow-none',
        )}
      >
        <ul className="flex flex-col gap-1 desktop:flex-row desktop:items-center desktop:gap-6 xl:gap-[34px]">
          {PUBLIC_NAV_LINKS.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                onClick={closeMenu}
                // Section links contain "#", so they never match a pathname and are never marked active.
                aria-current={matchPath(link.to, pathname) ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-11 items-center rounded-lg px-3 text-[15px] font-semibold whitespace-nowrap text-ink-soft transition-colors outline-none hover:bg-purple-soft hover:text-purple-dark focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-purple-soft aria-[current=page]:text-purple-dark desktop:min-h-0 desktop:px-0 desktop:py-1 desktop:text-[13px] desktop:hover:bg-transparent desktop:aria-[current=page]:bg-transparent',
                  // Desktop: a short purple bar under the link grows in from the centre on hover and
                  // stays under the current page.
                  'desktop:after:absolute desktop:after:inset-x-0 desktop:after:-bottom-1 desktop:after:h-0.5 desktop:after:scale-x-0 desktop:after:rounded-full desktop:after:bg-purple desktop:after:transition-transform desktop:after:duration-300 desktop:after:ease-smooth desktop:hover:after:scale-x-100 desktop:aria-[current=page]:after:scale-x-100 motion-reduce:after:transition-none',
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-2 tablet:gap-3">
        <Button asChild variant="secondary" className="hidden tablet:inline-flex">
          <Link to={sectionHref('features')}>Explore</Link>
        </Button>
        {/* Hidden below 480px, where it doesn't fit next to the logo; the hero CTA sits right below. */}
        {!onAuthPage && (
          <Button asChild size="sm" className="hidden min-[480px]:inline-flex tablet:px-[23px] tablet:py-3 tablet:text-[13px]">
            <Link to={PRIMARY_CTA_HREF}>
              Get Started <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        )}
        <button
          ref={toggleRef}
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls={navId}
          onClick={() => setMenuOpen((open) => !open)}
          className="grid size-11 place-items-center rounded-xl text-ink transition-colors outline-none hover:bg-purple-soft focus-visible:ring-3 focus-visible:ring-ring/50 desktop:hidden"
        >
          {/* key: each icon mounts fresh, so it turns in when the menu opens or closes. */}
          {menuOpen ? (
            <X key="close" aria-hidden="true" className="size-6 motion-safe:animate-icon-in" />
          ) : (
            <Menu key="open" aria-hidden="true" className="size-6 motion-safe:animate-icon-in" />
          )}
        </button>
      </div>
    </header>
  )
}
