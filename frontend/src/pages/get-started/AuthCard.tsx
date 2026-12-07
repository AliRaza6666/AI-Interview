import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { ArrowUpRight, CircleCheck, Eye, EyeOff, LoaderCircle, Lock, Mail, MailCheck, ShieldCheck, User } from 'lucide-react'
import { Eyebrow } from '@/components/Eyebrow'
import { FieldError, FormAlert, TextField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { AuthError, sendPasswordReset, signIn, signUp, type AuthErrorCode, type AuthUser } from '@/lib/auth'
import { ROUTES, type AuthTab } from '@/lib/routes'
import { cn } from '@/lib/utils'
import { isProfileComplete } from '../onboarding/profileStub'
import { authCopy } from './getStartedContent'

interface AuthCardProps {
  tab: AuthTab
  onTabChange: (tab: AuthTab) => void
}

const TABS: readonly AuthTab[] = ['signup', 'login']

/**
 * Right side of /get-started: eyebrow, title, Create account / Log in tabs and their forms.
 * Both forms stay mounted (the inactive one is `hidden`), so switching tabs keeps what was typed;
 * the email is shared between them. After sign-up with email confirmation on, the card shows a
 * "Check your inbox" state instead.
 */
export function AuthCard({ tab, onTabChange }: AuthCardProps) {
  const [email, setEmail] = useState('')
  const [confirmationSentTo, setConfirmationSentTo] = useState<string | null>(null)
  const tabRefs = useRef<Record<AuthTab, HTMLButtonElement | null>>({ signup: null, login: null })
  const baseId = useId()
  const ids = {
    title: `${baseId}-title`,
    tab: (value: AuthTab) => `${baseId}-tab-${value}`,
    panel: (value: AuthTab) => `${baseId}-panel-${value}`,
  }
  const copy = authCopy[tab]
  const focusAfterSwitch = useRef<AuthTab | null>(null)

  // The tab lives in the URL and React Router applies URL changes in a transition, so the new panel
  // can still be hidden right after onTabChange: focus its first field once it is shown.
  useEffect(() => {
    if (confirmationSentTo || focusAfterSwitch.current !== tab) return
    focusAfterSwitch.current = null
    document.getElementById(`${baseId}-${tab}-${tab === 'signup' ? 'name' : 'email'}`)?.focus()
  }, [tab, confirmationSentTo, baseId])

  /** "Log in" / "Create an account" links and "Back to log in": switch, then focus the new form. */
  const switchTo = (next: AuthTab) => {
    focusAfterSwitch.current = next
    onTabChange(next)
  }

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const next: AuthTab =
      event.key === 'Home' ? 'signup' : event.key === 'End' ? 'login' : tab === 'signup' ? 'login' : 'signup'
    onTabChange(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <section aria-labelledby={ids.title} className="w-full max-w-[420px]">
      <div className="rounded-[20px] border border-line bg-surface p-5 shadow-float enter-1 xs:p-6 tablet:p-8">
        {confirmationSentTo ? (
          <ConfirmationSent
            titleId={ids.title}
            email={confirmationSentTo}
            onBack={() => {
              setConfirmationSentTo(null)
              switchTo('login')
            }}
          />
        ) : (
          <>
            <Eyebrow>{authCopy.eyebrow}</Eyebrow>
            <h1
              id={ids.title}
              className="mt-4 text-[28px] leading-[1.15] font-[850] tracking-[-1.2px] text-ink tablet:text-[30px]"
            >
              {copy.title}
            </h1>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-muted-foreground">{copy.subtitle}</p>

            {/* Tab bar: the white pill slides under the active tab. */}
            <div
              role="tablist"
              aria-label={authCopy.tabsLabel}
              className="relative mt-6 grid grid-cols-2 rounded-full bg-purple-soft p-1"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-y-1 left-1 w-[calc(50%_-_4px)] rounded-full bg-surface shadow-tab transition-[translate] duration-400 ease-smooth motion-reduce:transition-none',
                  tab === 'login' && 'translate-x-full',
                )}
              />
              {TABS.map((value) => {
                const selected = value === tab
                return (
                  <button
                    key={value}
                    ref={(element) => {
                      tabRefs.current[value] = element
                    }}
                    type="button"
                    role="tab"
                    id={ids.tab(value)}
                    aria-selected={selected}
                    aria-controls={ids.panel(value)}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => onTabChange(value)}
                    onKeyDown={onTabKeyDown}
                    className={cn(
                      'relative rounded-full px-3 py-2.5 text-[13px] font-bold transition-colors duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none',
                      selected ? 'text-purple-dark' : 'text-muted-foreground hover:text-purple-dark',
                    )}
                  >
                    {authCopy.tabs[value]}
                  </button>
                )
              })}
            </div>

            <div
              role="tabpanel"
              id={ids.panel('signup')}
              aria-labelledby={ids.tab('signup')}
              hidden={tab !== 'signup'}
              className="mt-6 motion-safe:animate-fade-up"
            >
              <SignUpForm
                idPrefix={`${baseId}-signup`}
                email={email}
                onEmailChange={setEmail}
                onConfirmationSent={setConfirmationSentTo}
                onSwitch={() => switchTo('login')}
              />
            </div>
            <div
              role="tabpanel"
              id={ids.panel('login')}
              aria-labelledby={ids.tab('login')}
              hidden={tab !== 'login'}
              className="mt-6 motion-safe:animate-fade-up"
            >
              <LogInForm
                idPrefix={`${baseId}-login`}
                email={email}
                onEmailChange={setEmail}
                onSwitch={() => switchTo('signup')}
              />
            </div>
          </>
        )}
      </div>

      <p className="mt-4 flex items-center justify-center gap-2 text-center text-[12.5px] leading-snug text-muted-foreground enter-2">
        <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-purple" />
        {authCopy.privacy}
      </p>
    </section>
  )
}

