// MDCAT Subject and Topic Configuration based on PM&DC 2025 Syllabus

export const SUBJECTS = {
  Biology: 'Biology',
  Chemistry: 'Chemistry',
  Physics: 'Physics',
  English: 'English',
  'Logical Reasoning': 'Logical Reasoning',
} as const

export const UNIVERSITIES = [
  'UHS (University of Health Sciences)',
  'KMU (Khyber Medical University)',
  'DUHS (Dow University of Health Sciences)',
  'BUMHS (Bolan University of Medical Sciences)',
  'NUMS (National University of Medical Sciences)',
  'Generic MDCAT Style'
] as const

export const DIFFICULTIES = ['Easy', 'Moderate', 'Hard'] as const

export const YEAR_RANGES = [
  '2020-2025',
  '2015-2020',
  '2010-2015',
  'All Years (2010-2025)'
] as const

// Biology Topics (16 units from PM&DC 2025)
export const BIOLOGY_TOPICS = [
  'Acellular Life (Viruses, AIDS)',
  'Bioenergetics (Respiration)',
  'Biological Molecules (Carbohydrates, Proteins, Lipids, DNA/RNA)',
  'Cell Structure & Function',
  'Coordination & Control (Nervous System)',
  'Enzymes',
  'Evolution',
  'Reproduction',
  'Support & Movement',
  'Inheritance (Genetics)',
  'Circulation',
  'Immunity',
  'Respiration',
  'Digestion',
  'Homeostasis (Kidney, Thermoregulation)',
  'Biotechnology'
] as const

// Chemistry Topics (20 units from PM&DC 2025)
export const CHEMISTRY_TOPICS = [
  'Fundamentals (Moles, Stoichiometry)',
  'Atomic Structure',
  'Gases (Kinetic Theory, Gas Laws)',
  'Liquids (Properties, Hydrogen Bonding)',
  'Solids (Crystalline Structure)',
  'Chemical Equilibrium',
  'Reaction Kinetics',
  'Thermochemistry',
  'Electrochemistry',
  'Chemical Bonding (VSEPR, Hybridization)',
  'S- and P-Block Elements',
  'Transition Elements',
  'Organic Chemistry Fundamentals',
  'Hydrocarbons (Alkanes, Alkenes, Alkynes, Benzene)',
  'Alkyl Halides',
  'Alcohols and Phenols',
  'Aldehydes and Ketones',
  'Carboxylic Acids',
  'Macromolecules (Proteins, Enzymes)',
  'Industrial Chemistry'
] as const

// Physics Topics (16 units from PM&DC 2025)
export const PHYSICS_TOPICS = [
  'Vectors and Equilibrium',
  'Force and Motion (Newton\'s Laws)',
  'Work and Energy',
  'Rotational and Circular Motion',
  'Fluid Dynamics',
  'Waves (Sound, Interference)',
  'Thermodynamics',
  'Electrostatics',
  'Current Electricity',
  'Electromagnetism',
  'Electromagnetic Induction',
  'Alternating Current',
  'Electronics',
  'Modern Physics (Quantum Theory)',
  'Atomic Spectra',
  'Nuclear Physics'
] as const

// English Topics (3 competencies from PM&DC 2025)
export const ENGLISH_TOPICS = [
  'Reading and Thinking Skills',
  'Formal and Lexical Aspects of Language',
  'Writing Skills'
] as const

// Logical Reasoning Topics (6 themes from PM&DC 2025)
export const LOGICAL_REASONING_TOPICS = [
  'Critical Thinking',
  'Letter and Symbol Series',
  'Logical Deductions',
  'Logical Problems',
  'Course of Action',
  'Cause and Effect'
] as const

export const TOPICS_BY_SUBJECT = {
  Biology: BIOLOGY_TOPICS,
  Chemistry: CHEMISTRY_TOPICS,
  Physics: PHYSICS_TOPICS,
  English: ENGLISH_TOPICS,
  'Logical Reasoning': LOGICAL_REASONING_TOPICS,
} as const

// Question Distribution for Full Exam (180 questions)
export const FULL_EXAM_DISTRIBUTION = {
  Biology: 81,      // 45%
  Chemistry: 45,    // 25%
  Physics: 36,      // 20%
  English: 9,       // 5%
  'Logical Reasoning': 9, // 5%
} as const

// Difficulty Distribution (PM&DC 2025)
export const DIFFICULTY_DISTRIBUTION = {
  Easy: 0.15,      // 15%
  Moderate: 0.70,  // 70%
  Hard: 0.15,      // 15%
} as const

// Time limits (in minutes)
export const TIME_LIMITS = {
  full: 180,        // 3 hours for full exam
  subject: 60,      // 1 hour for subject-wise
  topic: 30,        // 30 minutes for topic-wise
} as const

// Question counts for different modes
export const DEFAULT_QUESTION_COUNTS = {
  full: 180,
  subject: 30,
  topic: 15,
} as const

export const SUBJECT_QUESTION_RANGES = {
  Biology: { min: 10, max: 81, default: 30 },
  Chemistry: { min: 10, max: 45, default: 25 },
  Physics: { min: 10, max: 36, default: 20 },
  English: { min: 5, max: 20, default: 10 },
  'Logical Reasoning': { min: 5, max: 20, default: 10 },
} as const

// Color schemes for subjects
export const SUBJECT_COLORS = {
  Biology: {
    primary: 'bg-green-600',
    secondary: 'bg-green-100',
    text: 'text-green-700',
    border: 'border-green-300',
  },
  Chemistry: {
    primary: 'bg-blue-600',
    secondary: 'bg-blue-100',
    text: 'text-blue-700',
    border: 'border-blue-300',
  },
  Physics: {
    primary: 'bg-purple-600',
    secondary: 'bg-purple-100',
    text: 'text-purple-700',
    border: 'border-purple-300',
  },
  English: {
    primary: 'bg-orange-600',
    secondary: 'bg-orange-100',
    text: 'text-orange-700',
    border: 'border-orange-300',
  },
  'Logical Reasoning': {
    primary: 'bg-red-600',
    secondary: 'bg-red-100',
    text: 'text-red-700',
    border: 'border-red-300',
  },
} as const

export type Subject = keyof typeof SUBJECTS
export type University = typeof UNIVERSITIES[number]
export type Difficulty = typeof DIFFICULTIES[number]
export type YearRange = typeof YEAR_RANGES[number]