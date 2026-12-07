import type { CompleteProfile } from './onboardingModel'

/*
 * TEMPORARY stand-in for src/api/profile.ts and src/api/resumes.ts, which don't exist yet (there is
 * no docs/CONTRACT.md to build them from). Nothing here calls a backend.
 *
 * With VITE_USE_MOCK=true the functions keep data in this browser's localStorage ("cc-mock:" keys),
 * so the whole flow can be tried. Without it they fail with ServiceError('not-connected').
 * When the contract and API layer land: delete this file and call src/api/profile.ts / resumes.ts
 * from OnboardingPage, GetStartedPage and StepDetails instead (each call site is marked TODO(api)).
 *
 * Mock triggers: a CV whose file name contains "fail" stops at 60% with an upload error.
 */

export type ServiceErrorCode = 'not-connected' | 'failed'

export class ServiceError extends Error {
  readonly code: ServiceErrorCode

  constructor(code: ServiceErrorCode) {
    super(code)
    this.name = 'ServiceError'
    this.code = code
  }
}

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
const profileKey = (userId: string) => `cc-mock:profile:${userId}`

/** True once the user has finished onboarding. */
export async function isProfileComplete(userId: string): Promise<boolean> {
  // TODO(api): read the profile through src/api/profile.ts and decide "complete" from the contract fields.
  if (!USE_MOCK) throw new ServiceError('not-connected')
  await delay(300)
  return localStorage.getItem(profileKey(userId)) !== null
}

export async function saveProfile(userId: string, profile: CompleteProfile): Promise<void> {
  // TODO(api): save through src/api/profile.ts, mapping these local field names to the contract's.
  if (!USE_MOCK) throw new ServiceError('not-connected')
  await delay(900)
  localStorage.setItem(profileKey(userId), JSON.stringify(profile))
}

/**
 * Uploads the CV, reporting progress 0-100. Rejects with an AbortError when `signal` aborts.
 * TODO(api): upload through src/api/resumes.ts once the contract defines the endpoint.
 * TODO: prefill once contract supports it (return the parsed fields and fill the details form).
 */
export function uploadResume(file: File, onProgress: (percent: number) => void, signal: AbortSignal): Promise<void> {
  if (!USE_MOCK) return Promise.reject(new ServiceError('not-connected'))

  const shouldFail = file.name.toLowerCase().includes('fail')
  return new Promise((resolve, reject) => {
    let percent = 0
    const timer = window.setInterval(() => {
      percent = Math.min(100, percent + 8)
      if (shouldFail && percent >= 60) {
        window.clearInterval(timer)
        reject(new ServiceError('failed'))
        return
      }
      onProgress(percent)
      if (percent === 100) {
        window.clearInterval(timer)
        resolve()
      }
    }, 110)

    signal.addEventListener('abort', () => {
      window.clearInterval(timer)
      reject(new DOMException('Upload cancelled', 'AbortError'))
    })
  })
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
