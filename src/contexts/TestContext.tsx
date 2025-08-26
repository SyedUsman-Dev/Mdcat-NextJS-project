'use client'

import React, { createContext, useContext, useReducer, ReactNode } from 'react'

// Types
export interface Question {
  id: string
  subject: string
  topic: string
  difficulty: 'Easy' | 'Moderate' | 'Hard'
  university: string
  question: string
  options: {
    A: string
    B: string
    C: string
    D: string
  }
  correctAnswer: 'A' | 'B' | 'C' | 'D'
  explanation: string
  timeSpent?: number
}

export interface Answer {
  questionId: string
  selectedAnswer: 'A' | 'B' | 'C' | 'D' | null
  timeSpent: number
  isCorrect?: boolean
}

export interface TestConfig {
  mode: 'full' | 'subject' | 'topic'
  subject?: string
  topic?: string
  difficulty: 'Easy' | 'Moderate' | 'Hard'
  university: string
  yearRange: string
  questionCount: number
  timeLimit: number // in minutes
}

export interface TestResult {
  totalQuestions: number
  correctAnswers: number
  incorrectAnswers: number
  unanswered: number
  score: number
  percentage: number
  timeSpent: number
  subjectBreakdown: {
    [subject: string]: {
      total: number
      correct: number
      percentage: number
    }
  }
  difficultyBreakdown: {
    Easy: { total: number; correct: number }
    Moderate: { total: number; correct: number }
    Hard: { total: number; correct: number }
  }
}

export interface TestState {
  // Configuration
  config: TestConfig | null
  
  // Questions and Progress
  questions: Question[]
  currentQuestionIndex: number
  answers: Answer[]
  
  // Test Status
  isTestStarted: boolean
  isTestCompleted: boolean
  isLoading: boolean
  
  // Timer
  timeRemaining: number // in seconds
  isTimerRunning: boolean
  
  // Results
  results: TestResult | null
  
  // UI State
  showExplanation: boolean
  reviewMode: boolean
}

// Initial State
const initialState: TestState = {
  config: null,
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  isTestStarted: false,
  isTestCompleted: false,
  isLoading: false,
  timeRemaining: 0,
  isTimerRunning: false,
  results: null,
  showExplanation: false,
  reviewMode: false,
}

// Action Types
type TestAction =
  | { type: 'SET_CONFIG'; payload: TestConfig }
  | { type: 'SET_QUESTIONS'; payload: Question[] }
  | { type: 'START_TEST' }
  | { type: 'END_TEST' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'NEXT_QUESTION' }
  | { type: 'PREVIOUS_QUESTION' }
  | { type: 'GO_TO_QUESTION'; payload: number }
  | { type: 'ANSWER_QUESTION'; payload: { questionId: string; answer: 'A' | 'B' | 'C' | 'D'; timeSpent: number } }
  | { type: 'START_TIMER' }
  | { type: 'PAUSE_TIMER' }
  | { type: 'TICK_TIMER' }
  | { type: 'SET_TIME_REMAINING'; payload: number }
  | { type: 'CALCULATE_RESULTS' }
  | { type: 'TOGGLE_EXPLANATION' }
  | { type: 'ENTER_REVIEW_MODE' }
  | { type: 'EXIT_REVIEW_MODE' }
  | { type: 'RESET_TEST' }

