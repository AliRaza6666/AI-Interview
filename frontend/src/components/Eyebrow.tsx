import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Small uppercase pill label with a purple dot, shown above big headings. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-2 rounded-full bg-purple-soft px-[13px] py-[7px] text-[11px] font-extrabold tracking-[0.55px] text-purple-strong uppercase',
        className,
      )}
    >
      <span aria-hidden="true" className="size-[7px] rounded-full bg-purple" />
      {children}
    </p>
  )
}
