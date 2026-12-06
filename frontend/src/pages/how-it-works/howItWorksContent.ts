import {
  Activity,
  AudioLines,
  Brain,
  ClipboardCheck,
  EyeOff,
  FileChartColumn,
  FileText,
  FileUp,
  Gauge,
  LayoutDashboard,
  Lock,
  Map as MapIcon,
  MessageSquare,
  Mic,
  PersonStanding,
  ScanFace,
  ShieldCheck,
  Smile,
  UserPlus,
  UserRound,
  Video,
  type LucideIcon,
} from 'lucide-react'

/*
 * All How It Works copy (/how-it-works). Edit text here: the components in this folder only render it.
 * Product rules quoted on this page come from CLAUDE.md ("Key flows to keep in mind"):
 *   ATS score      = sections 30 + core skills 40 + contact 15 + format 15
 *   Interview      = 0.7 × answers + 0.3 × behaviour (answers only when there is no webcam report)
 *   Readiness      = 0.4 × tests + 0.35 × interview + 0.25 × resume (missing parts re-weighted)
 *   Score colours  = ≥75 good, 50-74 medium, <50 weak
 */

// ---------------------------------------------------------------------------------------------
// Feature and score styles: the one place that maps a feature or score level to its colours.
// ---------------------------------------------------------------------------------------------

export type FeatureKey = 'profile' | 'resume' | 'tests' | 'interview' | 'roadmap'

export type FeatureStyle = {
  /** Icon tile with a white icon: feature gradient (AA shade, as on the landing feature cards). */
  tile: string
  /** Small text and icons in the feature colour, on white or on `tint`. */
  text: string
  /** Light backdrop: image slots, chips, small icon tiles. */
  tint: string
  /** Dots and solid marks. */
  dot: string
  /** Progress ring: filled part and track. */
  stroke: string
  track: string
  /** Thin decorative ring (image placeholder orbit). */
  ring: string
}

/** CLAUDE.md "Feature color coding". Profile and dashboard use the brand purple. */
export const featureStyles: Record<FeatureKey, FeatureStyle> = {
  profile: {
    tile: 'bg-gradient-cta',
    text: 'text-purple-deep', // purple-dark is 4.46:1 on purple-light, under AA for chip text
    tint: 'bg-purple-light',
    dot: 'bg-purple',
    stroke: 'stroke-purple',
    track: 'stroke-purple-light',
    ring: 'border-purple/20',
  },
  resume: {
    tile: 'bg-feature-pink',
    text: 'text-tone-pink-strong',
    tint: 'bg-tone-pink/12',
    dot: 'bg-tone-pink',
    stroke: 'stroke-tone-pink',
    track: 'stroke-tone-pink/15',
    ring: 'border-tone-pink/25',
  },
  tests: {
    tile: 'bg-feature-purple',
    text: 'text-tone-purple-strong',
    tint: 'bg-tone-purple/12',
    dot: 'bg-tone-purple',
    stroke: 'stroke-tone-purple',
    track: 'stroke-tone-purple/15',
    ring: 'border-tone-purple/25',
  },
  interview: {
    tile: 'bg-feature-blue',
    text: 'text-tone-blue-strong',
    tint: 'bg-tone-blue/12',
    dot: 'bg-tone-blue',
    stroke: 'stroke-tone-blue',
    track: 'stroke-tone-blue/15',
    ring: 'border-tone-blue/30',
  },
  roadmap: {
    tile: 'bg-feature-orange',
    text: 'text-tone-orange-strong',
    tint: 'bg-tone-orange/12',
    dot: 'bg-tone-orange',
    stroke: 'stroke-tone-orange',
    track: 'stroke-tone-orange/15',
    ring: 'border-tone-orange/30',
  },
}

export type ScoreLevel = 'good' | 'medium' | 'weak'

/** CLAUDE.md: 75-100 good (green), 50-74 medium (orange), 0-49 weak (red). */
export function scoreLevel(score: number): ScoreLevel {
  if (score >= 75) return 'good'
  if (score >= 50) return 'medium'
  return 'weak'
}

