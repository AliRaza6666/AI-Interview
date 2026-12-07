import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, ArrowRight, CircleExclamationPoint, LoaderCircle, LogOut, RotateCcw } from 'lucide-react'
import { BrandMark } from '@/components/BrandMark'
import { FormAlert } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/hooks/usePageTitle'
import { getCurrentUser, signOut, type AuthUser } from '@/lib/auth'
import { authHref, ROUTES } from '@/lib/routes'
import { cn } from '@/lib/utils'
import { images, onboardingCopy, pageTitles, type QuickStart } from '../get-started/getStartedContent'
import { IllustrationSlot } from '../how-it-works/IllustrationSlot'
import {
  EMPTY_DRAFT,
  IDLE_UPLOAD,
  isDetailsValid,
  toCompleteProfile,
  type ProfileDetails,
  type ProfileDraft,
  type UploadState,
} from './onboardingModel'
import { isProfileComplete, saveProfile, ServiceError, type ServiceErrorCode } from './profileStub'
import { StepChoosePath } from './StepChoosePath'
import { StepDetails } from './StepDetails'
import { StepTargetRole } from './StepTargetRole'
import { WizardProgress } from './WizardProgress'

/** h1 ids of the steps (set in each Step component); the new step's title takes focus. */
const STEP_TITLE_IDS = ['step-path-title', 'step-details-title', 'step-role-title', 'step-done-title'] as const
const LAST_STEP = 2
const DONE = 3

type Phase = { status: 'checking' } | { status: 'error' } | { status: 'ready'; user: AuthUser }

/**
 * /onboarding: 3-step wizard (how to start -> details -> target role), then a done screen.
 * Needs a session (else -> /get-started?tab=login); a user whose profile is already complete goes to
 * the dashboard. Everything typed stays in state when going Back. Saving goes through profileStub
 * until src/api/profile.ts exists (TODO(api)).
 */
