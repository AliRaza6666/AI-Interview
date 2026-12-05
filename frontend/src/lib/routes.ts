/**
 * App routes. Only routes documented in CLAUDE.md are listed; add new ones when their ticket lands.
 */
export const ROUTES = {
  home: '/',
  login: '/login', // auth ticket not built yet: renders ComingSoonPage
} as const

/** The one destination of every "Get Started" / "Start Your Journey" button (spec FR-4). */
export const PRIMARY_CTA_HREF = ROUTES.login

/** Section anchors on the landing page. */
export type SectionId = 'home' | 'features' | 'how-it-works' | 'get-started' | 'about'

/** Absolute link to a landing-page section, so it also works from other public pages. */
export function sectionHref(id: SectionId): string {
  return `${ROUTES.home}#${id}`
}

export interface SectionLink {
  label: string
  section: SectionId
}

export const PUBLIC_NAV_LINKS: readonly SectionLink[] = [
  { label: 'Home', section: 'home' },
  { label: 'Features', section: 'features' },
  { label: 'How It Works', section: 'how-it-works' },
  { label: 'About', section: 'about' },
]

export const FOOTER_LINKS: readonly SectionLink[] = [
  { label: 'Features', section: 'features' },
  { label: 'How It Works', section: 'how-it-works' },
]
