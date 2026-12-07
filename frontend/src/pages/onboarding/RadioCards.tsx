import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface RenderState {
  checked: boolean
  /** Put this id on the option's title: it names the radio. */
  labelId: string
  /** Put this id on the option's description, if it has one (see `described`). */
  descriptionId: string
}

interface RadioCardsProps<T extends string> {
  options: readonly T[]
  value: T | null
  onChange: (value: T) => void
  /** id of the visible heading or label that names the group. */
  labelledBy: string
  /** Options render an element with descriptionId. */
  described?: boolean
  /** id of an error message for the group. */
  errorId?: string
  className?: string
  optionClassName: (checked: boolean) => string
  renderOption: (option: T, state: RenderState) => ReactNode
}

/**
 * Selectable cards as an ARIA radiogroup (WAI-ARIA radio pattern): one tab stop (the checked option,
 * or the first), arrow keys move and select, Space selects, Enter selects and submits the
 * surrounding form (Continue). Used for the start path, experience level and target role.
 */
export function RadioCards<T extends string>({
  options,
  value,
  onChange,
  labelledBy,
  described = false,
  errorId,
  className,
  optionClassName,
  renderOption,
}: RadioCardsProps<T>) {
  const baseId = useId()
  const refs = useRef<(HTMLDivElement | null)[]>([])
  const focusIndex = value === null ? 0 : Math.max(0, options.indexOf(value))

  const select = (index: number) => {
    onChange(options[index])
    refs.current[index]?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>, index: number) => {
    const last = options.length - 1
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault()
        select(index === last ? 0 : index + 1)
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault()
        select(index === 0 ? last : index - 1)
        break
      case 'Home':
        event.preventDefault()
        select(0)
        break
      case 'End':
        event.preventDefault()
        select(last)
        break
      case ' ':
        event.preventDefault()
        onChange(options[index])
        break
      case 'Enter': {
        event.preventDefault()
        onChange(options[index])
        // Let React apply the selection before the step validates on submit.
        const form = event.currentTarget.closest('form')
        requestAnimationFrame(() => form?.requestSubmit())
        break
      }
    }
  }

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} aria-describedby={errorId} className={className}>
      {options.map((option, index) => {
        const checked = option === value
        const labelId = `${baseId}-${index}-label`
        const descriptionId = `${baseId}-${index}-description`
        return (
          <div
            key={option}
            ref={(element) => {
              refs.current[index] = element
            }}
            role="radio"
            aria-checked={checked}
            aria-labelledby={labelId}
            aria-describedby={described ? descriptionId : undefined}
            tabIndex={index === focusIndex ? 0 : -1}
            onClick={() => onChange(option)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              'cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-purple/25',
              optionClassName(checked),
            )}
          >
            {renderOption(option, { checked, labelId, descriptionId })}
          </div>
        )
      })}
    </div>
  )
}
