/**
 * App routes. Only routes documented in CLAUDE.md are listed; add new ones when their ticket lands.
 */
export const ROUTES = {
  home: '/',
  about: '/about',
  howItWorks: '/how-it-works',
  /** Auth screen (Create account / Log in tabs). /signup and /login render it with that tab selected. */
  getStarted: '/get-started',
  signup: '/signup',
  login: '/login',
  /** 3-step profile wizard after sign-up (needs a session). */
  onboarding: '/onboarding',
  /**
   * Where a logged-in user with a complete profile goes. The Get Started ticket says "/" because the
   * dashboard isn't built yet; change this one line to '/dashboard' when it lands.
   */
  dashboard: '/',
  // Feature pages linked from the onboarding done screen; their tickets aren't built yet (ComingSoonPage).
  resume: '/resume',
  tests: '/tests',
  interview: '/interview',
} as const

/** The one destination of every "Get Started" / "Start Your Journey" button (spec FR-4). */
export const PRIMARY_CTA_HREF = ROUTES.getStarted

/** The auth screen's paths (/get-started and its /signup, /login aliases). */
export function isAuthPath(pathname: string): boolean {
  return pathname === ROUTES.getStarted || pathname === ROUTES.signup || pathname === ROUTES.login
}

/** Tabs of the auth screen, also used as the ?tab= value: /get-started?tab=login. */
export type AuthTab = 'signup' | 'login'

/** Link to the auth screen with a tab selected. */
export function authHref(tab: AuthTab): string {
  return `${ROUTES.getStarted}?tab=${tab}`
}

/** Section anchors on the landing page. */
export type SectionId = 'home' | 'features' | 'how-it-works' | 'get-started' | 'about'

/** Absolute link to a landing-page section, so it also works from other public pages. */
export function sectionHref(id: SectionId): string {
  return `${ROUTES.home}#${id}`
}

export interface PublicNavLink {
  label: string
  /** A landing-page section (`/#features`) or a page route (`/about`). Page routes show as active. */
  to: string
}

export const PUBLIC_NAV_LINKS: readonly PublicNavLink[] = [
  { label: 'Home', to: sectionHref('home') },
  { label: 'Features', to: sectionHref('features') },
  { label: 'How It Works', to: ROUTES.howItWorks },
  { label: 'About', to: ROUTES.about },
]

export const FOOTER_LINKS: readonly PublicNavLink[] = [
  { label: 'Features', to: sectionHref('features') },
  { label: 'How It Works', to: ROUTES.howItWorks },
  { label: 'About', to: ROUTES.about },
]
