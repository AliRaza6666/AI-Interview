interface StepHeaderProps {
  titleId: string
  title: string
  subtitle: string
}

/**
 * Title and subtitle of a wizard step. The h1 takes focus when the step changes (OnboardingPage),
 * so screen readers announce the new step; tabIndex -1 keeps it out of the tab order.
 */
export function StepHeader({ titleId, title, subtitle }: StepHeaderProps) {
  return (
    <header>
      <h1
        id={titleId}
        tabIndex={-1}
        className="text-[26px] leading-[1.15] font-[850] tracking-[-1.2px] text-ink outline-none tablet:text-[30px]"
      >
        {title}
      </h1>
      <p className="mt-2 text-[13.5px] leading-[1.6] text-muted-foreground tablet:text-sm">{subtitle}</p>
    </header>
  )
}