// Reducer
function testReducer(state: TestState, action: TestAction): TestState {
  switch (action.type) {
    case 'SET_CONFIG':
      return {
        ...state,
        config: action.payload,
        timeRemaining: action.payload.timeLimit * 60, // convert to seconds
      }

    case 'SET_QUESTIONS':
      return {
        ...state,
        questions: action.payload,
        answers: action.payload.map(q => ({
          questionId: q.id,
          selectedAnswer: null,
          timeSpent: 0,
        })),
      }

    case 'START_TEST':
      return {
        ...state,
        isTestStarted: true,
        isTimerRunning: true,
      }

    case 'END_TEST':
      return {
        ...state,
        isTestCompleted: true,
        isTimerRunning: false,
      }

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      }

    case 'NEXT_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.min(
          state.currentQuestionIndex + 1,
          state.questions.length - 1
        ),
        showExplanation: false,
      }

    case 'PREVIOUS_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0),
        showExplanation: false,
      }

    case 'GO_TO_QUESTION':
      return {
        ...state,
        currentQuestionIndex: action.payload,
        showExplanation: false,
      }

    case 'ANSWER_QUESTION':
      const updatedAnswers = state.answers.map(answer =>
        answer.questionId === action.payload.questionId
          ? {
              ...answer,
              selectedAnswer: action.payload.answer,
              timeSpent: answer.timeSpent + action.payload.timeSpent,
              isCorrect: state.questions.find(q => q.id === action.payload.questionId)?.correctAnswer === action.payload.answer
            }
          : answer
      )
      return {
        ...state,
        answers: updatedAnswers,
      }

    case 'START_TIMER':
      return {
        ...state,
        isTimerRunning: true,
      }

    case 'PAUSE_TIMER':
      return {
        ...state,
        isTimerRunning: false,
      }

    case 'TICK_TIMER':
      const newTime = Math.max(state.timeRemaining - 1, 0)
      return {
        ...state,
        timeRemaining: newTime,
        ...(newTime === 0 && { isTestCompleted: true, isTimerRunning: false }),
      }

    case 'SET_TIME_REMAINING':
      return {
        ...state,
        timeRemaining: action.payload,
      }

    case 'CALCULATE_RESULTS':
      const totalQuestions = state.questions.length
      const correctAnswers = state.answers.filter(a => a.isCorrect).length
      const incorrectAnswers = state.answers.filter(a => a.selectedAnswer && !a.isCorrect).length
      const unanswered = state.answers.filter(a => !a.selectedAnswer).length
      const score = correctAnswers
      const percentage = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0
      const totalTimeSpent = state.answers.reduce((sum, a) => sum + a.timeSpent, 0)

      // Subject breakdown
      const subjectBreakdown: TestResult['subjectBreakdown'] = {}
      state.questions.forEach(question => {
        const answer = state.answers.find(a => a.questionId === question.id)
        if (!subjectBreakdown[question.subject]) {
          subjectBreakdown[question.subject] = { total: 0, correct: 0, percentage: 0 }
        }
        subjectBreakdown[question.subject].total++
        if (answer?.isCorrect) {
          subjectBreakdown[question.subject].correct++
        }
      })

      // Calculate percentages for subjects
      Object.keys(subjectBreakdown).forEach(subject => {
        const data = subjectBreakdown[subject]
        data.percentage = data.total > 0 ? (data.correct / data.total) * 100 : 0
      })

      // Difficulty breakdown
      const difficultyBreakdown = {
        Easy: { total: 0, correct: 0 },
        Moderate: { total: 0, correct: 0 },
        Hard: { total: 0, correct: 0 },
      }

      state.questions.forEach(question => {
        const answer = state.answers.find(a => a.questionId === question.id)
        difficultyBreakdown[question.difficulty].total++
        if (answer?.isCorrect) {
          difficultyBreakdown[question.difficulty].correct++
        }
      })

      const results: TestResult = {
        totalQuestions,
        correctAnswers,
        incorrectAnswers,
        unanswered,
        score,
        percentage,
        timeSpent: totalTimeSpent,
        subjectBreakdown,
        difficultyBreakdown,
      }

      return {
        ...state,
        results,
        isTestCompleted: true,
        isTimerRunning: false,
      }

    case 'TOGGLE_EXPLANATION':
      return {
        ...state,
        showExplanation: !state.showExplanation,
      }

    case 'ENTER_REVIEW_MODE':
      return {
        ...state,
        reviewMode: true,
        showExplanation: false,
      }

    case 'EXIT_REVIEW_MODE':
      return {
        ...state,
        reviewMode: false,
        showExplanation: false,
      }

    case 'RESET_TEST':
      return {
        ...initialState,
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

// Provider
export function TestProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(testReducer, initialState)

  return (
    <TestContext.Provider value={{ state, dispatch }}>
      {children}
    </TestContext.Provider>
  )
}

// Hook
export function useTest() {
  const context = useContext(TestContext)
  if (!context) {
    throw new Error('useTest must be used within a TestProvider')
  }
  return context
}

// Helper functions
export const getQuestionDistribution = (mode: string) => {
  if (mode === 'full') {
    return {
      Biology: 81,
      Chemistry: 45,
      Physics: 36,
      English: 9,
      'Logical Reasoning': 9,
    }
  }
  return {}
}

export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}