export function OnboardingPage() {
  usePageTitle(pageTitles.onboarding)
  const navigate = useNavigate()
  const [phase, setPhase] = useState<Phase>({ status: 'checking' })
  const [checkAttempt, setCheckAttempt] = useState(0)
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<ProfileDraft>(EMPTY_DRAFT)
  const [upload, setUpload] = useState<UploadState>(IDLE_UPLOAD)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<ServiceErrorCode | null>(null)
  const focusStepTitle = useRef(false)

  // Guard: session + profile check.
  useEffect(() => {
    let cancelled = false
    const check = async () => {
      try {
        const user = await getCurrentUser()
        if (cancelled) return
        if (!user) {
          navigate(authHref('login'), { replace: true })
          return
        }
        // TODO(api): src/api/profile.ts
        const complete = await isProfileComplete(user.id)
        if (cancelled) return
        if (complete) navigate(ROUTES.dashboard, { replace: true })
        else setPhase({ status: 'ready', user })
      } catch {
        if (!cancelled) setPhase({ status: 'error' })
      }
    }
    void check()
    return () => {
      cancelled = true
    }
  }, [navigate, checkAttempt])

  // After Back / Continue, move focus to the new step's title so screen readers announce it.
  useEffect(() => {
    if (!focusStepTitle.current) return
    focusStepTitle.current = false
    document.getElementById(STEP_TITLE_IDS[step])?.focus()
  }, [step])

  const goTo = (next: number) => {
    focusStepTitle.current = true
    setSaveError(null)
    setStep(next)
  }

  const updateDetails = (patch: Partial<ProfileDetails>) => setDraft((current) => ({ ...current, ...patch }))

  const canContinue =
    step === 0
      ? draft.path !== null
      : step === 1
        ? isDetailsValid(draft) && (draft.path !== 'cv' || upload.status === 'done')
        : step === 2 && draft.targetRole !== null

  const finish = async (user: AuthUser) => {
    const profile = toCompleteProfile(draft)
    if (!profile || saving) return
    setSaving(true)
    setSaveError(null)
    try {
      // TODO(api): src/api/profile.ts
      await saveProfile(user.id, profile)
      goTo(DONE)
    } catch (error) {
      setSaveError(error instanceof ServiceError ? error.code : 'failed')
    } finally {
      setSaving(false)
    }
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>, user: AuthUser) => {
    event.preventDefault()
    if (!canContinue || saving) return
    if (step < LAST_STEP) goTo(step + 1)
    else void finish(user)
  }

  const onLogOut = async () => {
    try {
      await signOut()
    } finally {
      navigate(authHref('login'))
    }
  }

  return (
    <PageShell>
      <header className="flex items-center justify-between gap-3 border-b border-line px-[5%] py-3.5 tablet:px-8 tablet:py-4">
        <Link
          to={ROUTES.home}
          aria-label={onboardingCopy.homeLabel}
          className="flex rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <BrandMark size="sm" />
        </Link>
        {phase.status === 'ready' && (
          <Button type="button" variant="ghost" size="sm" onClick={() => void onLogOut()}>
            <LogOut aria-hidden="true" />
            {onboardingCopy.logOut}
          </Button>
        )}
      </header>

      <main id="main" className="bg-page px-[4%] py-6 xs:px-[5%] tablet:px-8 tablet:py-12 desktop:py-14">
        <div className="mx-auto w-full max-w-[720px] rounded-[22px] border border-line bg-surface p-5 shadow-float enter-0 xs:p-6 tablet:p-10">
          {phase.status === 'checking' && <WizardSkeleton />}

          {phase.status === 'error' && (
            <div role="alert" className="py-8 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-[16px] bg-score-weak-bg text-score-weak">
                <CircleExclamationPoint aria-hidden="true" className="size-7" />
              </span>
              <h1 className="mt-5 text-2xl font-[850] tracking-[-0.8px] text-ink">{onboardingCopy.loadError.title}</h1>
              <p className="mt-2 text-[13.5px] text-muted-foreground">{onboardingCopy.loadError.text}</p>
              <Button
                type="button"
                className="mt-6"
                onClick={() => {
                  setPhase({ status: 'checking' })
                  setCheckAttempt((attempt) => attempt + 1)
                }}
              >
                <RotateCcw aria-hidden="true" />
                {onboardingCopy.loadError.retry}
              </Button>
            </div>
          )}

          {phase.status === 'ready' && (
            <>
              <p className="text-[13.5px] font-semibold text-muted-foreground">
                {onboardingCopy.greeting(firstName(phase.user))}
              </p>
              <div className="mt-4">
                <WizardProgress current={step} />
              </div>

              <div className="mt-6 border-t border-line pt-7">
                {step === DONE ? (
                  <DoneState user={phase.user} />
                ) : (
                  <form noValidate onSubmit={(event) => onSubmit(event, phase.user)} aria-busy={saving}>
                    <p className="sr-only" aria-live="polite">
                      {onboardingCopy.stepOf(step + 1, LAST_STEP + 1)}
                    </p>

                    <div key={step} className="motion-safe:animate-fade-up">
                      {step === 0 && (
                        <StepChoosePath value={draft.path} onChange={(path) => setDraft((current) => ({ ...current, path }))} />
                      )}
                      {step === 1 && draft.path && (
                        <StepDetails
                          path={draft.path}
                          details={draft}
                          onChange={updateDetails}
                          upload={upload}
                          onUploadChange={setUpload}
                          onSwitchToManual={() => setDraft((current) => ({ ...current, path: 'manual' }))}
                        />
                      )}
                      {step === 2 && (
                        <StepTargetRole
                          value={draft.targetRole}
                          onChange={(targetRole) => setDraft((current) => ({ ...current, targetRole }))}
                        />
                      )}
                    </div>

                    {saveError && (
                      <FormAlert className="mt-6">
                        <p>{onboardingCopy.saveErrors[saveError]}</p>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          className="mt-2.5"
                          onClick={() => void finish(phase.user)}
                        >
                          <RotateCcw aria-hidden="true" />
                          {onboardingCopy.retry}
                        </Button>
                      </FormAlert>
                    )}

                    <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
                      {step > 0 ? (
                        <Button type="button" variant="secondary" onClick={() => goTo(step - 1)} disabled={saving}>
                          <ArrowLeft aria-hidden="true" />
                          {onboardingCopy.back}
                        </Button>
                      ) : (
                        <span />
                      )}
                      <Button
                        type="submit"
                        disabled={!canContinue}
                        aria-disabled={saving || undefined}
                        className={cn(saving && 'pointer-events-none')}
                      >
                        {saving ? (
                          <>
                            <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
                            {onboardingCopy.finishing}
                          </>
                        ) : step === LAST_STEP ? (
                          onboardingCopy.finish
                        ) : (
                          <>
                            {onboardingCopy.continue}
                            <ArrowRight aria-hidden="true" />
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </PageShell>
  )
}

/**
 * White page shell of the landing page (min(1240px, 100% - 44px) wide, 18px margin, radius 26px,
 * soft purple shadow); a narrower floating card on phones, like PublicLayout. Fades in on load.
 * The wizard uses its own shell (logo + log out) instead of PublicLayout: a focused task, no site nav.
 */
function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto my-2.5 w-[min(100%_-_20px,560px)] overflow-clip rounded-[19px] border border-line bg-surface shadow-shell motion-safe:animate-fade tablet:my-[18px] tablet:w-[min(1240px,100%_-_44px)] tablet:rounded-[26px]">
      {children}
    </div>
  )
}

function firstName(user: AuthUser): string {
  return user.fullName.trim().split(/\s+/)[0] ?? ''
}

/** Loading placeholder in the wizard's shape (purple-light, soft pulse on motion-safe). */
function WizardSkeleton() {
  const block = 'rounded-[12px] bg-purple-light motion-safe:animate-pulse'
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{onboardingCopy.checking}</span>
      <div aria-hidden="true">
        <div className={cn(block, 'h-4 w-56')} />
        <div className="mt-5 flex items-center gap-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className={cn('flex items-center gap-3', index < 2 && 'flex-1')}>
              <div className={cn(block, 'size-[34px] shrink-0')} />
              {index < 2 && <div className={cn(block, 'h-0.5 flex-1')} />}
            </div>
          ))}
        </div>
        <div className="mt-8 border-t border-line pt-7">
          <div className={cn(block, 'h-8 w-3/4')} />
          <div className={cn(block, 'mt-3 h-4 w-1/2')} />
          <div className="mt-6 grid gap-4 tablet:grid-cols-2">
            <div className={cn(block, 'h-56 rounded-[20px]')} />
            <div className={cn(block, 'h-56 rounded-[20px]')} />
          </div>
        </div>
      </div>
    </div>
  )
}