export const scoreLevels: Record<ScoreLevel, { label: string; range: string; chip: string }> = {
  good: { label: 'Good', range: '75–100', chip: 'bg-score-good-bg text-score-good-text' },
  medium: { label: 'Improving', range: '50–74', chip: 'bg-score-medium-bg text-score-medium-text' },
  weak: { label: 'Needs work', range: 'Below 50', chip: 'bg-score-weak-bg text-score-weak-text' },
}

// ---------------------------------------------------------------------------------------------
// Images: every file lives in frontend/public/how-it-works/ (see the README there). Until a file
// exists, IllustrationSlot draws a placeholder, so images can be added later with no code change.
// ---------------------------------------------------------------------------------------------

export type Illustration = { src: string; alt: string }

const IMAGE_DIR = '/how-it-works'

/** Sample score and chart title drawn on the placeholder cards (decorative, hidden from screen readers). */
export const placeholderSamples: Record<FeatureKey, { label: string; score: number }> = {
  profile: { label: 'Readiness', score: 82 },
  resume: { label: 'ATS Score', score: 78 },
  tests: { label: 'DSA Test', score: 64 },
  interview: { label: 'Interview', score: 71 },
  roadmap: { label: 'Readiness', score: 68 },
}
export const placeholderChart = { title: 'Your Progress', caption: 'Keep improving your skills' } as const

// ---------------------------------------------------------------------------------------------
// 1. Hero
// ---------------------------------------------------------------------------------------------

export const hero = {
  eyebrow: 'How it works',
  titleStart: 'From First Login to',
  titleAccent: 'Job-Ready.',
  description:
    'Career Compass takes you through six simple steps. Build your profile, check your resume, test your skills, practise real interviews, see your readiness, and follow a plan made for you.',
  primaryCta: 'Get Started',
  secondaryCta: 'See the Steps',
  image: {
    src: `${IMAGE_DIR}/hero.jpeg`,
    alt: 'Laptop showing a Career Compass profile with the steps Build Profile, Improve Skills, Practice Interviews and Get Job Ready',
  },
  /** Drawn in the image placeholder if hero.jpeg is missing. */
  icon: LayoutDashboard,
} as const

// ---------------------------------------------------------------------------------------------
// 2. Two ways to start
// ---------------------------------------------------------------------------------------------

export type StartOption = {
  title: string
  description: string
  chip: string
  feature: FeatureKey
  icon: LucideIcon
  /** What happens, in order: shown as a short checklist with check icons. */
  checklist: readonly string[]
}

export const startHeading = {
  title: 'Two Ways to Get Started',
  description: 'Pick whatever is faster for you. Both end in the same complete profile.',
} as const

export const startOptions: readonly [StartOption, StartOption] = [
  {
    title: 'Create Profile Manually',
    description: 'Enter your education, experience, target role and skills yourself.',
    chip: 'Manual',
    feature: 'profile',
    icon: UserPlus,
    checklist: ['Fill in your details', 'Choose your target role', 'Profile created'],
  },
  {
    title: 'Upload Your CV',
    description:
      'Upload a PDF and we extract your details automatically. Review and edit before saving.',
    chip: 'AI-Powered',
    feature: 'resume',
    icon: FileUp,
    checklist: ['Parse & extract', 'Review & edit', 'Profile created'],
  },
]

export const startResult = 'One unified profile for Software Engineering roles in Pakistan'

// ---------------------------------------------------------------------------------------------
// 3. The six steps
// ---------------------------------------------------------------------------------------------

/** Mock test topics, exactly as in docs/CONTRACT.md. */
export type Topic = 'DSA' | 'OOP' | 'Databases' | 'OS' | 'Networking' | 'Web' | 'Aptitude'

export const TEST_TOPICS: readonly Topic[] = ['DSA', 'OOP', 'Databases', 'OS', 'Networking', 'Web', 'Aptitude']

export type Step = {
  number: string // "01"
  feature: FeatureKey
  label: string // "Resume Analysis"
  title: string
  description: string
  bullets: string[]
  /** Rendered as the first bullet, as small pills. */
  topics?: readonly Topic[]
  tip?: string
  image: Illustration
  icon: LucideIcon
}

export const journeyHeading = {
  eyebrow: 'The journey',
  title: 'Your Career Journey, Step by Step',
} as const

