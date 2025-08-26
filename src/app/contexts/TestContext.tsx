'use client'

import React, { createContext, useContext, useReducer, ReactNode } from 'react'

// Types
export type Subject = 'Biology' | 'Chemistry' | 'Physics' | 'English' | 'Logical Reasoning'
export type Difficulty = 'Easy' | 'Moderate' | 'Hard'
export type University = 'UHS (University of Health Sciences)' | 'KMU (Khyber Medical University)' | 'DUHS (Dow University of Health Sciences)' | 'BUMHS (Bolan University of Medical Sciences)' | 'NUMS (National University of Medical Sciences)' | 'Generic MDCAT Style'
export type TestMode = 'full' | 'subject' | 'topic'

export interface Question {
  id: string
  subject: Subject
  topic: string
  question: string
  options: {
    A: string
    B: string
    C: string
    D: string
  }
  correctAnswer: 'A' | 'B' | 'C' | 'D'
  explanation: string
  difficulty: Difficulty
  university: University
}

export interface UserAnswer {
  questionId: string
  selectedAnswer: 'A' | 'B' | 'C' | 'D' | null
  isCorrect: boolean
  timeSpent: number
}

export interface TestConfig {
  mode: TestMode
  subject?: Subject
  topic?: string
  difficulty: Difficulty
  university: University
  yearRange: string
  questionCount: number
  timeLimit: number // in minutes
}

export interface TestState {
  // Configuration
  config: TestConfig | null
  
  // Questions and Answers
  questions: Question[]
  userAnswers: UserAnswer[]
  currentQuestionIndex: number
  
  // Test Status
  isTestActive: boolean
  isTestCompleted: boolean
  startTime: number | null
  endTime: number | null
  timeRemaining: number
  
  // UI State
  isLoading: boolean
  error: string | null
  
  // Results
  score: number
  totalQuestions: number
  scoreBySubject: Record<Subject, { correct: number; total: number }>
  scoreByDifficulty: Record<Difficulty, { correct: number; total: number }>
}

// Actions
export type TestAction =
  | { type: 'SET_CONFIG'; payload: TestConfig }
  | { type: 'SET_QUESTIONS'; payload: Question[] }
  | { type: 'START_TEST' }
  | { type: 'ANSWER_QUESTION'; payload: { questionId: string; answer: 'A' | 'B' | 'C' | 'D'; timeSpent: number } }
  | { type: 'NEXT_QUESTION' }
  | { type: 'PREVIOUS_QUESTION' }
  | { type: 'GOTO_QUESTION'; payload: number }
  | { type: 'UPDATE_TIMER'; payload: number }
  | { type: 'COMPLETE_TEST' }
  | { type: 'RESET_TEST' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }

// Initial state
const initialState: TestState = {
  config: null,
  questions: [],
  userAnswers: [],
  currentQuestionIndex: 0,
  isTestActive: false,
  isTestCompleted: false,
  startTime: null,
  endTime: null,
  timeRemaining: 0,
  isLoading: false,
  error: null,
  score: 0,
  totalQuestions: 0,
  scoreBySubject: {
    Biology: { correct: 0, total: 0 },
    Chemistry: { correct: 0, total: 0 },
    Physics: { correct: 0, total: 0 },
    English: { correct: 0, total: 0 },
    'Logical Reasoning': { correct: 0, total: 0 }
  },
  scoreByDifficulty: {
    Easy: { correct: 0, total: 0 },
    Moderate: { correct: 0, total: 0 },
    Hard: { correct: 0, total: 0 }
  }
}

// Reducer
function testReducer(state: TestState, action: TestAction): TestState {
  switch (action.type) {
    case 'SET_CONFIG':
      return {
        ...state,
        config: action.payload,
        timeRemaining: action.payload.timeLimit * 60 // Convert minutes to seconds
      }

    case 'SET_QUESTIONS':
      return {
        ...state,
        questions: action.payload,
        totalQuestions: action.payload.length,
        userAnswers: action.payload.map(q => ({
          questionId: q.id,
          selectedAnswer: null,
          isCorrect: false,
          timeSpent: 0
        }))
      }

    case 'START_TEST':
      return {
        ...state,
        isTestActive: true,
        startTime: Date.now(),
        isLoading: false,
        error: null
      }

    case 'ANSWER_QUESTION': {
      const { questionId, answer, timeSpent } = action.payload
      const question = state.questions.find(q => q.id === questionId)
      const isCorrect = question ? question.correctAnswer === answer : false

      const updatedAnswers = state.userAnswers.map(userAnswer =>
        userAnswer.questionId === questionId
          ? { ...userAnswer, selectedAnswer: answer, isCorrect, timeSpent }
          : userAnswer
      )

      return {
        ...state,
        userAnswers: updatedAnswers
      }
    }

    case 'NEXT_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.min(state.currentQuestionIndex + 1, state.questions.length - 1)
      }

    case 'PREVIOUS_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0)
      }

    case 'GOTO_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.max(0, Math.min(action.payload, state.questions.length - 1))
      }

    case 'UPDATE_TIMER':
      return {
        ...state,
        timeRemaining: Math.max(0, action.payload)
      }

    case 'COMPLETE_TEST': {
      const score = state.userAnswers.filter(answer => answer.isCorrect).length
      const scoreBySubject = { ...state.scoreBySubject }
      const scoreByDifficulty = { ...state.scoreByDifficulty }

      // Calculate subject-wise scores
      state.questions.forEach(question => {
        const userAnswer = state.userAnswers.find(ua => ua.questionId === question.id)
        scoreBySubject[question.subject].total++
        if (userAnswer?.isCorrect) {
          scoreBySubject[question.subject].correct++
        }
      })

      // Calculate difficulty-wise scores
      state.questions.forEach(question => {
        const userAnswer = state.userAnswers.find(ua => ua.questionId === question.id)
        scoreByDifficulty[question.difficulty].total++
        if (userAnswer?.isCorrect) {
          scoreByDifficulty[question.difficulty].correct++
        }
      })

      return {
        ...state,
        isTestActive: false,
        isTestCompleted: true,
        endTime: Date.now(),
        score,
        scoreBySubject,
        scoreByDifficulty
      }
    }

    case 'RESET_TEST':
      return initialState

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      }

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false
      }

    default:
      return state
  }
}

// Context
const TestContext = createContext<{
  state: TestState
  dispatch: React.Dispatch<TestAction>
} | null>(null)

// Provider component
export function TestProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(testReducer, initialState)

  return (
    <TestContext.Provider value={{ state, dispatch }}>
      {children}
    </TestContext.Provider>
  )
}

// Hook to use the test context
export function useTest() {
  const context = useContext(TestContext)
  if (!context) {
    throw new Error('useTest must be used within a TestProvider')
  }
  return context
}

// Helper functions
export const getTestProgress = (state: TestState) => {
  if (state.totalQuestions === 0) return 0
  return ((state.currentQuestionIndex + 1) / state.totalQuestions) * 100
}

export const getAnsweredCount = (state: TestState) => {
  return state.userAnswers.filter(answer => answer.selectedAnswer !== null).length
}

export const formatTime = (seconds: number) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export const calculatePercentage = (correct: number, total: number) => {
  if (total === 0) return 0
  return Math.round((correct / total) * 100)
}