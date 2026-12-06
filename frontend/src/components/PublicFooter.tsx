import { Link } from 'react-router'
import { BrandMark } from '@/components/BrandMark'
import { FOOTER_LINKS, sectionHref } from '@/lib/routes'

const CURRENT_YEAR = new Date().getFullYear()

/** Footer for public pages. Carries id="about", the target of the navbar's "About" link (spec §4.6). */
export function PublicFooter() {
  return (
    <footer
      id="about"
      tabIndex={-1}
      className="flex flex-col items-center gap-5 border-t border-line px-[7%] py-7 text-center text-[13px] leading-relaxed text-muted-foreground outline-none tablet:px-[6.5%] tablet:py-8 desktop:flex-row desktop:justify-between desktop:text-left"
    >
      <div>
        <Link
          to={sectionHref('home')}
          aria-label="Career Compass home"
          className="inline-block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <BrandMark size="sm" />
        </Link>
        <p className="mt-2">Career Compass — An AI-powered career guidance and roadmap platform 03f.</p>
      </div>

      <p>© {CURRENT_YEAR} Career Compass. All rights reserved.</p>

      <nav aria-label="Footer">
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {FOOTER_LINKS.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                // Purple underline grows in from the centre on hover, like the navbar links.
                className="relative rounded text-sm font-semibold whitespace-nowrap text-ink-soft transition-colors outline-none after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-purple after:transition-transform after:duration-300 after:ease-smooth hover:text-purple-dark hover:after:scale-x-100 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:after:transition-none"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  )
}
