import { ClipboardCheck, FileText, Map as MapIcon, Video, type LucideIcon } from 'lucide-react'

/*
 * All landing-page copy (from design/landing.html). Sections only render this data.
 */

export const hero = {
  eyebrow: 'Your AI-powered career companion',
  titleStart: 'Build Your Career and',
  titleAccent: 'Shape Your Future.',
  description:
    'Get ready for your next opportunity with AI-powered resume analysis, skill assessments, personalized career guidance, and realistic mock interviews — all in one place.',
  primaryCta: 'Start Your Journey',
  secondaryCta: 'Explore Platform',
  imageAlt:
    'Illustration of a smiling student holding a laptop, surrounded by "Career Ready" and "Your Progress" cards',
} as const

export interface HeroStat {
  value: string
  label: string
}

export const heroStats: readonly HeroStat[] = [
  { value: 'AI', label: 'Smart Career Guidance' },
  { value: '24/7', label: 'Practice Anytime' },
  { value: '1:1', label: 'Personalized Growth' },
]

export type FeatureTone = 'pink' | 'purple' | 'blue' | 'orange'

export interface Feature {
  title: string
  description: string
  icon: LucideIcon
  /** Feature colour from CLAUDE.md "Feature color coding". */
  tone: FeatureTone
}

export const featuresHeading = {
  eyebrow: 'Features',
  title: 'Everything You Need to Move Your Career Forward',
  description:
    'Build confidence, identify your strengths, and prepare for real opportunities with practical AI-powered tools.',
} as const

export const features: readonly Feature[] = [
  {
    title: 'Resume Analysis',
    description: 'Review your CV, identify gaps, and get actionable suggestions to improve it.',
    icon: FileText,
    tone: 'pink',
  },
  {
    title: 'Skill Assessments',
    description: 'Test your technical knowledge and aptitude for your selected career role.',
    icon: ClipboardCheck,
    tone: 'purple',
  },
  {
    title: 'AI Mock Interviews',
    description: 'Practice interview questions and receive feedback to improve your performance.',
    icon: Video,
    tone: 'blue',
  },
  {
    title: 'Career Roadmap',
    description: 'Understand your skill gaps and follow a personalized plan for improvement.',
    icon: MapIcon,
    tone: 'orange',
  },
]

export interface Step {
  title: string
  description: string
}

export const howItWorks = {
  eyebrow: 'How it works',
  title: 'Your Career Journey, Made Clear',
  description: 'A simple process to help you understand where you are and what to do next.',
  /** Link under the three steps, to the full /how-it-works page. */
  link: 'See the full journey',
} as const

export const steps: readonly Step[] = [
  {
    title: 'Create Your Profile',
    description: 'Add your details manually or upload your CV to get started with your career profile.',
  },
  {
    title: 'Assess Your Skills',
    description:
      'Complete relevant technical, aptitude, and interview assessments to evaluate your readiness.',
  },
  {
    title: 'Follow Your Roadmap',
    description: 'Use your results and skill-gap insights to focus on the areas that need improvement.',
  },
]

export const cta = {
  title: 'Your Future Career Starts with One Step.',
  description: 'Discover your strengths, improve your skills, and prepare with confidence.',
  button: 'Get Started',
} as const
