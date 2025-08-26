'use client'

import React, { useEffect } from 'react'
import { Clock, Pause, Play } from 'lucide-react'
import { useTest, formatTime } from '../contexts/TestContext'

interface TimerProps {
  className?: string
  showControls?: boolean
}

export default function Timer({ className = '', showControls = true }: TimerProps) {
  const { state, dispatch } = useTest()
  const { timeRemaining, isTimerRunning, isTestCompleted } = state

  // Timer tick effect
  useEffect(() => {
    if (!isTimerRunning || isTestCompleted) return

    const timer = setInterval(() => {
      dispatch({ type: 'TICK_TIMER' })
    }, 1000)

    return () => clearInterval(timer)
  }, [isTimerRunning, isTestCompleted, dispatch])

  // Get timer color based on remaining time
  const getTimerColor = () => {
    if (timeRemaining <= 300) return 'text-red-600' // Last 5 minutes
    if (timeRemaining <= 900) return 'text-orange-600' // Last 15 minutes
    if (timeRemaining <= 1800) return 'text-yellow-600' // Last 30 minutes
    return 'text-gray-700'
  }

  // Get background color for timer container
  const getTimerBgColor = () => {
    if (timeRemaining <= 300) return 'bg-red-50 border-red-200' // Last 5 minutes
    if (timeRemaining <= 900) return 'bg-orange-50 border-orange-200' // Last 15 minutes
    if (timeRemaining <= 1800) return 'bg-yellow-50 border-yellow-200' // Last 30 minutes
    return 'bg-gray-50 border-gray-200'
  }

  const handleToggleTimer = () => {
    if (isTimerRunning) {
      dispatch({ type: 'PAUSE_TIMER' })
    } else {
      dispatch({ type: 'START_TIMER' })
    }
  }

  return (
    <div className={`timer-container ${className}`}>
      <div className={`flex items-center space-x-3 px-4 py-2 rounded-lg border-2 ${getTimerBgColor()}`}>
        <Clock className={`w-5 h-5 ${getTimerColor()}`} />
        
        <div className="flex flex-col">
          <div className={`text-lg font-mono font-bold ${getTimerColor()}`}>
            {formatTime(timeRemaining)}
          </div>
          <div className="text-xs text-gray-500">
            {isTestCompleted ? 'Time Up' : isTimerRunning ? 'Running' : 'Paused'}
          </div>
        </div>

        {showControls && !isTestCompleted && (
          <button
            onClick={handleToggleTimer}
            className={`p-1 rounded-full transition-colors duration-200 ${
              isTimerRunning 
                ? 'hover:bg-red-100 text-red-600' 
                : 'hover:bg-green-100 text-green-600'
            }`}
            title={isTimerRunning ? 'Pause Timer' : 'Resume Timer'}
          >
            {isTimerRunning ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Time warnings */}
      {timeRemaining <= 300 && timeRemaining > 0 && !isTestCompleted && (
        <div className="mt-2 text-center">
          <div className="inline-flex items-center px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium animate-pulse">
            ⚠️ Only {Math.floor(timeRemaining / 60)} minutes left!
          </div>
        </div>
      )}

      {timeRemaining === 0 && (
        <div className="mt-2 text-center">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-red-600 text-white text-sm font-medium">
            🚫 Time's Up!
          </div>
        </div>
      )}
    </div>
  )
}

// Compact Timer for small spaces
export function CompactTimer({ className = '' }: { className?: string }) {
  const { state } = useTest()
  const { timeRemaining } = state

  const getTimerColor = () => {
    if (timeRemaining <= 300) return 'text-red-600'
    if (timeRemaining <= 900) return 'text-orange-600'
    return 'text-gray-700'
  }

  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      <Clock className={`w-4 h-4 ${getTimerColor()}`} />
      <span className={`text-sm font-mono font-semibold ${getTimerColor()}`}>
        {formatTime(timeRemaining)}
      </span>
    </div>
  )
}

// Progress Timer showing percentage completed
export function ProgressTimer({ className = '' }: { className?: string }) {
  const { state } = useTest()
  const { timeRemaining, config } = state

  if (!config) return null

  const totalTime = config.timeLimit * 60 // in seconds
  const timeElapsed = totalTime - timeRemaining
  const progressPercentage = Math.max(0, Math.min(100, (timeElapsed / totalTime) * 100))

  return (
    <div className={`progress-timer ${className}`}>
      <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
        <span>Time Progress</span>
        <span>{Math.round(progressPercentage)}%</span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${
            progressPercentage > 90 ? 'bg-red-500' :
            progressPercentage > 75 ? 'bg-orange-500' :
            progressPercentage > 50 ? 'bg-yellow-500' :
            'bg-green-500'
          }`}
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>
      
      <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
        <span>{formatTime(timeElapsed)}</span>
        <span>{formatTime(timeRemaining)} left</span>
      </div>
    </div>
  )
}