// ---------------------------------------------------------------------------------------------
// Validation (on blur and on submit). Errors show once a field was left or the form submitted.
// ---------------------------------------------------------------------------------------------

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const errors = authCopy.fieldErrors

function emailError(email: string): string | undefined {
  if (!email.trim()) return errors.emailRequired
  if (!EMAIL_PATTERN.test(email.trim())) return errors.emailInvalid
  return undefined
}

/** New passwords: 8+ characters with at least one letter and one number. */
function newPasswordError(password: string): string | undefined {
  const ok = password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)
  return ok ? undefined : errors.password
}

/** 0 = empty, 1 weak … 4 strong. */
function passwordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  if (!password) return 0
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score++
  return Math.max(1, score) as 1 | 2 | 3 | 4
}

/** Tracks which fields were left (blur) and whether submit was pressed. */
function useTouched<Field extends string>() {
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  return {
    touch: (field: Field) => setTouched((current) => (current[field] ? current : { ...current, [field]: true })),
    shows: (field: Field) => submitted || Boolean(touched[field]),
    submit: () => setSubmitted(true),
  }
}

function authErrorCode(error: unknown): AuthErrorCode {
  return error instanceof AuthError ? error.code : 'unknown'
}

// ---------------------------------------------------------------------------------------------
// Create account
// ---------------------------------------------------------------------------------------------

type SignUpField = 'name' | 'email' | 'password' | 'confirm' | 'terms'
const SIGN_UP_FIELDS: readonly SignUpField[] = ['name', 'email', 'password', 'confirm', 'terms']

interface FormProps {
  idPrefix: string
  email: string
  onEmailChange: (email: string) => void
  onSwitch: () => void
}

