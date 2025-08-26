import { Question } from '../contexts/TestContext'
import { TOPICS_BY_SUBJECT, Subject, Difficulty, University } from './constants'

// Gemini AI Configuration
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent'

interface GenerateQuestionsParams {
  subject: Subject
  topic?: string
  difficulty: Difficulty
  university: University
  yearRange: string
  count: number
}

interface TestConfig {
  mode: 'full' | 'subject' | 'topic'
  subject?: Subject
  topic?: string
  difficulty: Difficulty
  university: University
  yearRange: string
  questionCount?: number
  timeLimit?: number
}

interface GeminiResponse {
  candidates: {
    content: {
      parts: {
        text: string
      }[]
    }
  }[]
}

interface ParsedQuestion {
  id?: string
  topic?: string
  question?: string
  options?: {
    A?: string
    B?: string
    C?: string
    D?: string
  }
  correctAnswer?: 'A' | 'B' | 'C' | 'D'
  explanation?: string
}

interface QuestionResponse {
  questions?: ParsedQuestion[]
}

// Enhanced prompts for each subject based on PM&DC 2025 syllabus
const SUBJECT_PROMPTS = {
  Biology: `Generate MDCAT Biology questions strictly following PM&DC 2025 syllabus and past papers. Focus on conceptual understanding, application of biological principles, and medical relevance. Include diagrams/processes when applicable. Topics covered: Acellular Life, Bioenergetics, Biological Molecules, Cell Structure, Coordination & Control, Enzymes, Evolution, Reproduction, Support & Movement, Inheritance, Circulation, Immunity, Respiration, Digestion, Homeostasis, and Biotechnology.`,
  
  Chemistry: `Generate MDCAT Chemistry questions strictly following PM&DC 2025 syllabus and past papers. Focus on chemical reactions, molecular structure, stoichiometry, and organic chemistry applications relevant to medical studies. Topics covered: Fundamentals, Atomic Structure, Gases, Liquids, Solids, Chemical Equilibrium, Reaction Kinetics, Thermochemistry, Electrochemistry, Chemical Bonding, S & P Block Elements, Transition Elements, Organic Chemistry, Hydrocarbons, Alkyl Halides, Alcohols, Aldehydes, Ketones, Carboxylic Acids, Macromolecules, and Industrial Chemistry.`,
  
  Physics: `Generate MDCAT Physics questions strictly following PM&DC 2025 syllabus and past papers. Focus on mathematical applications, problem-solving, and physics principles relevant to medical sciences. Topics covered: Vectors & Equilibrium, Force & Motion, Work & Energy, Rotational Motion, Fluid Dynamics, Waves, Thermodynamics, Electrostatics, Current Electricity, Electromagnetism, Electromagnetic Induction, AC, Electronics, Modern Physics, Atomic Spectra, and Nuclear Physics.`,
  
  English: `Generate MDCAT English questions strictly following PM&DC 2025 syllabus and past papers. Focus on reading comprehension, vocabulary, grammar, and language usage skills essential for medical studies. Topics covered: Reading & Thinking Skills, Formal & Lexical Aspects of Language, and Writing Skills including grammar, vocabulary, comprehension, and error identification.`,
  
  'Logical Reasoning': `Generate MDCAT Logical Reasoning questions strictly following PM&DC 2025 syllabus and past papers. Focus on critical thinking, pattern recognition, logical deductions, and analytical reasoning. Topics covered: Critical Thinking, Letter & Symbol Series, Logical Deductions, Logical Problems, Course of Action, and Cause & Effect reasoning.`
}

// University-specific question styles
const UNIVERSITY_STYLES = {
  'UHS (University of Health Sciences)': 'Follow UHS question patterns with moderate complexity, clear language, and practical applications.',
  'KMU (Khyber Medical University)': 'Follow KMU style with emphasis on conceptual clarity and analytical thinking.',
  'DUHS (Dow University of Health Sciences)': 'Follow DUHS patterns with focus on clinical applications and detailed explanations.',
  'BUMHS (Bolan University of Medical Sciences)': 'Follow BUMHS style with balanced difficulty and comprehensive coverage.',
  'NUMS (National University of Medical Sciences)': 'Follow NUMS patterns with emphasis on precision and military-standard clarity.',
  'Generic MDCAT Style': 'Follow standard MDCAT format suitable for all Pakistani medical universities.'
}

export class GeminiService {
  private static instance: GeminiService
  
