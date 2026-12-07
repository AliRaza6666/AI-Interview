import { useState, type ComponentType, type SVGProps } from 'react'
import { Mail, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Founder } from './aboutContent'

/**
 * Team card on the About page: photo first (inset like the onboarding option cards), then name +
 * role, expertise chips, bio and optional links.
 * Hover: the card lifts (hover-lift) and the photo zooms in a little.
 * The photo falls back to the founder's initials while it loads or if the file is missing, so a
 * real photo can be dropped into public/team/ later with no code change.
 */
export function FounderCard({ founder }: { founder: Founder }) {
  const links = founderLinks(founder)

  return (
    <article className="group hover-lift flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-surface p-3 shadow-card">
      <FounderPhoto name={founder.name} src={founder.photo} className="rounded-[16px]" />

      <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
        <h3 className="text-lg leading-snug font-extrabold tracking-[-0.4px] text-ink">{founder.name}</h3>
        {/* purple-dark is 5.2:1 on white: fine for 13px semibold text. */}
        <p className="mt-0.5 text-[13px] font-semibold text-purple-dark">{founder.role}</p>

        <ul aria-label={`${founder.name}'s expertise`} className="mt-4 flex flex-wrap gap-1.5">
          {founder.expertise.map((skill) => (
            <li
              key={skill}
              className="rounded-full bg-purple-light px-3 py-1 text-xs leading-tight font-bold text-purple-deep"
            >
              {skill}
            </li>
          ))}
        </ul>

        <p className="mt-4 text-sm leading-[1.7] text-muted-foreground">{founder.bio}</p>

        {links.length > 0 && (
          <ul className="mt-auto flex gap-2 pt-4">
            {links.map(({ key, href, label, external, Icon }) => (
              <li key={key}>
                <a
                  href={href}
                  aria-label={label}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="grid size-9 place-items-center rounded-full bg-purple-soft text-purple-deep transition-[translate,background-color] duration-200 outline-none hover:-translate-y-0.5 hover:bg-purple-light focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <Icon aria-hidden="true" className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

interface FounderPhotoProps {
  name: string
  src: string
  className?: string
  /** Decorative copy (hero collage): empty alt, so screen readers don't hear the team twice. */
  decorative?: boolean
}

/** Square photo with the founder's initials underneath (shown while loading or if the file is missing). */
export function FounderPhoto({ name, src, className, decorative = false }: FounderPhotoProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')

  return (
    <div className={cn('relative aspect-square overflow-hidden rounded-[18px] bg-purple-light', className)}>
      {/* Faint orbit ring, as on the landing hero. */}
      <span aria-hidden="true" className="absolute inset-[14%] rounded-full border border-purple/18" />

      {/* Initials avatar: always underneath; the photo covers it once loaded. */}
      <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-1.5">
        <User className="size-5 text-purple" />
        <span className="text-[44px] leading-none font-[850] tracking-[-1.5px] text-purple-dark">
          {initialsOf(name)}
        </span>
      </div>

      {status !== 'error' && (
        <img
          src={src}
          alt={decorative ? '' : `Photo of ${name}`}
          loading="lazy"
          decoding="async"
          width={600}
          height={600}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={cn(
            // Zooms in slightly while the card is hovered.
            'absolute inset-0 size-full object-cover object-top transition-[opacity,scale] duration-700 ease-smooth group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100',
            status === 'loaded' ? 'opacity-100' : 'opacity-0',
          )}
        />
      )}
    </div>
  )
}

/** "Ali Hamza" -> "AH": first letter of the first and last word. */
function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

interface FounderLink {
  key: string
  href: string
  label: string
  external: boolean
  Icon: IconComponent
}

/** Only links with a non-empty value are returned, so empty ones are hidden. */
function founderLinks({ name, links }: Founder): FounderLink[] {
  const linkedin = links?.linkedin?.trim()
  const github = links?.github?.trim()
  const email = links?.email?.trim()

  const result: FounderLink[] = []
  if (linkedin) {
    result.push({ key: 'linkedin', href: linkedin, label: `${name} on LinkedIn`, external: true, Icon: LinkedInIcon })
  }
  if (github) {
    result.push({ key: 'github', href: github, label: `${name} on GitHub`, external: true, Icon: GitHubIcon })
  }
  if (email) {
    result.push({ key: 'email', href: `mailto:${email}`, label: `Email ${name}`, external: false, Icon: Mail })
  }
  return result
}

/*
 * lucide-react v1 no longer ships brand icons, so the LinkedIn and GitHub marks are inlined
 * (paths from Simple Icons, CC0). They take className/aria props like a lucide icon.
 */
function LinkedInIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

function GitHubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}
