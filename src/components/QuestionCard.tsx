'use client'

import React, { useState, useEffect } from 'react'
import { CheckCircle, XCircle, Clock, Eye, EyeOff, BookOpen, Target } from 'lucide-react'
import { useTest } from '../contexts/TestContext'
import { SUBJECT_COLORS } from '../lib/constants'

interface QuestionCardProps {
  className?: string
}

export default function QuestionCard({ className = '' }: QuestionCardProps) {
  const { state, dispatch } = useTest()
  const { 
    questions, 
    currentQuestionIndex, 
    answers, 
    showExplanation, 
    reviewMode, 
    isTestCompleted 
  } = state

  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null)
  const [questionStartTime, setQuestionStartTime] = useState(Date.now())

  const currentQuestion = questions[currentQuestionIndex]
  const currentAnswer = answers.find(a => a.questionId === currentQuestion?.id)

  // Initialize selected option when question changes
  useEffect(() => {
    if (currentAnswer?.selectedAnswer) {
      setSelectedOption(currentAnswer.selectedAnswer)
    } else {
      setSelectedOption(null)
    }
    setQuestionStartTime(Date.now())
  }, [currentQuestionIndex, currentAnswer])

  if (!currentQuestion) {
    return (
      <div className={`question-card ${className}`}>
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <BookOpen className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Question Available</h3>
          <p className="text-gray-600">Please generate questions to start the test.</p>
        </div>
      </div>
    )
  }

  const handleOptionSelect = (option: 'A' | 'B' | 'C' | 'D') => {
    if (reviewMode || isTestCompleted) return

    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000)
    setSelectedOption(option)
    
    dispatch({
      type: 'ANSWER_QUESTION',
      payload: {
        questionId: currentQuestion.id,
        answer: option,
        timeSpent
      }
    })
  }

  const toggleExplanation = () => {
    dispatch({ type: 'TOGGLE_EXPLANATION' })
  }

  const getOptionStyle = (option: 'A' | 'B' | 'C' | 'D') => {
    const isSelected = selectedOption === option
    const isCorrect = currentQuestion.correctAnswer === option
    const isIncorrect = selectedOption === option && !isCorrect
    const showResults = reviewMode || isTestCompleted || showExplanation

    if (showResults) {
      if (isCorrect) return 'option-correct'
      if (isIncorrect) return 'option-incorrect'
      if (isSelected) return 'option-selected'
    } else if (isSelected) {
      return 'option-selected'
    }
    
    return ''
  }

  const getOptionIcon = (option: 'A' | 'B' | 'C' | 'D') => {
    const isSelected = selectedOption === option
    const isCorrect = currentQuestion.correctAnswer === option
    const showResults = reviewMode || isTestCompleted || showExplanation

    if (showResults) {
      if (isCorrect) return <CheckCircle className="w-5 h-5 text-green-600" />
      if (isSelected && !isCorrect) return <XCircle className="w-5 h-5 text-red-600" />
    }
    
    return (
      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium ${
        isSelected 
          ? 'bg-primary-600 border-primary-600 text-white' 
          : 'border-gray-300 text-gray-600'
      }`}>
        {option}
      </div>
    )
  }

  const subjectColor = SUBJECT_COLORS[currentQuestion.subject as keyof typeof SUBJECT_COLORS]

  return (
    <div className={`question-card ${className}`}>
      {/* Question Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${subjectColor?.primary} text-white`}>
            {currentQuestion.subject}
          </div>
          <div className="text-sm text-gray-600">
            {currentQuestion.topic}
          </div>
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <Target className="w-3 h-3" />
            {currentQuestion.difficulty}
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          Question {currentQuestionIndex + 1} of {questions.length}
        </div>
      </div>

      {/* Question Text */}
      <div className="mb-6">
        <h2 className="text-lg font-medium text-gray-900 leading-relaxed">
          {currentQuestion.question}
        </h2>
        
        {/* University Style Indicator */}
        <div className="mt-2 text-xs text-gray-500">
          Style: {currentQuestion.university}
        </div>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {(['A', 'B', 'C', 'D'] as const).map((option) => (
          <button
            key={option}
            onClick={() => handleOptionSelect(option)}
            disabled={reviewMode || isTestCompleted}
            className={`option-button ${getOptionStyle(option)} ${
              reviewMode || isTestCompleted ? 'cursor-default' : 'cursor-pointer'
            }`}
          >
            <div className="flex items-center space-x-3">
              {getOptionIcon(option)}
              <span className="flex-1 text-left">{currentQuestion.options[option]}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Question Stats */}
      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
        <div className="flex items-center space-x-4">
          {currentAnswer?.timeSpent && (
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{currentAnswer.timeSpent}s spent</span>
            </div>
          )}
          {(reviewMode || isTestCompleted) && (
            <div className={`flex items-center space-x-1 ${
              currentAnswer?.isCorrect ? 'text-green-600' : 'text-red-600'
            }`}>
              {currentAnswer?.isCorrect ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <XCircle className="w-4 h-4" />
              )}
              <span>{currentAnswer?.isCorrect ? 'Correct' : 'Incorrect'}</span>
            </div>
          )}
        </div>

        {/* Explanation Toggle */}
        {(selectedOption || reviewMode || isTestCompleted) && (
          <button
            onClick={toggleExplanation}
            className="flex items-center space-x-1 text-primary-600 hover:text-primary-700 transition-colors"
          >
            {showExplanation ? (
              <>
                <EyeOff className="w-4 h-4" />
                <span>Hide Explanation</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                <span>Show Explanation</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Explanation */}
      {showExplanation && (
        <div className="border-t border-gray-200 pt-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2 flex items-center">
              <BookOpen className="w-4 h-4 mr-2" />
              Explanation
            </h4>
            <p className="text-blue-800 text-sm leading-relaxed">
              {currentQuestion.explanation}
            </p>
            
            <div className="mt-3 pt-3 border-t border-blue-200">
              <div className="flex items-center justify-between text-xs text-blue-600">
                <span>Correct Answer: <strong>Option {currentQuestion.correctAnswer}</strong></span>
                <span>Difficulty: {currentQuestion.difficulty}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Answer Status for Review Mode */}
      {reviewMode && !selectedOption && (
        <div className="border-t border-gray-200 pt-4">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center text-gray-600">
              <XCircle className="w-5 h-5 mr-2" />
              <span className="text-sm">This question was not answered during the test.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Mini Question Card for question navigation
export function MiniQuestionCard({ 
  questionIndex, 
  isActive = false, 
  onClick,
  className = '' 
}: {
  questionIndex: number
  isActive?: boolean
  onClick?: () => void
  className?: string
}) {
  const { state } = useTest()
  const { questions, answers } = state
  
  const question = questions[questionIndex]
  const answer = answers[questionIndex]
  
  if (!question) return null

  const isAnswered = answer?.selectedAnswer !== null
  const isCorrect = answer?.isCorrect

  const getStatusColor = () => {
    if (isActive) return 'bg-primary-600 text-white'
    if (!isAnswered) return 'bg-gray-200 text-gray-600'
    if (isCorrect) return 'bg-green-100 text-green-700 border border-green-300'
    return 'bg-red-100 text-red-700 border border-red-300'
  }

  return (
    <button
      onClick={onClick}
      className={`mini-question-card w-10 h-10 rounded-lg font-medium text-sm transition-all duration-200 hover:scale-105 ${getStatusColor()} ${className}`}
    >
      {questionIndex + 1}
    </button>
  )
}