import { Compass, GraduationCap, Lightbulb, Target, Users, type LucideIcon } from 'lucide-react'

/*
 * All About-page copy (/about). Edit text here: the components in this folder only render it.
 */

export type Founder = {
  id: string // "ali-hamza"
  name: string
  role: string
  expertise: string[] // 2-3 short chips
  bio: string // 2-3 sentences, max ~220 chars
  photo: string // "/team/ali-hamza.jpg" (file lives in frontend/public/team/)
  links?: { linkedin?: string; github?: string; email?: string } // empty = link hidden
}

export type FaqCategory = 'General' | 'Features' | 'AI & Privacy' | 'Technical'

export type Faq = { category: FaqCategory; question: string; answer: string }

export type AboutStat = { value: string; label: string }

export type MissionPoint = { title: string; description: string; icon: LucideIcon }

export const aboutHero = {
  eyebrow: 'About Career Compass',
  titleStart: 'Built by Students,',
  titleAccent: 'for Students.',
  description:
    'Career Compass is our Final Year Project at PUCIT, University of the Punjab. We are building an AI career-preparation platform that helps students get ready for Software Engineering jobs in Pakistan, with resume analysis, mock tests, AI mock interviews and a personal roadmap, all in one place.',
  primaryCta: 'Get Started',
  secondaryCta: 'Meet the Team',
} as const

/** The two floating cards on the hero art (team photo collage). Decorative: hidden from screen readers. */
export const aboutHeroCards: readonly { label: string; caption: string; icon: LucideIcon }[] = [
  { label: 'PUCIT', caption: 'University of the Punjab', icon: GraduationCap },
  { label: '4 Founders', caption: 'BS IT · Session 2023-27', icon: Users },
]

export const aboutStats: readonly AboutStat[] = [
  { value: '4', label: 'Founders' },
  { value: '5', label: 'AI-powered tools' },
  { value: '1', label: 'Goal: job-ready graduates' },
]

export const missionHeading = {
  eyebrow: 'Our story',
  title: 'Why Career Compass Exists',
  description: 'A clear goal, a real problem and a practical way to solve it.',
} as const

export const missionPoints: readonly MissionPoint[] = [
  {
    title: 'Our Mission',
    description: 'Make career preparation clear, personal and free of guesswork for every IT student.',
    icon: Target,
  },
  {
    title: 'Why We Built It',
    description:
      "Students don't know which skills employers want, where they are weak, or how to practise for interviews. We wanted one place that answers all three.",
    icon: Lightbulb,
  },
  {
    title: 'Our Approach',
    description:
      'Practical AI you can explain: LLM feedback, speech-to-text and our own computer-vision module, with transparent scores.',
    icon: Compass,
  },
]

export const teamHeading = {
  eyebrow: 'Team',
  title: 'Meet the Founders',
  description: 'Four BS IT students turning a final year project into a real career tool.',
} as const

/*
 * Names are from the project proposal. Roles, expertise and bios are placeholders until each
 * founder confirms them. Photos: drop a square JPG with the same file name into
 * frontend/public/team/ (see the README there); until then the card shows the founder's initials.
 */
export const founders: readonly Founder[] = [
  // TODO: confirm with founder (role, expertise, bio, links)
  {
    id: 'ali-hamza',
    name: 'Ali Hamza',
    role: 'Co-Founder · AI Engineer',
    expertise: ['Computer Vision', 'Behaviour Analysis', 'Python'],
    bio: 'Builds the webcam behaviour module that reads face, gaze, expression and posture during mock interviews, so students get feedback on how they present, not only what they say.',
    photo: '/team/ali-hamza.jpg',
    links: { linkedin: '', github: '', email: '' },
  },
  // TODO: confirm with founder (role, expertise, bio, links)
  {
    id: 'mohsin-ali',
    name: 'Mohsin Ali',
    role: 'Co-Founder · AI Engineer',
    expertise: ['LLMs', 'Speech-to-Text', 'Interview Scoring'],
    bio: 'Works on the AI mock interview: role-based question generation, Whisper speech-to-text and fair, explainable answer scoring.',
    photo: '/team/mohsin-ali.jpg',
    links: { linkedin: '', github: '', email: '' },
  },
  // TODO: confirm with founder (role, expertise, bio, links)
  {
    id: 'ali-raza',
    name: 'Ali Raza',
    role: 'Co-Founder · AI Engineer',
    expertise: ['Backend', 'FastAPI', 'Supabase'],
    bio: 'Designs the APIs, database and secure login that connect every feature, from resume uploads to readiness scores.',
    photo: '/team/ali-raza.jpg',
    links: { linkedin: '', github: '', email: '' },
  },
  // TODO: confirm with founder (role, expertise, bio, links)
  {
    id: 'atif-ali',
    name: 'Atif Ali',
    role: 'Co-Founder · AI Engineer',
    expertise: ['Frontend', 'UI/UX', 'React'],
    bio: 'Shapes the Career Compass experience, from the dashboard to the roadmap, so preparing for a job feels clear and motivating.',
    photo: '/team/atif-ali.jpg',
    links: { linkedin: '', github: '', email: '' },
  },
]

