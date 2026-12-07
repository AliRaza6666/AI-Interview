import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent, type FocusEvent, type KeyboardEvent } from 'react'
import {
  CalendarDays,
  Check,
  CircleCheck,
  CloudUpload,
  FileText,
  GraduationCap,
  Plus,
  RotateCcw,
  School,
  Sparkles,
  X,
} from 'lucide-react'
import { FieldError, FormAlert, SelectField, TextField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { staggerDelay } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { onboardingCopy } from '../get-started/getStartedContent'
import {
  checkResumeFile,
  formatFileSize,
  graduationYears,
  MAX_SKILL_LENGTH,
  MAX_SKILLS,
  validateDetails,
  type DetailsField,
  type ExperienceLevel,
  type ProfileDetails,
  type StartPath,
  type UploadState,
} from './onboardingModel'
import { ServiceError, uploadResume } from './profileStub'
import { RadioCards } from './RadioCards'
import { StepHeader } from './StepHeader'

const copy = onboardingCopy.details
const uploadCopy = onboardingCopy.upload
const YEAR_OPTIONS = graduationYears().map((year) => ({ value: year, label: year }))
const EXPERIENCE_VALUES = copy.experienceLevel.options.map((option) => option.value)

interface StepDetailsProps {
  path: StartPath
  details: ProfileDetails
  onChange: (patch: Partial<ProfileDetails>) => void
  upload: UploadState
  onUploadChange: (upload: UploadState) => void
  /** CV path only: leave the upload and fill the form by hand. */
  onSwitchToManual: () => void
}

/**
 * Step 2. Manual path: the details form. CV path: upload first (dropzone -> progress -> checklist),
 * then the same form below with a tip box. The form is not prefilled: the contract has no parse
 * endpoint yet (TODO: prefill once contract supports it).
 */
export function StepDetails({ path, details, onChange, upload, onUploadChange, onSwitchToManual }: StepDetailsProps) {
  const isCv = path === 'cv'
  const showForm = !isCv || upload.status === 'done'

  return (
    <>
      <StepHeader titleId="step-details-title" title={copy.title} subtitle={copy.subtitle} />

      {isCv && (
        <div className="mt-6">
          <ResumeUpload upload={upload} onUploadChange={onUploadChange} onSwitchToManual={onSwitchToManual} />
        </div>
      )}

      {showForm && (
        <div className={cn('mt-6', isCv && 'motion-safe:animate-fade-up')}>
          {isCv && (
            <p className="mb-5 flex items-start gap-2.5 rounded-[15px] border border-purple-line bg-purple-light px-4 py-3 text-[13px] leading-snug font-medium text-ink">
              <Sparkles aria-hidden="true" className="mt-px size-4 shrink-0 text-purple" />
              {uploadCopy.tip}
            </p>
          )}
          <DetailsForm details={details} onChange={onChange} />
        </div>
      )}
    </>
  )
}

// ---------------------------------------------------------------------------------------------
// Details form
// ---------------------------------------------------------------------------------------------

function DetailsForm({ details, onChange }: { details: ProfileDetails; onChange: (patch: Partial<ProfileDetails>) => void }) {
  const [touched, setTouched] = useState<Partial<Record<DetailsField, boolean>>>({})
  const errors = validateDetails(details)
  const touch = (field: DetailsField) => setTouched((current) => (current[field] ? current : { ...current, [field]: true }))
  const visibleError = (field: DetailsField) => (touched[field] ? errors[field] : undefined)
  const experienceLabelId = useId()
  const experienceErrorId = useId()

  /** The radio group counts as left when focus moves outside it. */
  const onExperienceBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) touch('experienceLevel')
  }

  return (
    <div className="grid gap-4 tablet:grid-cols-2 tablet:gap-x-4 tablet:gap-y-5">
      <SelectField
        label={copy.educationLevel.label}
        placeholder={copy.educationLevel.placeholder}
        options={copy.educationLevel.options}
        icon={GraduationCap}
        value={details.educationLevel}
        onChange={(event) => onChange({ educationLevel: event.target.value as ProfileDetails['educationLevel'] })}
        onBlur={() => touch('educationLevel')}
        error={visibleError('educationLevel')}
      />
      <SelectField
        label={copy.graduationYear.label}
        placeholder={copy.graduationYear.placeholder}
        options={YEAR_OPTIONS}
        icon={CalendarDays}
        value={details.graduationYear}
        onChange={(event) => onChange({ graduationYear: event.target.value })}
        onBlur={() => touch('graduationYear')}
        error={visibleError('graduationYear')}
      />
      <TextField
        className="tablet:col-span-2"
        label={copy.university.label}
        placeholder={copy.university.placeholder}
        icon={School}
        autoComplete="organization"
        maxLength={120}
        value={details.university}
        onChange={(event) => onChange({ university: event.target.value })}
        onBlur={() => touch('university')}
        error={visibleError('university')}
      />

      <div className="tablet:col-span-2" onBlur={onExperienceBlur}>
        <p id={experienceLabelId} className="mb-1.5 text-[12.5px] leading-tight font-bold text-ink">
          {copy.experienceLevel.label}
        </p>
        <RadioCards
          options={EXPERIENCE_VALUES}
          value={details.experienceLevel}
          onChange={(experienceLevel: ExperienceLevel) => onChange({ experienceLevel })}
          labelledBy={experienceLabelId}
          errorId={visibleError('experienceLevel') ? experienceErrorId : undefined}
          className="flex flex-wrap gap-2"
          optionClassName={(checked) =>
            cn(
              'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] font-bold transition-[border-color,background-color,color] duration-200 motion-reduce:transition-none',
              checked
                ? 'border-purple bg-purple-light text-purple-deep'
                : 'border-line bg-surface text-ink-soft hover:border-purple/35 hover:text-purple-dark',
            )
          }
          renderOption={(option, { checked, labelId }) => (
            <>
              {checked && <Check aria-hidden="true" className="size-3.5 motion-safe:animate-pop" strokeWidth={3} />}
              <span id={labelId}>{copy.experienceLevel.options.find((item) => item.value === option)?.label}</span>
            </>
          )}
        />
        <FieldError id={experienceErrorId} message={visibleError('experienceLevel')} />
      </div>

      <SkillsInput
        className="tablet:col-span-2"
        skills={details.skills}
        onChange={(skills) => onChange({ skills })}
        onBlur={() => touch('skills')}
        error={visibleError('skills')}
      />
    </div>
  )
}

