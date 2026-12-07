import { useId, type ComponentProps, type ReactNode } from 'react'
import { ChevronDown, CircleExclamationPoint, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/*
 * Form fields in the landing style: 12.5px bold label 6px above, 46px input with radius 12px, 1px line
 * border, optional lucide icon on the left, purple focus ring; errors turn the border red and show a
 * 12px message with an icon underneath (aria-invalid + aria-describedby).
 * Inputs use 16px text on phones (iOS zooms into anything smaller on focus), 13.5px from 681px.
 */

const LABEL = 'mb-1.5 block text-[12.5px] leading-tight font-bold text-ink'

const CONTROL =
  'h-[46px] w-full rounded-[12px] border border-line bg-surface text-base text-ink transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-muted-foreground/80 focus:border-purple focus:ring-4 focus:ring-purple/15 disabled:opacity-50 aria-[invalid=true]:border-score-weak aria-[invalid=true]:focus:ring-score-weak/15 motion-reduce:transition-none tablet:text-[13.5px]'

const ICON = 'pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted-foreground/75'

interface FieldBaseProps {
  label: string
  icon?: LucideIcon
  error?: string
  /** Extra content under the field (e.g. a strength meter); linked with aria-describedby when hintId is set. */
  children?: ReactNode
  /** id of an element inside `children` that describes the field. */
  hintId?: string
  className?: string
}

type TextFieldProps = FieldBaseProps &
  Omit<ComponentProps<'input'>, 'className' | 'children'> & {
    /** Button inside the right edge of the input (e.g. show/hide password). */
    trailing?: ReactNode
  }

export function TextField({ label, icon: Icon, error, children, hintId, className, trailing, id, ...inputProps }: TextFieldProps) {
  const fallbackId = useId()
  const inputId = id ?? fallbackId
  const errorId = `${inputId}-error`

  return (
    <div className={className}>
      <label htmlFor={inputId} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        {Icon && <Icon aria-hidden="true" className={ICON} />}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(error && errorId, hintId)}
          className={cn(CONTROL, Icon ? 'pl-11' : 'pl-3.5', trailing ? 'pr-12' : 'pr-3.5')}
          {...inputProps}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      <FieldError id={errorId} message={error} />
      {children}
    </div>
  )
}

type SelectFieldProps = FieldBaseProps &
  Omit<ComponentProps<'select'>, 'className' | 'children'> & {
    placeholder: string
    options: readonly { value: string; label: string }[]
  }

/** Native select (keyboard and screen readers work as usual), styled like TextField. */
export function SelectField({
  label,
  icon: Icon,
  error,
  children,
  hintId,
  className,
  placeholder,
  options,
  id,
  value,
  ...selectProps
}: SelectFieldProps) {
  const fallbackId = useId()
  const selectId = id ?? fallbackId
  const errorId = `${selectId}-error`

  return (
    <div className={className}>
      <label htmlFor={selectId} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        {Icon && <Icon aria-hidden="true" className={ICON} />}
        <select
          id={selectId}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(error && errorId, hintId)}
          className={cn(CONTROL, 'cursor-pointer appearance-none pr-10', Icon ? 'pl-11' : 'pl-3.5', !value && 'text-muted-foreground')}
          {...selectProps}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value} className="text-ink">
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
      <FieldError id={errorId} message={error} />
      {children}
    </div>
  )
}

/** 12px red message with an icon. Renders nothing without a message. */
export function FieldError({ id, message, className }: { id?: string; message?: string; className?: string }) {
  if (!message) return null
  return (
    <p id={id} className={cn('mt-1.5 flex items-start gap-1.5 text-xs leading-snug font-medium text-score-weak-text', className)}>
      <CircleExclamationPoint aria-hidden="true" className="mt-px size-3.5 shrink-0" />
      {message}
    </p>
  )
}

/** Red alert box for errors from the server (Supabase, upload, save). Announced when it appears. */
export function FormAlert({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2.5 rounded-[12px] bg-score-weak-bg px-3.5 py-3 text-[13px] leading-snug font-medium text-score-weak-text',
        className,
      )}
    >
      <CircleExclamationPoint aria-hidden="true" className="mt-px size-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

function describedBy(...ids: (string | false | undefined)[]): string | undefined {
  const joined = ids.filter(Boolean).join(' ')
  return joined || undefined
}