export const faqHeading = {
  eyebrow: 'FAQ',
  title: 'Frequently Asked Questions',
  description: 'Clear answers about Career Compass, its features and how your data is used.',
} as const

/** Tab order on the page. */
export const faqCategories: readonly FaqCategory[] = ['General', 'Features', 'AI & Privacy', 'Technical']

export const faqs: readonly Faq[] = [
  // General
  {
    category: 'General',
    question: 'What is Career Compass?',
    answer:
      'An AI career-preparation platform for IT and CS students in Pakistan. It brings resume analysis, mock tests, AI mock interviews, skill-gap analysis and a 4-week roadmap into one place.',
  },
  {
    category: 'General',
    question: 'Who is it for?',
    answer:
      'Students and fresh graduates preparing for Software Engineering jobs in Pakistan. Anyone can use it, but the questions, skills and roadmaps are tuned for software roles.',
  },
  {
    category: 'General',
    question: 'Is Career Compass free?',
    answer: 'Yes. It is a university Final Year Project and all features are free to use.',
  },
  {
    category: 'General',
    question: 'Who built it?',
    answer:
      'Four BS IT students (Session 2023-2027) at PUCIT, University of the Punjab, supervised by Dr. Madiha Khalid.',
  },

  // Features
  {
    category: 'Features',
    question: 'How does the AI mock interview work?',
    answer:
      'You pick a target role, answer AI-generated questions by voice, and your answers are transcribed and scored. If you allow the webcam, we also give feedback on eye contact, expression and posture. You get a full report at the end.',
  },
  {
    category: 'Features',
    question: 'How is my resume ATS score calculated?',
    answer:
      'The score is rule-based and explainable: sections (30), core skills (40), contact details (15) and format (15). AI only writes the improvement suggestions.',
  },
  {
    category: 'Features',
    question: 'What topics do the mock tests cover?',
    answer:
      'DSA, OOP, Databases, Operating Systems, Networking, Web and Aptitude. Tests adapt toward the topics where you score lowest.',
  },
  {
    category: 'Features',
    question: 'What is the readiness score?',
    answer:
      'One number from 0 to 100 that combines your tests (40%), interviews (35%) and resume (25%). If a part is missing, the others are re-weighted.',
  },
  {
    category: 'Features',
    question: 'How is my roadmap made?',
    answer:
      'From your skill gaps, Career Compass builds a 4-week plan with daily practice tasks, and updates it as you improve.',
  },

  // AI & Privacy
  {
    category: 'AI & Privacy',
    question: 'Do you record or store my webcam video?',
    answer:
      'No. Frames are analysed live to measure behaviour signals and then discarded. Only the summary scores are saved in your report.',
  },
  {
    category: 'AI & Privacy',
    question: 'Who can see my resume and results?',
    answer:
      'Only you. Your data is stored in a secured database where each account can access only its own records, and resumes are kept in a private storage bucket.',
  },
  {
    category: 'AI & Privacy',
    question: 'Can I trust the AI feedback?',
    answer:
      'Treat it as guidance for practice. Career Compass does not guarantee a job or certify your readiness, but it shows clear reasons behind every score so you know what to improve.',
  },

  // Technical
  {
    category: 'Technical',
    question: 'Which devices and browsers are supported?',
    answer:
      'Any modern browser on a laptop or desktop (Chrome or Edge recommended). Mock interviews need a microphone, and a webcam for behaviour feedback. Other features also work on a phone.',
  },
  {
    category: 'Technical',
    question: 'Which AI models does Career Compass use?',
    answer:
      'Large language models for questions, scoring and suggestions, Whisper for speech-to-text, and our own computer-vision module built with MediaPipe and OpenCV.',
  },
  // TODO: contact link. PublicFooter has no contact link yet; add one there (real address only), or reword this answer.
  {
    category: 'Technical',
    question: 'I found a bug or have feedback. How do I reach the team?',
    answer:
      'Use the contact link in the footer. We read every message and it helps us improve the project.',
  },
]

export const aboutCta = {
  title: 'Ready to Start Your Career Journey?',
  description: 'Create a free account and take your first mock test in minutes.',
  button: 'Get Started',
} as const
