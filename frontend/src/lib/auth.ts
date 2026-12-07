/*
 * Auth for the Get Started flow: email + password only (CLAUDE.md: Supabase email login).
 *
 * TEMPORARY: @supabase/supabase-js is not installed yet and src/lib/supabase.ts does not exist, so
 * every function here runs a local mock when VITE_USE_MOCK=true. Without it, they fail with
 * AuthError('not-connected') instead of pretending to log in (no fake auth outside mock mode).
 * Pages only import from this file, so wiring Supabase later changes this file only: each function
 * has a TODO with the Supabase call that replaces the mock.
 *
 * Mock behaviour (data lives in this browser's localStorage, keys starting with "cc-mock:"):
 *   - Sign up with an email already used here        -> 'email-taken'
 *   - Log in with the wrong password or unknown email -> 'invalid-credentials'
 *   - Sign up with an email containing "+confirm"     -> "Check your inbox" state (needsEmailConfirmation);
 *     the mock treats the link as clicked, so logging in afterwards works
 *   - Forgot password always succeeds (Supabase doesn't reveal whether an account exists)
 */

export interface AuthUser {
  id: string
  email: string
  /** From sign-up (Supabase: user_metadata.full_name). */
  fullName: string
}

export type AuthErrorCode =
  | 'email-taken'
  | 'invalid-credentials'
  | 'email-not-confirmed'
  | 'not-connected'
  | 'unknown'

/** Auth failure with a code the UI maps to a message (see getStartedContent.ts). */
export class AuthError extends Error {
  readonly code: AuthErrorCode

  constructor(code: AuthErrorCode, message: string = code) {
    super(message)
    this.name = 'AuthError'
    this.code = code
  }
}

export interface SignUpInput {
  fullName: string
  email: string
  password: string
}

export interface SignUpResult {
  /** True when the project requires email confirmation: there is no session until the link is clicked. */
  needsEmailConfirmation: boolean
  /** Null while the email is unconfirmed. */
  user: AuthUser | null
}

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export async function signUp(input: SignUpInput): Promise<SignUpResult> {
  // TODO(supabase): const { data, error } = await supabase.auth.signUp({ email, password,
  //   options: { data: { full_name: fullName } } })
  //   error 'User already registered' -> 'email-taken'. With confirmation on, Supabase hides existing
  //   emails: data.user.identities is [] -> treat as 'email-taken'. data.session === null -> needsEmailConfirmation.
  if (!USE_MOCK) throw notConnected()
  return mockSignUp(input)
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  // TODO(supabase): supabase.auth.signInWithPassword({ email, password })
  //   'Invalid login credentials' -> 'invalid-credentials', 'Email not confirmed' -> 'email-not-confirmed'.
  if (!USE_MOCK) throw notConnected()
  return mockSignIn(email, password)
}

export async function sendPasswordReset(email: string): Promise<void> {
  // TODO(supabase): supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/<reset page>` })
  //   The reset-password page has no ticket yet; build the redirect from window.location.origin, never a hard-coded URL.
  if (!USE_MOCK) throw notConnected()
  await mockDelay()
  void email
}

/** The logged-in user, or null when there is no session. */
export async function getCurrentUser(): Promise<AuthUser | null> {
  // TODO(supabase): const { data } = await supabase.auth.getSession(); map data.session?.user.
  if (!USE_MOCK) return null
  return readJson<AuthUser>(SESSION_KEY)
}

export async function signOut(): Promise<void> {
  // TODO(supabase): supabase.auth.signOut()
  if (!USE_MOCK) return
  localStorage.removeItem(SESSION_KEY)
}

function notConnected(): AuthError {
  if (import.meta.env.DEV) {
    console.warn('[auth] Supabase is not wired yet. Set VITE_USE_MOCK=true in frontend/.env.local to use the mock.')
  }
  return new AuthError('not-connected')
}

// ---------------------------------------------------------------------------------------------
// Mock (VITE_USE_MOCK=true only). Delete this section when Supabase is wired.
// ---------------------------------------------------------------------------------------------

const ACCOUNTS_KEY = 'cc-mock:accounts'
const SESSION_KEY = 'cc-mock:session'

interface MockAccount extends AuthUser {
  /** Not security: only keeps the typed password out of localStorage in plain text. */
  passwordHash: string
}

async function mockSignUp({ fullName, email, password }: SignUpInput): Promise<SignUpResult> {
  await mockDelay()
  const accounts = readJson<Record<string, MockAccount>>(ACCOUNTS_KEY) ?? {}
  const key = email.trim().toLowerCase()
  if (accounts[key]) throw new AuthError('email-taken')

  // Not crypto.randomUUID(): it is missing on plain-http LAN addresses (testing on a phone).
  const user: AuthUser = {
    id: `mock-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    email: key,
    fullName: fullName.trim(),
  }
  accounts[key] = { ...user, passwordHash: hash(password) }
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))

  if (key.includes('+confirm')) return { needsEmailConfirmation: true, user: null }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return { needsEmailConfirmation: false, user }
}

async function mockSignIn(email: string, password: string): Promise<AuthUser> {
  await mockDelay()
  const account = readJson<Record<string, MockAccount>>(ACCOUNTS_KEY)?.[email.trim().toLowerCase()]
  if (!account || account.passwordHash !== hash(password)) throw new AuthError('invalid-credentials')

  const user: AuthUser = { id: account.id, email: account.email, fullName: account.fullName }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return user
}

/** Long enough to see the loading state. */
function mockDelay(ms = 700): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

/** FNV-1a (32-bit). Not cryptographic; see MockAccount.passwordHash. */
function hash(text: string): string {
  let value = 0x811c9dc5
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index)
    value = Math.imul(value, 0x01000193)
  }
  return (value >>> 0).toString(16)
}