export const steps: readonly Step[] = [
  {
    number: '01',
    feature: 'profile',
    label: 'Profile',
    title: 'Build Your Profile',
    description:
      'Sign up with your email, choose your target role and tell us where you stand today.',
    bullets: [
      'Manual entry or CV upload',
      'Pick your target Software Engineering role',
      'Add skills, education and experience',
    ],
    image: {
      src: `${IMAGE_DIR}/step-1-profile.png`,
      alt: 'Profile form with the option to upload a CV',
    },
    icon: UserRound,
  },
  {
    number: '02',
    feature: 'resume',
    label: 'Resume Analysis',
    title: 'Analyse Your Resume',
    description:
      'Upload your CV as a PDF and get an ATS score out of 100 with clear reasons, plus AI suggestions to improve it.',
    bullets: [
      'Sections 30 · Core skills 40 · Contact 15 · Format 15',
      'Shows missing skills and sections',
      'AI rewrites weak points into better bullet points',
    ],
    tip: 'The score is rule-based, so you always know exactly why you got it.',
    image: {
      src: `${IMAGE_DIR}/step-2-resume.png`,
      alt: 'Resume analysis screen showing an ATS score out of 100',
    },
    icon: FileText,
  },
  {
    number: '03',
    feature: 'tests',
    label: 'Skill Assessments',
    title: 'Take Skill Assessments',
    description:
      'Timed MCQ tests on the topics companies actually ask about. The next test leans toward the topics where you scored lowest.',
    topics: TEST_TOPICS,
    bullets: ['Topic-wise scores after every test', 'Adaptive practice on weak topics'],
    image: {
      src: `${IMAGE_DIR}/step-3-tests.png`,
      alt: 'Mock test screen with a multiple-choice question',
    },
    icon: ClipboardCheck,
  },
  {
    number: '04',
    feature: 'interview',
    label: 'AI Mock Interviews',
    title: 'Practise an AI Mock Interview',
    description:
      'Answer role-based questions out loud, just like a real interview. We score what you say and, if you allow the webcam, how you present it.',
    bullets: [
      'AI-generated questions for your role',
      'Voice answers turned into text and scored',
      'Webcam feedback on eye contact, expression and posture',
    ],
    tip: 'Video frames are analysed live and never stored.',
    image: {
      src: `${IMAGE_DIR}/step-4-interview.png`,
      alt: 'AI mock interview room with the webcam view and the current question',
    },
    icon: Video,
  },
  {
    number: '05',
    feature: 'profile',
    label: 'Dashboard',
    title: 'See Your Readiness',
    description:
      'All your results come together in one readiness score from 0 to 100, with a clear list of your strongest and weakest skills.',
    bullets: [
      'One readiness score you can track over time',
      'Skill gap compared to your target role',
      'Colour-coded scores: green, orange, red',
    ],
    image: {
      src: `${IMAGE_DIR}/step-5-readiness.png`,
      alt: 'Readiness dashboard with the overall score and the skill gap',
    },
    icon: Gauge,
  },
  {
    number: '06',
    feature: 'roadmap',
    label: 'Career Roadmap',
    title: 'Follow Your Roadmap',
    description:
      'Get a 4-week plan with daily practice tasks built from your skill gaps. Finish tasks, retake tests and watch your score grow.',
    bullets: ['Week-by-week focus areas', 'Small daily tasks you can finish', 'Plan updates as you improve'],
    image: {
      src: `${IMAGE_DIR}/step-6-roadmap.png`,
      alt: 'Four-week roadmap with daily practice tasks',
    },
    icon: MapIcon,
  },
]

// ---------------------------------------------------------------------------------------------
// 4. Inside the AI mock interview
// ---------------------------------------------------------------------------------------------

export type FlowNode = { title: string; description: string; icon: LucideIcon }

export type FlowLane = {
  label: string
  /** Short line under the label. */
  hint?: string
  /** Colour of the lane, its nodes and its part of the formula bar. */
  feature: FeatureKey
  nodes: readonly FlowNode[]
}

export const interviewHeading = {
  eyebrow: 'Under the hood',
  title: 'What Happens During an Interview',
  description: 'Two things run side by side while you answer.',
} as const

export const answerLane: FlowLane = {
  label: 'Every answer',
  feature: 'interview',
  nodes: [
    { title: 'Question', description: 'AI asks a question for your role', icon: MessageSquare },
    { title: 'You answer', description: 'Your voice is recorded in the browser', icon: Mic },
    { title: 'Speech to text', description: 'Whisper turns your answer into text', icon: AudioLines },
    { title: 'AI scoring', description: 'The answer is scored for content and clarity', icon: Brain },
    { title: 'Report', description: 'You get scores, strengths and tips', icon: FileChartColumn },
  ],
}