function SignUpForm({
  idPrefix,
  email,
  onEmailChange,
  onSwitch,
  onConfirmationSent,
}: FormProps & { onConfirmationSent: (email: string) => void }) {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [pending, setPending] = useState(false)
  const [serverError, setServerError] = useState<AuthErrorCode | null>(null)
  const { touch, shows, submit } = useTouched<SignUpField>()
  const fieldId = (field: SignUpField) => `${idPrefix}-${field}`

  const fieldErrors: Record<SignUpField, string | undefined> = {
    name: fullName.trim().length >= 2 ? undefined : errors.fullName,
    email: emailError(email),
    password: newPasswordError(password),
    confirm: !confirm ? errors.confirmRequired : confirm !== password ? errors.confirmMismatch : undefined,
    terms: agreed ? undefined : errors.terms,
  }
  const visibleError = (field: SignUpField) => (shows(field) ? fieldErrors[field] : undefined)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    submit()
    const firstInvalid = SIGN_UP_FIELDS.find((field) => fieldErrors[field])
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus()
      return
    }

    setPending(true)
    setServerError(null)
    try {
      const result = await signUp({ fullName, email: email.trim(), password })
      if (result.needsEmailConfirmation) onConfirmationSent(email.trim())
      else navigate(ROUTES.onboarding)
    } catch (error) {
      setServerError(authErrorCode(error))
      setPending(false)
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} aria-busy={pending} className="space-y-4">
      {serverError && (
        <FormAlert>
          {authCopy.authErrors[serverError]}
          {serverError === 'email-taken' && (
            <>
              {' '}
              <button type="button" onClick={onSwitch} className="font-bold underline underline-offset-2">
                {authCopy.signup.switchAction}
              </button>
            </>
          )}
        </FormAlert>
      )}

      <TextField
        id={fieldId('name')}
        label={authCopy.fields.fullName.label}
        placeholder={authCopy.fields.fullName.placeholder}
        icon={User}
        autoComplete="name"
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
        onBlur={() => touch('name')}
        error={visibleError('name')}
      />
      <TextField
        id={fieldId('email')}
        type="email"
        inputMode="email"
        autoComplete="email"
        spellCheck={false}
        label={authCopy.fields.email.label}
        placeholder={authCopy.fields.email.placeholder}
        icon={Mail}
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        onBlur={() => touch('email')}
        error={visibleError('email')}
      />
      <PasswordField
        id={fieldId('password')}
        label={authCopy.fields.password.label}
        placeholder={authCopy.fields.password.placeholder}
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        onBlur={() => touch('password')}
        error={visibleError('password')}
        withStrength
      />
      <PasswordField
        id={fieldId('confirm')}
        label={authCopy.fields.confirmPassword.label}
        placeholder={authCopy.fields.confirmPassword.placeholder}
        autoComplete="new-password"
        value={confirm}
        onChange={setConfirm}
        onBlur={() => touch('confirm')}
        error={visibleError('confirm')}
      />

      <div>
        <label htmlFor={fieldId('terms')} className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-ink-soft">
          <input
            id={fieldId('terms')}
            type="checkbox"
            checked={agreed}
            onChange={(event) => {
              setAgreed(event.target.checked)
              touch('terms')
            }}
            aria-invalid={visibleError('terms') ? true : undefined}
            aria-describedby={visibleError('terms') ? `${fieldId('terms')}-error` : undefined}
            className="mt-0.5 size-4 shrink-0 cursor-pointer rounded-[4px] accent-purple outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          {authCopy.fields.terms}
        </label>
        <FieldError id={`${fieldId('terms')}-error`} message={visibleError('terms')} />
      </div>

      <SubmitButton pending={pending} label={authCopy.signup.submit} pendingLabel={authCopy.signup.submitting} arrow />

      <SwitchPrompt prompt={authCopy.signup.switchPrompt} action={authCopy.signup.switchAction} onClick={onSwitch} />
    </form>
  )
}

// ---------------------------------------------------------------------------------------------
// Log in
// ---------------------------------------------------------------------------------------------

type LogInField = 'email' | 'password'
type ResetState = { status: 'idle' | 'sending' | 'needs-email' | 'failed' } | { status: 'sent'; email: string }

