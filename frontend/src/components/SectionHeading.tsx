import type { ReactNode } from 'react'
import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'
import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  /** id of the h2, for the section's aria-labelledby. */
  id: string
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  /**
   * center (default): everything centred. split: eyebrow + title on the left, description on the
   * right from 901px (landing "Features"); stacked and left-aligned below that.
   */
  align?: 'center' | 'split'
  className?: string
}

/**
 * Section heading used on every public page (CLAUDE.md "Type scale"):
 * eyebrow pill, h2 30 → 36 → 40px weight 800, muted subtitle 15 → 16px. Fades up into view.
 */
export function SectionHeading({ id, eyebrow, title, description, align = 'center', className }: SectionHeadingProps) {
  const isSplit = align === 'split'

  return (
    <Reveal
      className={cn(
        'mb-10 tablet:mb-14',
        isSplit
          ? 'desktop:flex desktop:items-end desktop:justify-between desktop:gap-10'
          : 'mx-auto max-w-[680px] text-center',
        className,
      )}
    >
      <div className={cn(isSplit && 'max-w-[600px]')}>
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <h2
          id={id}
          className="text-[30px] leading-[1.15] font-extrabold tracking-[-1px] text-ink tablet:text-4xl desktop:text-[40px] desktop:tracking-[-1.4px]"
        >
          {title}
        </h2>
      </div>
      {description && (
        <p
          className={cn(
            'text-[15px] leading-[1.7] text-muted-foreground tablet:text-base',
            isSplit ? 'mt-4 max-w-[440px] desktop:mt-0 desktop:mb-1.5' : 'mt-3',
          )}
        >
          {description}
        </p>
      )}
    </Reveal>
  )
}
