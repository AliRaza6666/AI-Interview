import { onboardingCopy } from '../get-started/getStartedContent'

/*
 * Wizard data, option values and validation for /onboarding.
 *
 * TEMPORARY LOCAL TYPES: docs/CONTRACT.md (profile shape, target role values) doesn't exist yet.
 * The names and values below are this page's own; nothing is sent to a backend. When the contract
 * lands, replace these types with the ones in src/api/types.ts, keep only the role values the
 * contract defines, and map the fields in profileStub.saveProfile's replacement.
 */

export type StartPath = 'manual' | 'cv'

// TODO(contract): education level values.
export type EducationLevel = 'bs-in-progress' | 'bs-completed' | 'ms' | 'other'

// TODO(contract): experience level values.
export type ExperienceLevel = 'student' | 'fresher' | '0-1' | '1-3'

// TODO(contract): show only the target roles CONTRACT.md defines, with its exact values.
export type TargetRole = 'software-engineer' | 'frontend' | 'backend' | 'full-stack' | 'mobile' | 'ai-ml'

export interface ProfileDetails {
  educationLevel: EducationLevel | ''
  university: string
  /** "" until picked; a 4-digit year as text (select value). */
  graduationYear: string
  experienceLevel: ExperienceLevel | null
  skills: string[]
}

export interface ProfileDraft extends ProfileDetails {
  path: StartPath | null
  targetRole: TargetRole | null
}

/** Everything filled in: what saveProfile accepts. */
export interface CompleteProfile {
  path: StartPath
  educationLevel: EducationLevel
  university: string
  graduationYear: number
  experienceLevel: ExperienceLevel
  skills: string[]
  targetRole: TargetRole
}

export const EMPTY_DRAFT: ProfileDraft = {
  path: null,
  educationLevel: '',
  university: '',
  graduationYear: '',
  experienceLevel: null,
  skills: [],
  targetRole: null,
}

export const MAX_SKILLS = 20
export const MAX_SKILL_LENGTH = 30

/** Graduation years offered: six years back (graduates) to five ahead (students). */
export function graduationYears(now = new Date()): string[] {
  const current = now.getFullYear()
  return Array.from({ length: 12 }, (_, index) => String(current + 5 - index))
}

export type DetailsField = 'educationLevel' | 'university' | 'graduationYear' | 'experienceLevel' | 'skills'
export type DetailsErrors = Partial<Record<DetailsField, string>>

export function validateDetails(details: ProfileDetails): DetailsErrors {
  const errors: DetailsErrors = {}
  const messages = onboardingCopy.details.errors
  if (!details.educationLevel) errors.educationLevel = messages.educationLevel
  if (details.university.trim().length < 2) errors.university = messages.university
  if (!details.graduationYear) errors.graduationYear = messages.graduationYear
  if (!details.experienceLevel) errors.experienceLevel = messages.experienceLevel
  if (details.skills.length === 0) errors.skills = messages.skills
  return errors
}

export function isDetailsValid(details: ProfileDetails): boolean {
  return Object.keys(validateDetails(details)).length === 0
}

/** The finished draft, or null if a step is incomplete. */
export function toCompleteProfile(draft: ProfileDraft): CompleteProfile | null {
  if (!draft.path || !draft.targetRole || !draft.educationLevel || !draft.experienceLevel) return null
  if (!isDetailsValid(draft)) return null
  return {
    path: draft.path,
    educationLevel: draft.educationLevel,
    university: draft.university.trim(),
    graduationYear: Number(draft.graduationYear),
    experienceLevel: draft.experienceLevel,
    skills: draft.skills,
    targetRole: draft.targetRole,
  }
}

// ---------------------------------------------------------------------------------------------
// CV upload (step 2, CV path)
// ---------------------------------------------------------------------------------------------

/** Kept by OnboardingPage, so going Back and forward again keeps the uploaded file. */
export type UploadState =
  | { status: 'idle'; problem?: ResumeFileProblem }
  | { status: 'uploading'; file: File; percent: number }
  | { status: 'done'; file: File }
  | { status: 'failed'; file: File; reason: 'failed' | 'not-connected' }

export const IDLE_UPLOAD: UploadState = { status: 'idle' }

export const MAX_RESUME_BYTES = 5 * 1024 * 1024

export type ResumeFileProblem = 'type' | 'size'

export function checkResumeFile(file: File): ResumeFileProblem | null {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) return 'type'
  if (file.size > MAX_RESUME_BYTES) return 'size'
  return null
}

/** "1.2 MB", "340 KB". */
export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}
