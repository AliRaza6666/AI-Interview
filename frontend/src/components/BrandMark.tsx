import { cn } from '@/lib/utils'

interface BrandMarkProps {
  /** md: navbar (21px word mark), sm: footer (17px). */
  size?: 'md' | 'sm'
  className?: string
}

/** Career Compass logo: purple gradient "C" square + word mark. Wrap it in a link where needed. */
export function BrandMark({ size = 'md', className }: BrandMarkProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5 font-[850] tracking-[-0.8px] whitespace-nowrap text-ink',
        size === 'md' ? 'text-[21px]' : 'text-[17px]',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-[34px] place-items-center rounded-[11px] bg-gradient-brand text-[19px] font-black text-white shadow-brand"
      >
        C
      </span>
      Career Compass
    </span>
  )
}
