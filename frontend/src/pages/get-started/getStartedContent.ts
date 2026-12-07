import {
  ClipboardCheck,
  CodeXml,
  Compass,
  FileText,
  FileUp,
  Layers,
  PanelsTopLeft,
  PencilLine,
  Rocket,
  Server,
  Smartphone,
  Brain,
  Target,
  Video,
  type LucideIcon,
} from 'lucide-react'
import type { AuthErrorCode } from '@/lib/auth'
import { ROUTES } from '@/lib/routes'
import type {
  EducationLevel,
  ExperienceLevel,
  ResumeFileProblem,
  StartPath,
  TargetRole,
} from '../onboarding/onboardingModel'

/*
 * All copy for /get-started (auth) and /onboarding (wizard). Components only render it.
 */

// ---------------------------------------------------------------------------------------------
// Images: files live in frontend/public/get-started/ (see the README there). Until a file exists,
// IllustrationSlot draws a placeholder, so they can be added later with no code change.
// ---------------------------------------------------------------------------------------------

export interface Illustration {
  src: string
  alt: string
  /** Drawn in the placeholder tile while the file is missing. */
  icon: LucideIcon
}

const IMAGE_DIR = '/get-started'

export const images = {
  brand: {
    src: `${IMAGE_DIR}/brand-illustration.png`,
    alt: 'A student with a laptop getting ready for a software engineering career',
    icon: Compass,
  },
  pathManual: { src: `${IMAGE_DIR}/path-manual.png`, alt: '', icon: PencilLine },
  pathCv: { src: `${IMAGE_DIR}/path-cv.png`, alt: '', icon: FileUp },
  done: { src: `${IMAGE_DIR}/onboarding-done.png`, alt: '', icon: Rocket },
} as const satisfies Record<string, Illustration>

// ---------------------------------------------------------------------------------------------
// Screen 1: /get-started
// ---------------------------------------------------------------------------------------------

export const pageTitles = {
  getStarted: 'Get Started',
  onboarding: 'Set Up Your Profile',
} as const

export const brandPanel = {
  regionLabel: 'About Career Compass',
  title: 'Your Career Journey Starts Here.',
  description: 'Practise interviews, check your resume and get a plan made for you, all free.',
  /** First floating card of the image placeholder (the landing hero's "Career Ready" card). */
  badge: { label: 'Career Ready', caption: 'Your next step starts here', icon: Target },
  checklist: ['AI mock interviews with feedback', 'Resume ATS score in seconds', 'A 4-week roadmap built for you'],
} as const

export const authCopy = {
  eyebrow: 'Get started',
  tabsLabel: 'Create an account or log in',
  tabs: { signup: 'Create account', login: 'Log in' },
  signup: {
    title: 'Create your account',
    subtitle: 'Start preparing for Software Engineering jobs in Pakistan.',
    submit: 'Create Account',
    submitting: 'Creating account…',
    switchPrompt: 'Already have an account?',
    switchAction: 'Log in',
  },
  login: {
    title: 'Welcome back',
    subtitle: 'Log in to continue your preparation.',
    submit: 'Log In',
    submitting: 'Logging in…',
    switchPrompt: 'New here?',
    switchAction: 'Create an account',
    forgot: 'Forgot password?',
    forgotSending: 'Sending…',
    resetSent: (email: string) => `If an account exists for ${email}, we've sent a link to reset your password.`,
    resetFailed: "We couldn't send the reset email. Please try again.",
    resetNeedsEmail: 'Enter your email above first, then choose "Forgot password?".',
  },
  fields: {
    fullName: { label: 'Full name', placeholder: 'e.g. Ayesha Khan' },
    email: { label: 'Email', placeholder: 'you@example.com' },
    password: { label: 'Password', placeholder: 'At least 8 characters' },
    loginPassword: { label: 'Password', placeholder: 'Your password' },
    confirmPassword: { label: 'Confirm password', placeholder: 'Repeat your password' },
    terms: 'I agree to use my data for career preparation in this project',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
  },
  strength: {
    label: 'Password strength',
    levels: ['Weak', 'Fair', 'Good', 'Strong'],
  },
  fieldErrors: {
    fullName: 'Enter your full name (at least 2 characters).',
    emailRequired: 'Enter your email address.',
    emailInvalid: 'Enter a valid email address, like name@example.com.',
    password: 'Use at least 8 characters, with at least one letter and one number.',
    loginPassword: 'Enter your password.',
    confirmRequired: 'Type your password again.',
    confirmMismatch: "Passwords don't match.",
    terms: 'Please agree before creating your account.',
  },
  authErrors: {
    'email-taken': 'This email is already registered. Try logging in.',
    'invalid-credentials': 'Email or password is incorrect.',
    'email-not-confirmed': 'Please confirm your email first. Check your inbox for the link we sent.',
    'not-connected': "Sign-in isn't available yet. Please try again later.",
    unknown: 'Something went wrong. Please try again.',
  } satisfies Record<AuthErrorCode, string>,
  confirm: {
    title: 'Check your inbox',
    text: (email: string) => `We sent a confirmation link to ${email}.`,
    hint: 'Open the link to activate your account, then log in.',
    back: 'Back to log in',
  },
  privacy: 'Your data is private. Only you can see your results.',
} as const

