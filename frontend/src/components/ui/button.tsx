import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

/*
 * shadcn/ui Button restyled to the Career Compass design (CLAUDE.md "Shapes": pill buttons,
 * weight 700, 13px, slight lift on hover, small press-in when clicked; a trailing arrow icon nudges
 * in its direction on hover). Variant names follow shadcn so generated components
 * keep working. CLAUDE.md names map to:
 *   Primary  -> variant="default"   (purple gradient)
 *   Ghost    -> variant="secondary" (#f3efff background, #5c4ab0 text)
 *   White    -> variant="white"     (on purple backgrounds)
 * Render links with <Button asChild><Link to="…">…</Link></Button>.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent bg-clip-padding font-bold whitespace-nowrap transition-[translate,scale,box-shadow,background-color,color] duration-200 ease-smooth outline-none select-none hover:-translate-y-0.5 focus-visible:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-0 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0 motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:transition-[translate] [&_svg]:duration-300 [&_svg]:ease-smooth [&_svg:not([class*='size-'])]:size-4 motion-safe:hover:[&_.lucide-arrow-right]:translate-x-[3px] motion-safe:hover:[&_.lucide-arrow-up-right]:translate-x-0.5 motion-safe:hover:[&_.lucide-arrow-up-right]:-translate-y-0.5",
  {
    variants: {
      variant: {
        default: "bg-gradient-primary text-white shadow-btn hover:shadow-btn-hover",
        secondary: "bg-purple-soft text-purple-deep hover:bg-purple-light",
        white:
          "bg-white text-purple-dark shadow-btn hover:shadow-btn-hover focus-visible:ring-white/70",
        outline: "border-line bg-surface text-ink hover:bg-purple-soft aria-expanded:bg-purple-soft",
        ghost: "text-ink hover:bg-purple-soft hover:text-purple-deep aria-expanded:bg-purple-soft",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:ring-destructive/20",
        link: "text-purple-dark underline-offset-4 hover:translate-y-0 hover:underline",
      },
      size: {
        default: "px-[23px] py-3 text-[13px]",
        sm: "px-4 py-2.5 text-xs",
        lg: "px-7 py-3.5 text-sm",
        icon: "size-11",
        "icon-sm": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

// buttonVariants is exported because other shadcn components import it from here.
// oxlint-disable-next-line react/only-export-components
export { Button, buttonVariants }