/* Describes visible behaviour only (the CV module makes no psychological inferences). */
export const webcamLane: FlowLane = {
  label: 'If your webcam is on',
  hint: 'Runs while you answer',
  feature: 'profile', // brand purple
  nodes: [
    { title: 'Face & gaze', description: 'Face in view and eye contact with the camera', icon: ScanFace },
    { title: 'Expression', description: 'Your visible expression while you speak', icon: Smile },
    { title: 'Posture', description: 'Upper-body posture and head position', icon: PersonStanding },
    { title: 'Behaviour score', description: 'Feedback on how you present', icon: Activity },
  ],
}

export type FormulaPart = { label: string; weight: number; detail: string; feature: FeatureKey }

export const interviewFormula = {
  title: 'Overall interview score',
  parts: [
    { label: 'Answers', weight: 70, detail: 'what you say', feature: answerLane.feature },
    { label: 'Behaviour', weight: 30, detail: 'how you present, from the webcam', feature: webcamLane.feature },
  ] satisfies FormulaPart[],
  note: 'Webcam off? Then your score is based on your answers only.',
} as const

// ---------------------------------------------------------------------------------------------
// 5. Readiness score
// ---------------------------------------------------------------------------------------------

export type ReadinessPart = {
  label: string
  weight: number // percent; the three add up to 100
  description: string
  feature: FeatureKey
  /** Sample score used in the worked example. */
  exampleScore: number
}

export const readinessHeading = {
  title: 'One Score, Three Parts',
  description: 'Your readiness score from 0 to 100 is built from three parts of your practice.',
} as const

/* Example: 80 × 40% + 60 × 35% + 80 × 25% = 32 + 21 + 20 = 73 (whole numbers, no rounding needed). */
export const readinessParts: readonly ReadinessPart[] = [
  {
    label: 'Tests',
    weight: 40,
    description: 'Your mock test scores across the seven topics',
    feature: 'tests',
    exampleScore: 80,
  },
  {
    label: 'Interviews',
    weight: 35,
    description: 'Your AI mock interview scores',
    feature: 'interview',
    exampleScore: 60,
  },
  { label: 'Resume', weight: 25, description: 'Your resume ATS score', feature: 'resume', exampleScore: 80 },
]

export const readinessExample = { title: 'Worked example', totalLabel: 'Readiness score' } as const

export const readinessNote =
  "Haven't done a part yet? The other parts are re-weighted, so your score stays fair."

export const readinessLegend = {
  title: 'Score colours',
  samples: [82, 64, 41],
  note: 'The same colours mark every score in Career Compass: tests, interviews, resume and readiness.',
} as const

// ---------------------------------------------------------------------------------------------
// 6. Feedback loop, privacy, CTA
// ---------------------------------------------------------------------------------------------

export const feedbackLoop = {
  cycle: ['Practise', 'Get feedback', 'Improve', 'Repeat'],
  description:
    'Every test and interview updates your skill gaps, and your roadmap and next questions adapt to them.',
  pills: ['Flexible onboarding', 'Fair AI evaluation', 'Personalised plan', 'Interview-ready'],
} as const

export type PrivacyPoint = { title: string; description: string; icon: LucideIcon }

export const privacyHeading = 'Your privacy'

/* From CLAUDE.md: row-level security per user, a private resumes bucket, no stored webcam frames. */
export const privacyPoints: readonly PrivacyPoint[] = [
  {
    title: 'Only you can see your data',
    description: 'Your profile, scores and reports are tied to your account only.',
    icon: ShieldCheck,
  },
  {
    title: 'Resumes kept in private storage',
    description: 'Your CV is stored in a private bucket, never behind a public link.',
    icon: Lock,
  },
  {
    title: 'Webcam frames are never saved',
    description: 'Video is analysed live while you answer, then thrown away.',
    icon: EyeOff,
  },
]

export const howItWorksCta = {
  title: 'Ready to Take Step One?',
  description: 'Create your free profile and see your readiness score today.',
  button: 'Get Started',
} as const