function LogInForm({ idPrefix, email, onEmailChange, onSwitch }: FormProps) {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [serverError, setServerError] = useState<AuthErrorCode | null>(null)
  const [reset, setReset] = useState<ResetState>({ status: 'idle' })
  const { touch, shows, submit } = useTouched<LogInField>()
  const fieldId = (field: LogInField) => `${idPrefix}-${field}`

  const fieldErrors: Record<LogInField, string | undefined> = {
    email: emailError(email),
    // Existing passwords aren't checked against the new-password rule; Supabase decides.
    password: password ? undefined : errors.loginPassword,
  }
  const visibleError = (field: LogInField) => (shows(field) ? fieldErrors[field] : undefined)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    submit()
    const firstInvalid = (['email', 'password'] as const).find((field) => fieldErrors[field])
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus()
      return
    }

    setPending(true)
    setServerError(null)
    let user: AuthUser
    try {
      user = await signIn(email.trim(), password)
    } catch (error) {
      setServerError(authErrorCode(error))
      setPending(false)
      return
    }
    navigate(await destinationAfterLogin(user))
  }

  const onForgotPassword = async () => {
    if (reset.status === 'sending') return
    touch('email')
    if (fieldErrors.email) {
      setReset({ status: 'needs-email' })
      document.getElementById(fieldId('email'))?.focus()
      return
    }
    setReset({ status: 'sending' })
    try {
      await sendPasswordReset(email.trim())
      setReset({ status: 'sent', email: email.trim() })
    } catch {
      setReset({ status: 'failed' })
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} aria-busy={pending} className="space-y-4">
      {serverError && <FormAlert>{authCopy.authErrors[serverError]}</FormAlert>}

      <TextField
        id={fieldId('email')}
        type="email"
        inputMode="email"
        autoComplete="email"
        spellCheck={false}
        label={authCopy.fields.email.label}
        placeholder={authCopy.fields.email.placeholder}
        icon={Mail}
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        onBlur={() => touch('email')}
        error={visibleError('email')}
      />

      <div>
        <PasswordField
          id={fieldId('password')}
          label={authCopy.fields.loginPassword.label}
          placeholder={authCopy.fields.loginPassword.placeholder}
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          onBlur={() => touch('password')}
          error={visibleError('password')}
        />
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={onForgotPassword}
            aria-disabled={reset.status === 'sending'}
            className="inline-flex items-center gap-1.5 rounded-md text-xs font-bold text-purple-dark outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 aria-disabled:cursor-wait aria-disabled:opacity-70"
          >
            {reset.status === 'sending' && <LoaderCircle aria-hidden="true" className="size-3.5 motion-safe:animate-spin" />}
            {reset.status === 'sending' ? authCopy.login.forgotSending : authCopy.login.forgot}
          </button>
        </div>
        {/* Reset feedback: status for success, alert for problems. */}
        <div aria-live="polite">
          {reset.status === 'sent' && (
            <p className="mt-2 flex items-start gap-2 rounded-[12px] bg-score-good-bg px-3.5 py-3 text-[13px] leading-snug font-medium text-score-good-text">
              <CircleCheck aria-hidden="true" className="mt-px size-4 shrink-0" />
              {authCopy.login.resetSent(reset.email)}
            </p>
          )}
          {reset.status === 'needs-email' && (
            <p className="mt-2 text-xs leading-snug font-medium text-score-weak-text">{authCopy.login.resetNeedsEmail}</p>
          )}
        </div>
        {reset.status === 'failed' && <FormAlert className="mt-2">{authCopy.login.resetFailed}</FormAlert>}
      </div>

      <SubmitButton pending={pending} label={authCopy.login.submit} pendingLabel={authCopy.login.submitting} />

      <SwitchPrompt prompt={authCopy.login.switchPrompt} action={authCopy.login.switchAction} onClick={onSwitch} />
    </form>
  )
}

/** Complete profile -> dashboard, otherwise onboarding. If the check fails, onboarding re-checks and shows its own error. */
async function destinationAfterLogin(user: AuthUser): Promise<string> {
  try {
    return (await isProfileComplete(user.id)) ? ROUTES.dashboard : ROUTES.onboarding
  } catch {
    return ROUTES.onboarding
  }
}

// ---------------------------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------------------------

interface PasswordFieldProps {
  id: string
  label: string
  placeholder: string
  autoComplete: 'new-password' | 'current-password'
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  error?: string
  /** Show the 4-segment strength meter under the field (sign-up password). */
  withStrength?: boolean
}

