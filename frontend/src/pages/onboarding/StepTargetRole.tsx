import { CircleCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { onboardingCopy, type RoleOption } from '../get-started/getStartedContent'
import type { TargetRole } from './onboardingModel'
import { RadioCards } from './RadioCards'
import { StepHeader } from './StepHeader'

interface StepTargetRoleProps {
  value: TargetRole | null
  onChange: (role: TargetRole) => void
}

const copy = onboardingCopy.targetRole
const ROLES: readonly RoleOption[] = copy.roles
const VALUES = ROLES.map((role) => role.value)

/** Step 3: role cards, 3 columns on desktop, 2 on tablet, 1 on phones. */
export function StepTargetRole({ value, onChange }: StepTargetRoleProps) {
  return (
    <>
      <StepHeader titleId="step-role-title" title={copy.title} subtitle={copy.subtitle} />

      <RadioCards
        options={VALUES}
        value={value}
        onChange={onChange}
        labelledBy="step-role-title"
        described
        className="mt-6 grid gap-3 tablet:grid-cols-2 desktop:grid-cols-3"
        optionClassName={(checked) =>
          cn(
            'group relative flex items-center gap-3 rounded-[18px] border p-4 transition-[border-color,background-color,box-shadow] duration-200 motion-reduce:transition-none tablet:flex-col tablet:items-start',
            checked ? 'border-purple bg-purple-light shadow-card' : 'border-line bg-surface shadow-card hover:border-purple/35',
          )
        }
        renderOption={(option, { checked, labelId, descriptionId }) => {
          const role = ROLES.find((candidate) => candidate.value === option)!
          const Icon = role.icon
          return (
            <>
              {checked && (
                <CircleCheck
                  aria-hidden="true"
                  className="absolute top-3 right-3 size-5 rounded-full bg-surface text-purple motion-safe:animate-pop"
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  'icon-pop grid size-11 shrink-0 place-items-center rounded-[13px] text-purple-deep',
                  checked ? 'bg-surface' : 'bg-purple-light',
                )}
              >
                <Icon className="size-[21px]" />
              </span>
              <span className="min-w-0 pr-6 tablet:pr-0">
                <span id={labelId} className="block text-[15px] leading-snug font-extrabold tracking-[-0.2px] text-ink">
                  {role.title}
                </span>
                <span id={descriptionId} className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">
                  {role.description}
                </span>
              </span>
            </>
          )
        }}
      />
    </>
  )
}