// ---------------------------------------------------------------------------------------------
// Screen 2: /onboarding
// ---------------------------------------------------------------------------------------------

export interface PathOption {
  value: StartPath
  title: string
  description: string
  chip: string
  /** Brand purple (manual) or the Resume Analysis pink (CV), as in How It Works. */
  accent: 'profile' | 'resume'
  image: Illustration
}

export interface RoleOption {
  value: TargetRole
  title: string
  description: string
  icon: LucideIcon
}

export interface QuickStart {
  title: string
  description: string
  to: string
  icon: LucideIcon
  tone: 'pink' | 'purple' | 'blue'
}

export const onboardingCopy = {
  greeting: (firstName: string) =>
    firstName ? `Hi ${firstName}, let's set up your profile.` : "Hi there, let's set up your profile.",
  homeLabel: 'Career Compass home',
  logOut: 'Log out',
  checking: 'Loading your profile…',
  loadError: {
    title: "We couldn't load your profile",
    text: 'Check your connection and try again.',
    retry: 'Try again',
  },
  progressLabel: 'Setup progress',
  steps: ['Choose how to start', 'Your details', 'Target role'],
  stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
  back: 'Back',
  continue: 'Continue',
  finish: 'Finish Setup',
  finishing: 'Saving your profile…',
  saveErrors: {
    'not-connected': "Saving isn't available yet. Please try again later.",
    failed: "We couldn't save your profile. Please try again.",
  },
  retry: 'Try again',

  choosePath: {
    title: 'How would you like to start?',
    subtitle: 'Both ways end in the same complete profile.',
    or: 'OR',
    options: [
      {
        value: 'manual',
        title: 'Fill in manually',
        description: 'Enter your education, experience and skills yourself.',
        chip: 'Manual',
        accent: 'profile',
        image: images.pathManual,
      },
      {
        value: 'cv',
        title: 'Upload your CV',
        description: "Upload a PDF and we'll fill in what we can. You review it before saving.",
        chip: 'AI-Powered',
        accent: 'resume',
        image: images.pathCv,
      },
    ] satisfies readonly PathOption[],
  },

  details: {
    title: 'Tell us about yourself',
    subtitle: 'This helps us pick the right questions, tests and roadmap for you.',
    educationLevel: {
      label: 'Education level',
      placeholder: 'Select level',
      // TODO(contract): education level values.
      options: [
        { value: 'bs-in-progress', label: 'BS / BSc (studying)' },
        { value: 'bs-completed', label: 'BS / BSc (completed)' },
        { value: 'ms', label: 'MS / MPhil' },
        { value: 'other', label: 'Other' },
      ] satisfies readonly { value: EducationLevel; label: string }[],
    },
    university: { label: 'University', placeholder: 'e.g. PUCIT, Lahore' },
    graduationYear: { label: 'Graduation year', placeholder: 'Select year' },
    experienceLevel: {
      label: 'Experience level',
      // TODO(contract): experience level values.
      options: [
        { value: 'student', label: 'Student' },
        { value: 'fresher', label: 'Fresher' },
        { value: '0-1', label: '0-1 years' },
        { value: '1-3', label: '1-3 years' },
      ] satisfies readonly { value: ExperienceLevel; label: string }[],
    },
    skills: {
      label: 'Skills',
      placeholder: 'Type a skill and press Enter',
      hint: 'Press Enter or comma to add. Add up to 20 skills.',
      suggestedLabel: 'Suggestions',
      suggestions: ['DSA', 'OOP', 'SQL', 'React', 'Node.js', 'Python', 'Java', 'Git'],
      add: (skill: string) => `Add ${skill}`,
      remove: (skill: string) => `Remove ${skill}`,
      limit: 'You can add up to 20 skills.',
      count: (count: number) => `${count} ${count === 1 ? 'skill' : 'skills'} added`,
    },
    errors: {
      educationLevel: 'Select your education level.',
      university: 'Enter your university (at least 2 characters).',
      graduationYear: 'Select your graduation year.',
      experienceLevel: 'Choose your experience level.',
      skills: 'Add at least one skill.',
    },
  },

  upload: {
    title: 'Your CV',
    dropTitle: 'Drag your CV here or',
    browse: 'browse',
    dropHint: 'PDF only, max 5 MB',
    inputLabel: 'Upload your CV (PDF, max 5 MB)',
    uploading: (percent: number) => `Uploading… ${percent}%`,
    uploaded: 'Uploaded',
    remove: 'Remove file',
    // TODO: prefill once contract supports it. Then use 'Parse & extract', 'Review & edit', 'Profile ready'
    // (How It Works) and the tip "We filled this from your CV. Please check everything before continuing."
    checklist: ['CV uploaded', 'Fill in & review', 'Profile ready'],
    checklistLabel: 'CV progress',
    tip: "Your CV is uploaded. We can't read details from it yet, so please fill in the form below.",
    problems: {
      type: "That file isn't a PDF. Please choose a PDF file.",
      size: 'That file is larger than 5 MB. Please choose a smaller PDF.',
    } satisfies Record<ResumeFileProblem, string>,
    failed: "We couldn't upload your CV. Please try again.",
    notConnected: "CV upload isn't available yet. You can fill in your details manually instead.",
    tryAgain: 'Try again',
    switchToManual: 'Fill in manually instead',
    needsUpload: 'Upload your CV to continue, or fill in your details manually.',
  },

  targetRole: {
    title: 'What role are you preparing for?',
    subtitle: "We'll tailor your interview questions, tests and roadmap to it.",
    // TODO(contract): keep only the role values docs/CONTRACT.md defines.
    roles: [
      { value: 'software-engineer', title: 'Software Engineer', description: 'Problem solving and core CS', icon: CodeXml },
      { value: 'frontend', title: 'Frontend Developer', description: 'Web interfaces with React', icon: PanelsTopLeft },
      { value: 'backend', title: 'Backend Developer', description: 'APIs, databases and servers', icon: Server },
      { value: 'full-stack', title: 'Full Stack Developer', description: 'Frontend and backend together', icon: Layers },
      { value: 'mobile', title: 'Mobile Developer', description: 'Android and iOS apps', icon: Smartphone },
      { value: 'ai-ml', title: 'AI/ML Engineer', description: 'Models, data and Python', icon: Brain },
    ] satisfies readonly RoleOption[],
  },

  done: {
    titleStart: "You're all set",
    text: "Your profile is ready. Here's a good first step:",
    quickStartLabel: 'Quick start',
    quickStarts: [
      {
        title: 'Analyse my resume',
        description: 'Get your ATS score and fixes',
        to: ROUTES.resume,
        icon: FileText,
        tone: 'pink',
      },
      {
        title: 'Take a mock test',
        description: 'MCQs on DSA, OOP and more',
        to: ROUTES.tests,
        icon: ClipboardCheck,
        tone: 'purple',
      },
      {
        title: 'Start a mock interview',
        description: 'Practise with AI feedback',
        to: ROUTES.interview,
        icon: Video,
        tone: 'blue',
      },
    ] satisfies readonly QuickStart[],
    dashboard: 'Go to Dashboard',
  },
} as const