function PasswordField({ id, value, onChange, withStrength, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  const strengthId = `${id}-strength`

  return (
    <TextField
      {...props}
      id={id}
      type={visible ? 'text' : 'password'}
      icon={Lock}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      hintId={withStrength && value ? strengthId : undefined}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? authCopy.fields.hidePassword : authCopy.fields.showPassword}
          aria-controls={id}
          className="grid size-10 place-items-center rounded-[10px] text-muted-foreground transition-colors outline-none hover:bg-purple-soft hover:text-purple-dark focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {visible ? <EyeOff aria-hidden="true" className="size-[18px]" /> : <Eye aria-hidden="true" className="size-[18px]" />}
        </button>
      }
    >
      {withStrength && value && <StrengthMeter id={strengthId} strength={passwordStrength(value)} />}
    </TextField>
  )
}

/** Filled segments take the colour of the level: weak red, fair orange, good purple, strong green. */
const STRENGTH_COLORS = ['bg-score-weak', 'bg-orange', 'bg-purple', 'bg-score-good'] as const

function StrengthMeter({ id, strength }: { id: string; strength: 0 | 1 | 2 | 3 | 4 }) {
  const level = Math.max(1, strength)
  return (
    <div className="mt-2 flex items-center gap-3">
      <div aria-hidden="true" className="grid flex-1 grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-1.5 rounded-full transition-colors duration-300 motion-reduce:transition-none',
              segment <= strength ? STRENGTH_COLORS[level - 1] : 'bg-line',
            )}
          />
        ))}
      </div>
      <p id={id} aria-live="polite" className="w-[52px] text-right text-xs font-bold text-ink-soft">
        <span className="sr-only">{authCopy.strength.label}: </span>
        {authCopy.strength.levels[level - 1]}
      </p>
    </div>
  )
}

function SubmitButton({
  pending,
  label,
  pendingLabel,
  arrow = false,
}: {
  pending: boolean
  label: string
  pendingLabel: string
  arrow?: boolean
}) {
  return (
    // Not `disabled` while pending (that would fade it to 50%): aria-disabled + the pending guard in onSubmit.
    <Button
      type="submit"
      aria-disabled={pending}
      className={cn('w-full py-[13px]', pending && 'pointer-events-none')}
    >
      {pending ? (
        <>
          <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
          {pendingLabel}
        </>
      ) : (
        <>
          {label}
          {arrow && <ArrowUpRight aria-hidden="true" />}
        </>
      )}
    </Button>
  )
}

function SwitchPrompt({ prompt, action, onClick }: { prompt: string; action: string; onClick: () => void }) {
  return (
    <p className="pt-1 text-center text-[13px] text-muted-foreground">
      {prompt}{' '}
      <button
        type="button"
        onClick={onClick}
        className="rounded-md font-bold text-purple-dark outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {action}
      </button>
    </p>
  )
}

function ConfirmationSent({ titleId, email, onBack }: { titleId: string; email: string; onBack: () => void }) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  // Move focus to the new content so screen readers announce it.
  useEffect(() => titleRef.current?.focus(), [])

  return (
    <div className="py-4 text-center motion-safe:animate-fade-up">
      <span className="mx-auto grid size-14 place-items-center rounded-[16px] bg-score-good-bg text-score-good">
        <MailCheck aria-hidden="true" className="size-7" />
      </span>
      <h1
        ref={titleRef}
        id={titleId}
        tabIndex={-1}
        className="mt-5 text-[28px] leading-[1.15] font-[850] tracking-[-1.2px] text-ink outline-none tablet:text-[30px]"
      >
        {authCopy.confirm.title}
      </h1>
      <p className="mt-2 text-[13.5px] leading-[1.6] break-words text-muted-foreground">
        {authCopy.confirm.text(email)}
      </p>
      <p className="mt-1 text-[13.5px] leading-[1.6] text-muted-foreground">{authCopy.confirm.hint}</p>
      <Button variant="secondary" className="mt-6 w-full py-[13px]" onClick={onBack}>
        {authCopy.confirm.back}
      </Button>
    </div>
  )
}