/** Tag input: type + Enter (or comma) makes a chip; suggestions underneath add one with a click. */
function SkillsInput({
  skills,
  onChange,
  onBlur,
  error,
  className,
}: {
  skills: string[]
  onChange: (skills: string[]) => void
  onBlur: () => void
  error?: string
  className?: string
}) {
  const [draft, setDraft] = useState('')
  const [limitHit, setLimitHit] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const has = (skill: string) => skills.some((item) => item.toLowerCase() === skill.toLowerCase())

  /** Adds each non-empty, new skill (trimmed, max 30 characters) until the 20-skill limit. */
  const add = (raw: string[]) => {
    const next = [...skills]
    for (const value of raw) {
      const skill = value.replace(/\s+/g, ' ').trim().slice(0, MAX_SKILL_LENGTH)
      if (!skill || next.some((item) => item.toLowerCase() === skill.toLowerCase())) continue
      if (next.length >= MAX_SKILLS) {
        setLimitHit(true)
        break
      }
      next.push(skill)
    }
    if (next.length !== skills.length) onChange(next)
  }

  const remove = (skill: string) => {
    setLimitHit(false)
    onChange(skills.filter((item) => item !== skill))
    inputRef.current?.focus()
  }

  // Commas (typed or pasted) split the text into chips; mobile keyboards don't always report the key.
  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const parts = event.target.value.split(',')
    if (parts.length > 1) {
      add(parts.slice(0, -1))
      setDraft(parts[parts.length - 1].trimStart())
    } else {
      setDraft(event.target.value)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && draft.trim()) {
      // Add the chip instead of submitting the step; an empty Enter still submits (Continue).
      event.preventDefault()
      add([draft])
      setDraft('')
    } else if (event.key === 'Backspace' && !draft && skills.length > 0) {
      remove(skills[skills.length - 1])
    }
  }

  const suggestions = copy.skills.suggestions.filter((skill) => !has(skill))

  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block text-[12.5px] leading-tight font-bold text-ink">
        {copy.skills.label}
      </label>
      {/* Clicking the box (not a chip) focuses the input. */}
      <div
        onClick={(event) => {
          if (event.target === event.currentTarget) inputRef.current?.focus()
        }}
        className={cn(
          'flex min-h-[46px] cursor-text flex-wrap items-center gap-1.5 rounded-[12px] border bg-surface px-2 py-[7px] transition-[border-color,box-shadow] duration-200 focus-within:border-purple focus-within:ring-4 focus-within:ring-purple/15 motion-reduce:transition-none',
          error ? 'border-score-weak focus-within:ring-score-weak/15' : 'border-line',
        )}
      >
        {skills.length > 0 && (
          <ul aria-label={copy.skills.count(skills.length)} className="flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <li
                key={skill}
                className="inline-flex items-center gap-1 rounded-full bg-purple-light py-1 pr-1 pl-3 text-[13px] font-bold text-purple-deep motion-safe:animate-pop"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => remove(skill)}
                  aria-label={copy.skills.remove(skill)}
                  className="grid size-6 place-items-center rounded-full outline-none hover:bg-purple/15 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={inputRef}
          id={inputId}
          value={draft}
          onChange={onInputChange}
          onKeyDown={onKeyDown}
          onBlur={() => {
            // Leaving the field with text in it keeps that text as a chip.
            if (draft.trim()) {
              add([draft])
              setDraft('')
            }
            onBlur()
          }}
          placeholder={skills.length ? '' : copy.skills.placeholder}
          maxLength={MAX_SKILL_LENGTH + 10}
          enterKeyHint="enter"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          className="h-8 min-w-[150px] flex-1 bg-transparent px-1.5 text-base text-ink outline-none placeholder:text-muted-foreground/80 tablet:text-[13.5px]"
        />
      </div>
      <p id={hintId} className="mt-1.5 text-xs leading-snug text-muted-foreground">
        {limitHit ? copy.skills.limit : copy.skills.hint}
      </p>
      <FieldError id={errorId} message={error} />

      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-bold text-muted-foreground">{copy.skills.suggestedLabel}</span>
          {suggestions.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => add([skill])}
              aria-label={copy.skills.add(skill)}
              className="inline-flex min-h-8 items-center gap-1 rounded-full border border-dashed border-purple/35 bg-surface px-3 text-xs font-bold text-purple-deep transition-colors outline-none hover:border-purple hover:bg-purple-soft focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
            >
              <Plus aria-hidden="true" className="size-3" strokeWidth={3} />
              {skill}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// CV upload
// ---------------------------------------------------------------------------------------------

function ResumeUpload({
  upload,
  onUploadChange,
  onSwitchToManual,
}: {
  upload: UploadState
  onUploadChange: (upload: UploadState) => void
  onSwitchToManual: () => void
}) {
  const [dragging, setDragging] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const inputId = useId()
  const problemId = `${inputId}-problem`

  // Leaving the step (Back) cancels an upload in progress; the dropzone shows again on return.
  useEffect(
    () => () => {
      abortRef.current?.abort()
    },
    [],
  )

  const start = async (file: File) => {
    const problem = checkResumeFile(file)
    if (problem) {
      onUploadChange({ status: 'idle', problem })
      return
    }
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    onUploadChange({ status: 'uploading', file, percent: 0 })
    try {
      // TODO(api): src/api/resumes.ts. TODO: prefill once contract supports it.
      await uploadResume(file, (percent) => onUploadChange({ status: 'uploading', file, percent }), controller.signal)
      onUploadChange({ status: 'done', file })
    } catch (error) {
      if (controller.signal.aborted) {
        onUploadChange({ status: 'idle' })
        return
      }
      const reason = error instanceof ServiceError && error.code === 'not-connected' ? 'not-connected' : 'failed'
      onUploadChange({ status: 'failed', file, reason })
    }
  }

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) void start(file)
  }

  if (upload.status === 'idle') {
    return (
      <div>
        <label
          htmlFor={inputId}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            'flex cursor-pointer flex-col items-center rounded-[18px] border-2 border-dashed px-6 py-8 text-center transition-[border-color,background-color] duration-200 has-[input:focus-visible]:ring-4 has-[input:focus-visible]:ring-purple/25 motion-reduce:transition-none',
            dragging ? 'border-purple bg-purple-soft' : 'border-purple/35 bg-page hover:border-purple/60',
            upload.problem && 'border-score-weak/60',
          )}
        >
          <span aria-hidden="true" className="grid size-12 place-items-center rounded-[14px] bg-feature-pink text-white shadow-card">
            <CloudUpload className="size-6" />
          </span>
          <span className="mt-4 text-[15px] font-extrabold tracking-[-0.2px] text-ink">
            {uploadCopy.dropTitle} <span className="text-purple-dark underline underline-offset-2">{uploadCopy.browse}</span>
          </span>
          <span className="mt-1 text-[13px] text-muted-foreground">{uploadCopy.dropHint}</span>
          <input
            id={inputId}
            type="file"
            accept="application/pdf,.pdf"
            aria-label={uploadCopy.inputLabel}
            aria-describedby={upload.problem ? problemId : undefined}
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = '' // so choosing the same file again still fires
              if (file) void start(file)
            }}
            className="sr-only"
          />
        </label>
        {upload.problem && (
          <div role="alert">
            <FieldError id={problemId} message={uploadCopy.problems[upload.problem]} className="mt-2 text-[13px]" />
          </div>
        )}
      </div>
    )
  }

  const { file } = upload
  return (
    <div>
      {/* File row */}
      <div className="flex items-center gap-3 rounded-[16px] border border-line bg-surface p-3 pr-2 shadow-card">
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-tone-pink/12 text-tone-pink-strong">
          <FileText className="size-[21px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-bold text-ink">{file.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatFileSize(file.size)}
            {upload.status === 'done' && (
              <span className="ml-2 inline-flex items-center gap-1 font-bold text-score-good-text">
                <CircleCheck aria-hidden="true" className="size-3.5" />
                {uploadCopy.uploaded}
              </span>
            )}
          </p>
          {upload.status === 'uploading' && (
            <div className="mt-2 flex items-center gap-2.5">
              <div
                role="progressbar"
                aria-label={uploadCopy.inputLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={upload.percent}
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-purple-light"
              >
                <div
                  className="h-full origin-left rounded-full bg-gradient-primary transition-transform duration-200 ease-out motion-reduce:transition-none"
                  style={{ transform: `scaleX(${upload.percent / 100})` }}
                />
              </div>
              <span className="w-[96px] text-right text-xs font-bold text-purple-deep tabular-nums">
                {uploadCopy.uploading(upload.percent)}
              </span>
            </div>
          )}
        </div>
        {upload.status !== 'uploading' && (
          <button
            type="button"
            onClick={() => onUploadChange({ status: 'idle' })}
            aria-label={uploadCopy.remove}
            className="grid size-10 shrink-0 place-items-center rounded-[12px] text-muted-foreground transition-colors outline-none hover:bg-purple-soft hover:text-purple-dark focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <X aria-hidden="true" className="size-[18px]" />
          </button>
        )}
      </div>

      {upload.status === 'failed' && (
        <FormAlert className="mt-3">
          <p>{upload.reason === 'not-connected' ? uploadCopy.notConnected : uploadCopy.failed}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => void start(file)}>
              <RotateCcw aria-hidden="true" />
              {uploadCopy.tryAgain}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={onSwitchToManual}>
              {uploadCopy.switchToManual}
            </Button>
          </div>
        </FormAlert>
      )}

      {upload.status === 'done' && <UploadChecklist />}
    </div>
  )
}