const QUICK_START_TONES: Record<QuickStart['tone'], string> = {
  pink: 'bg-feature-pink',
  purple: 'bg-feature-purple',
  blue: 'bg-feature-blue',
}

/** After Finish Setup: illustration, "You're all set", three quick-start cards and the dashboard button. */
function DoneState({ user }: { user: AuthUser }) {
  const copy = onboardingCopy.done
  const name = firstName(user)
  return (
    <div className="text-center motion-safe:animate-fade-up">
      <IllustrationSlot
        src={images.done.src}
        alt={images.done.alt}
        accent="profile"
        icon={images.done.icon}
        cards={false}
        className="mx-auto max-w-[260px]"
      />
      <h1
        id={STEP_TITLE_IDS[DONE]}
        tabIndex={-1}
        className="mt-6 text-[26px] leading-[1.15] font-[850] tracking-[-1.2px] text-ink outline-none tablet:text-[30px]"
      >
        {copy.titleStart}
        {name ? (
          <>
            , <span className="text-orange-text">{name}</span>!
          </>
        ) : (
          '!'
        )}
      </h1>
      <p className="mt-2 text-sm leading-[1.6] text-muted-foreground">{copy.text}</p>

      <ul aria-label={copy.quickStartLabel} className="mt-6 grid gap-3 text-left tablet:grid-cols-3">
        {copy.quickStarts.map((item, index) => {
          const Icon = item.icon
          return (
            <li key={item.to} style={{ animationDelay: `${index * 90}ms` }} className="motion-safe:animate-rise">
              <Link
                to={item.to}
                className={cn(
                  'group hover-lift relative flex h-full flex-col overflow-hidden rounded-[18px] p-5 text-white outline-none focus-visible:ring-4 focus-visible:ring-purple/30',
                  // Faint white ring in the corner, as on the landing feature cards.
                  "after:pointer-events-none after:absolute after:-right-[46px] after:-bottom-[62px] after:size-[104px] after:rounded-full after:border after:border-white/25 after:content-['']",
                  QUICK_START_TONES[item.tone],
                )}
              >
                <span aria-hidden="true" className="icon-pop grid size-[38px] place-items-center rounded-[12px] bg-white/20">
                  <Icon className="size-[19px]" />
                </span>
                <span className="mt-4 text-[15px] leading-snug font-extrabold tracking-[-0.2px]">{item.title}</span>
                <span className="mt-1 text-[13px] leading-snug text-white/85">{item.description}</span>
              </Link>
            </li>
          )
        })}
      </ul>

      <Button asChild className="mt-8">
        <Link to={ROUTES.dashboard}>
          {copy.dashboard} <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </div>
  )
}
