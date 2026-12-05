import { useEffect } from 'react'

const SITE_NAME = 'Career Compass'
const DEFAULT_TITLE = `${SITE_NAME} | Build Your Career. Shape Your Future.`

/** Sets the browser tab title. Without a title, uses the landing page title (same as index.html). */
export function usePageTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE
  }, [title])
}