/**
 * How It Works checklist, ticking through in order: done, current (the form below), then upcoming.
 * Items pop in one after another (motion-safe); with reduced motion they are simply there.
 */
function UploadChecklist() {
  const items = uploadCopy.checklist
  return (
    <ol aria-label={uploadCopy.checklistLabel} className="mt-4 flex flex-col gap-2 tablet:flex-row tablet:items-center tablet:gap-0">
      {items.map((item, index) => {
        const state = index === 0 ? 'done' : index === 1 ? 'current' : 'upcoming'
        return (
          <li
            key={item}
            aria-current={state === 'current' ? 'step' : undefined}
            style={{ animationDelay: `${staggerDelay(index) * 2}ms` }}
            className="flex items-center gap-2 motion-safe:animate-pop tablet:flex-1"
          >
            <span
              aria-hidden="true"
              className={cn(
                'grid size-6 shrink-0 place-items-center rounded-full',
                state === 'done' && 'bg-score-good text-white',
                state === 'current' && 'border-2 border-purple bg-purple-light',
                state === 'upcoming' && 'border-2 border-line bg-surface',
              )}
            >
              {state === 'done' && <Check className="size-3.5" strokeWidth={3} />}
              {state === 'current' && <span className="size-2 rounded-full bg-purple" />}
            </span>
            <span
              className={cn(
                'text-[13px] font-bold whitespace-nowrap',
                state === 'upcoming' ? 'text-muted-foreground' : 'text-ink',
              )}
            >
              {item}
              <span className="sr-only">{state === 'done' ? ' (done)' : state === 'upcoming' ? ' (next)' : ''}</span>
            </span>
            {index < items.length - 1 && (
              <span aria-hidden="true" className="mx-3 hidden h-0.5 flex-1 rounded-full bg-line tablet:block">
                {state === 'done' && <span className="block h-full rounded-full bg-score-good" />}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
