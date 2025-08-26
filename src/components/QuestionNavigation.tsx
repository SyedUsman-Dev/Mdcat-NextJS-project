'use client'

import React from 'react'
import { ChevronLeft, ChevronRight, SkipForward, Flag, CheckCircle, XCircle } from 'lucide-react'
import { useTest } from '../contexts/TestContext'
import { MiniQuestionCard } from './QuestionCard'

interface QuestionNavigationProps {
  className?: string
  showQuestionGrid?: boolean
}

export default function QuestionNavigation({ 
  className = '', 
  showQuestionGrid = true 
}: QuestionNavigationProps) {
  const { state, dispatch } = useTest()
  const { 
    questions, 
    currentQuestionIndex, 
    answers, 
    isTestCompleted, 
    reviewMode 
  } = state

  const canGoNext = currentQuestionIndex < questions.length - 1
  const canGoPrevious = currentQuestionIndex > 0
  const currentAnswer = answers[currentQuestionIndex]

  const handlePrevious = () => {
    if (canGoPrevious) {
      dispatch({ type: 'PREVIOUS_QUESTION' })
    }
  }

  const handleNext = () => {
    if (canGoNext) {
      dispatch({ type: 'NEXT_QUESTION' })
    }
  }

  const handleGoToQuestion = (index: number) => {
    dispatch({ type: 'GO_TO_QUESTION', payload: index })
  }

  const handleFinishTest = () => {
    dispatch({ type: 'CALCULATE_RESULTS' })
    dispatch({ type: 'END_TEST' })
  }

  // Calculate statistics
  const answeredCount = answers.filter(a => a.selectedAnswer !== null).length
  const unansweredCount = questions.length - answeredCount
  const correctCount = answers.filter(a => a.isCorrect).length
  const incorrectCount = answers.filter(a => a.selectedAnswer && !a.isCorrect).length

  return (
    <div className={`question-navigation ${className}`}>
      {/* Main Navigation Controls */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          {/* Previous Button */}
          <button
            onClick={handlePrevious}
            disabled={!canGoPrevious}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              canGoPrevious
                ? 'bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900'
                : 'bg-gray-50 text-gray-400 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          {/* Question Counter */}
          <div className="px-4 py-2 bg-primary-50 text-primary-700 rounded-lg font-medium">
            {currentQuestionIndex + 1} / {questions.length}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Next Button */}
          {canGoNext ? (
            <button
              onClick={handleNext}
              className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors duration-200"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            /* Finish Test Button */
            !isTestCompleted && !reviewMode && (
              <button
                onClick={handleFinishTest}
                className="flex items-center space-x-2 px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors duration-200"
              >
                <Flag className="w-4 h-4" />
                <span>Finish Test</span>
              </button>
            )
          )}

          {/* Skip Button (only during active test) */}
          {!isTestCompleted && !reviewMode && canGoNext && (
            <button
              onClick={handleNext}
              className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg font-medium transition-colors duration-200"
              title="Skip this question"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-blue-600">{questions.length}</div>
          <div className="text-xs text-blue-600">Total</div>
        </div>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-green-600">{answeredCount}</div>
          <div className="text-xs text-green-600">Answered</div>
        </div>
        
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-gray-600">{unansweredCount}</div>
          <div className="text-xs text-gray-600">Remaining</div>
        </div>
        
        {reviewMode && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {Math.round((correctCount / questions.length) * 100)}%
            </div>
            <div className="text-xs text-purple-600">Score</div>
          </div>
        )}
      </div>

      {/* Question Grid */}
      {showQuestionGrid && (
        <div className="question-grid">
          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
            <span>Question Overview</span>
            
            {/* Legend */}
            <div className="ml-4 flex items-center space-x-3 text-xs">
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-primary-600 rounded"></div>
                <span>Current</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-green-100 border border-green-300 rounded"></div>
                <span>Answered</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-gray-200 rounded"></div>
                <span>Unanswered</span>
              </div>
              {reviewMode && (
                <>
                  <div className="flex items-center space-x-1">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                    <span>Correct</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <XCircle className="w-3 h-3 text-red-600" />
                    <span>Wrong</span>
                  </div>
                </>
              )}
            </div>
          </h4>

          <div className="grid grid-cols-10 sm:grid-cols-15 lg:grid-cols-20 gap-2 max-h-40 overflow-y-auto">
            {questions.map((_, index) => (
              <MiniQuestionCard
                key={index}
                questionIndex={index}
                isActive={index === currentQuestionIndex}
                onClick={() => handleGoToQuestion(index)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Current Question Status */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <span className="text-gray-600">Status:</span>
            {currentAnswer?.selectedAnswer ? (
              <div className="flex items-center space-x-1 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span>Answered ({currentAnswer.selectedAnswer})</span>
              </div>
            ) : (
              <div className="flex items-center space-x-1 text-gray-500">
                <XCircle className="w-4 h-4" />
                <span>Not answered</span>
              </div>
            )}
          </div>

          {reviewMode && currentAnswer?.isCorrect !== undefined && (
            <div className={`flex items-center space-x-1 ${
              currentAnswer.isCorrect ? 'text-green-600' : 'text-red-600'
            }`}>
              {currentAnswer.isCorrect ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <XCircle className="w-4 h-4" />
              )}
              <span className="font-medium">
                {currentAnswer.isCorrect ? 'Correct' : 'Incorrect'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Warning for unanswered questions */}
      {!isTestCompleted && !reviewMode && !canGoNext && unansweredCount > 0 && (
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center space-x-2 text-yellow-800">
            <Flag className="w-5 h-5" />
            <div>
              <div className="font-medium">Ready to finish?</div>
              <div className="text-sm">
                You have {unansweredCount} unanswered question{unansweredCount !== 1 ? 's' : ''}. 
                You can review them or finish the test now.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}