  private constructor() {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured. Please set NEXT_PUBLIC_GEMINI_API_KEY in your environment variables.')
    }
  }

  static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService()
    }
    return GeminiService.instance
  }

  private createPrompt(params: GenerateQuestionsParams): string {
    const { subject, topic, difficulty, university, yearRange, count } = params
    
    const basePrompt = SUBJECT_PROMPTS[subject]
    const universityStyle = UNIVERSITY_STYLES[university]
    const topicSpecific = topic ? ` Focus specifically on: ${topic}` : ''
    
    return `${basePrompt}

REQUIREMENTS:
- Subject: ${subject}${topicSpecific}
- Difficulty: ${difficulty} (Easy=basic recall, Moderate=application/analysis, Hard=synthesis/evaluation)
- University Style: ${universityStyle}
- Year Range Style: ${yearRange} (follow question patterns from this period)
- Generate exactly ${count} unique questions
- Strictly follow PM&DC 2025 curriculum
- No off-syllabus content
- Each question must have 4 options (A, B, C, D)
- Only ONE correct answer per question
- Provide detailed explanation for each answer

OUTPUT FORMAT (JSON):
{
  "questions": [
    {
      "id": "unique_id",
      "subject": "${subject}",
      "topic": "specific_topic_name",
      "difficulty": "${difficulty}",
      "university": "${university}",
      "question": "Question text here",
      "options": {
        "A": "Option A text",
        "B": "Option B text", 
        "C": "Option C text",
        "D": "Option D text"
      },
      "correctAnswer": "A",
      "explanation": "Detailed explanation why this answer is correct and others are wrong"
    }
  ]
}

IMPORTANT GUIDELINES:
1. Questions must be medically relevant and practical
2. Avoid ambiguous wording or trick questions
3. Ensure all distractors are plausible but clearly incorrect
4. Use proper medical/scientific terminology
5. Include numerical calculations where appropriate for Physics/Chemistry
6. For Biology, focus on processes, structures, and functions
7. For English, test comprehension, grammar, and vocabulary
8. For Logical Reasoning, create clear logical patterns and sequences
9. Make sure explanations teach the concept, not just state the answer
10. Verify each question follows the specified difficulty level

Generate exactly ${count} questions now:`
  }

  async generateQuestions(params: GenerateQuestionsParams): Promise<Question[]> {
    try {
      const prompt = this.createPrompt(params)
      
      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 8192,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH", 
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Gemini API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`)
      }

      const data: GeminiResponse = await response.json()
      
      if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
        throw new Error('No response text from Gemini API')
      }

      const responseText = data.candidates[0].content.parts[0].text
      
      // Try to parse JSON from the response
      let parsedResponse: QuestionResponse
      try {
        // Try to extract JSON from the response
        const jsonMatch = responseText.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          parsedResponse = JSON.parse(jsonMatch[0])
        } else {
          throw new Error('No JSON found in response')
        }
      } catch (parseError) {
        console.warn('Failed to parse Gemini response as JSON, using fallback:', parseError)
        return this.generateFallbackQuestions(params)
      }

      // Validate and transform questions
      if (!parsedResponse.questions || !Array.isArray(parsedResponse.questions)) {
        throw new Error('Invalid question format in response')
      }

      const validQuestions: Question[] = []
      
      for (let i = 0; i < parsedResponse.questions.length; i++) {
        const q = parsedResponse.questions[i]
        
        // Validate required fields
        if (!q.question || !q.options || !q.correctAnswer || !q.explanation) {
          console.warn(`Skipping invalid question ${i}:`, q)
          continue
        }

        // Validate options
        const requiredOptions = ['A', 'B', 'C', 'D']
        const hasAllOptions = requiredOptions.every(opt => q.options?.[opt as keyof typeof q.options])
        
        if (!hasAllOptions) {
          console.warn(`Skipping question ${i} - missing options:`, q.options)
          continue
        }

        // Validate correct answer
        if (!['A', 'B', 'C', 'D'].includes(q.correctAnswer)) {
          console.warn(`Skipping question ${i} - invalid correct answer:`, q.correctAnswer)
          continue
        }

        const validQuestion: Question = {
          id: q.id || `${params.subject}_${Date.now()}_${i}`,
          subject: params.subject,
          topic: q.topic || params.topic || 'General',
          difficulty: params.difficulty,
          university: params.university,
          question: q.question,
          options: {
            A: q.options.A!,
            B: q.options.B!,
            C: q.options.C!,
            D: q.options.D!
          },
          correctAnswer: q.correctAnswer as 'A' | 'B' | 'C' | 'D',
          explanation: q.explanation
        }
        
        validQuestions.push(validQuestion)
      }

      if (validQuestions.length === 0) {
        console.warn('No valid questions generated, using fallback')
        return this.generateFallbackQuestions(params)
      }

      return validQuestions

    } catch (error) {
      console.error('Error generating questions:', error)
      
      // Return fallback questions on error
      return this.generateFallbackQuestions(params)
    }
  }

  private generateFallbackQuestions(params: GenerateQuestionsParams): Question[] {
    // Provide fallback questions for each subject
    const fallbacks = {
      Biology: {
        question: "Which organelle is responsible for protein synthesis in the cell?",
        options: { A: "Mitochondria", B: "Ribosome", C: "Nucleus", D: "Golgi apparatus" },
        correctAnswer: "B" as const,
        explanation: "Ribosomes are the cellular organelles responsible for protein synthesis. They translate mRNA into proteins."
      },
      Chemistry: {
        question: "What is the pH of pure water at 25°C?",
        options: { A: "6", B: "7", C: "8", D: "9" },
        correctAnswer: "B" as const,
        explanation: "Pure water has a pH of 7 at 25°C, making it neutral (neither acidic nor basic)."
      },
      Physics: {
        question: "What is the SI unit of force?",
        options: { A: "Joule", B: "Watt", C: "Newton", D: "Pascal" },
        correctAnswer: "C" as const,
        explanation: "Newton (N) is the SI unit of force. One Newton is the force required to accelerate 1 kg of mass at 1 m/s²."
      },
      English: {
        question: "Choose the correct verb form: He _____ to school every day.",
        options: { A: "go", B: "goes", C: "going", D: "gone" },
        correctAnswer: "B" as const,
        explanation: "With third person singular subjects, we use 'goes' in simple present tense."
      },
      'Logical Reasoning': {
        question: "What comes next in the series: 2, 4, 8, 16, ?",
        options: { A: "24", B: "32", C: "28", D: "20" },
        correctAnswer: "B" as const,
        explanation: "Each number is double the previous number: 2×2=4, 4×2=8, 8×2=16, 16×2=32."
      }
    }

    const fallback = fallbacks[params.subject]
    
    return Array.from({ length: Math.min(params.count, 3) }, (_, i) => ({
      id: `fallback_${params.subject}_${i}`,
      subject: params.subject,
      topic: params.topic || 'General',
      difficulty: params.difficulty,
      university: params.university,
      question: fallback.question,
      options: fallback.options,
      correctAnswer: fallback.correctAnswer,
      explanation: fallback.explanation
    }))
  }

  // Method to generate questions for full exam with proper distribution
  async generateFullExamQuestions(
    difficulty: Difficulty,
    university: University,
    yearRange: string
  ): Promise<Question[]> {
    const distributions = {
      Biology: 81, // 45%
      Chemistry: 45, // 25%
      Physics: 36, // 20%
      English: 9, // 5%
      'Logical Reasoning': 9 // 5%
    }

    const allQuestions: Question[] = []

    for (const [subject, count] of Object.entries(distributions)) {
      try {
        const questions = await this.generateQuestions({
          subject: subject as Subject,
          difficulty,
          university,
          yearRange,
          count
        })
        allQuestions.push(...questions)
      } catch (error) {
        console.error(`Error generating ${subject} questions:`, error)
        // Continue with other subjects even if one fails
      }
    }

    // Shuffle questions to mix subjects
    return this.shuffleArray(allQuestions)
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }
}

// Export singleton instance
export const geminiService = GeminiService.getInstance()

// Main function to generate questions based on test configuration
export async function generateQuestions(config: TestConfig): Promise<Question[]> {
  const service = GeminiService.getInstance()
  
  if (config.mode === 'full') {
    // Generate full exam with proper distribution
    return await service.generateFullExamQuestions(
      config.difficulty,
      config.university,
      config.yearRange
    )
  } else if (config.mode === 'subject' && config.subject) {
    // Generate subject-specific questions
    return await service.generateQuestions({
      subject: config.subject,
      difficulty: config.difficulty,
      university: config.university,
      yearRange: config.yearRange,
      count: config.questionCount || 50
    })
  } else if (config.mode === 'topic' && config.subject && config.topic) {
    // Generate topic-specific questions
    return await service.generateQuestions({
      subject: config.subject,
      topic: config.topic,
      difficulty: config.difficulty,
      university: config.university,
      yearRange: config.yearRange,
      count: config.questionCount || 20
    })
  } else {
    throw new Error('Invalid test configuration')
  }
}