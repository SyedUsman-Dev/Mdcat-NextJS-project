'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  BookOpen, 
  Target, 
  Clock, 
  Users, 
  Zap, 
  ChevronRight,
  Settings,
  Play,
  Brain,
  Award,
  TrendingUp
} from 'lucide-react'
import { TestProvider, useTest, TestConfig } from '@/contexts/TestContext'
import { 
  SUBJECTS, 
  UNIVERSITIES, 
  DIFFICULTIES, 
  YEAR_RANGES,
  TOPICS_BY_SUBJECT,
  FULL_EXAM_DISTRIBUTION,
  DEFAULT_QUESTION_COUNTS,
  SUBJECT_QUESTION_RANGES,
  TIME_LIMITS
} from '@/lib/constants'

// Main Home Component wrapped with TestProvider
export default function HomePage() {
  return (
    <TestProvider>
      <HomeContent />
    </TestProvider>
  )
}

function HomeContent() {
  const router = useRouter()
  const { dispatch } = useTest()
  const [selectedMode, setSelectedMode] = useState<'full' | 'subject' | 'topic'>('full')
  const [config, setConfig] = useState<Partial<TestConfig>>({
    mode: 'full',
    difficulty: 'Moderate',
    university: 'Generic MDCAT Style',
    yearRange: '2020-2025',
    questionCount: 180,
    timeLimit: 180
  })

  const handleConfigChange = (key: keyof TestConfig, value: any) => {
    const newConfig = { ...config, [key]: value }
    
    // Auto-update question count and time limit based on mode
    if (key === 'mode') {
      newConfig.questionCount = DEFAULT_QUESTION_COUNTS[value as keyof typeof DEFAULT_QUESTION_COUNTS]
      newConfig.timeLimit = TIME_LIMITS[value as keyof typeof TIME_LIMITS]
      setSelectedMode(value)
    }
    
    // Update question count range for subject mode
    if (key === 'subject' && config.mode === 'subject') {
      const range = SUBJECT_QUESTION_RANGES[value as keyof typeof SUBJECT_QUESTION_RANGES]
      newConfig.questionCount = range?.default || 30
    }
    
    setConfig(newConfig)
  }

  const handleStartTest = async () => {
    const finalConfig: TestConfig = {
      mode: config.mode || 'full',
      subject: config.subject,
      topic: config.topic,
      difficulty: config.difficulty || 'Moderate',
      university: config.university || 'Generic MDCAT Style',
      yearRange: config.yearRange || '2020-2025',
      questionCount: config.questionCount || 180,
      timeLimit: config.timeLimit || 180
    }

    dispatch({ type: 'SET_CONFIG', payload: finalConfig })
    router.push('/test')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-50 via-white to-primary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-medical-600 to-primary-600 rounded-2xl flex items-center justify-center mr-4">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                MDCAT Past Paper Generator
              </h1>
              <p className="text-lg text-gray-600">
                AI-Powered Medical Entrance Exam Preparation
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto mb-8">
            <div className="flex items-center justify-center space-x-2 text-green-600">
              <Award className="w-5 h-5" />
              <span className="font-medium">PM&DC 2025 Syllabus</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-blue-600">
              <Zap className="w-5 h-5" />
              <span className="font-medium">AI-Generated Questions</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-purple-600">
              <TrendingUp className="w-5 h-5" />
              <span className="font-medium">Real-time Analytics</span>
            </div>
          </div>
        </div>

        {/* Exam Mode Selection */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Full Exam Mode */}
          <div 
            className={`card cursor-pointer transition-all duration-300 ${
              selectedMode === 'full' 
                ? 'ring-2 ring-medical-500 shadow-xl bg-medical-50' 
                : 'hover:shadow-lg hover:scale-105'
            }`}
            onClick={() => handleConfigChange('mode', 'full')}
          >
            <div className="text-center">
              <div className={`w-12 h-12 mx-auto mb-4 rounded-lg flex items-center justify-center ${
                selectedMode === 'full' ? 'bg-medical-600' : 'bg-gray-200'
              }`}>
                <BookOpen className={`w-6 h-6 ${
                  selectedMode === 'full' ? 'text-white' : 'text-gray-600'
                }`} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Full Exam</h3>
              <p className="text-sm text-gray-600 mb-4">
                Complete 180-question MDCAT simulation
              </p>
              <div className="space-y-2 text-xs text-gray-500">
                <div className="flex justify-between">
                  <span>Biology:</span>
                  <span>81 questions</span>
                </div>
                <div className="flex justify-between">
                  <span>Chemistry:</span>
                  <span>45 questions</span>
                </div>
                <div className="flex justify-between">
                  <span>Physics:</span>
                  <span>36 questions</span>
                </div>
                <div className="flex justify-between">
                  <span>English:</span>
                  <span>9 questions</span>
                </div>
                <div className="flex justify-between">
                  <span>Logical Reasoning:</span>
                  <span>9 questions</span>
                </div>
                <div className="flex justify-between font-medium pt-2 border-t">
                  <span>Duration:</span>
                  <span>3 hours</span>
                </div>
              </div>
            </div>
          </div>

          {/* Subject-wise Exam Mode */}
          <div 
            className={`card cursor-pointer transition-all duration-300 ${
              selectedMode === 'subject' 
                ? 'ring-2 ring-medical-500 shadow-xl bg-medical-50' 
                : 'hover:shadow-lg hover:scale-105'
            }`}
            onClick={() => handleConfigChange('mode', 'subject')}
          >
            <div className="text-center">
              <div className={`w-12 h-12 mx-auto mb-4 rounded-lg flex items-center justify-center ${
                selectedMode === 'subject' ? 'bg-medical-600' : 'bg-gray-200'
              }`}>
                <Target className={`w-6 h-6 ${
                  selectedMode === 'subject' ? 'text-white' : 'text-gray-600'
                }`} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Subject-wise</h3>
              <p className="text-sm text-gray-600 mb-4">
                Focus on a specific subject
              </p>
              <div className="space-y-1 text-xs text-gray-500">
                <div>✓ Biology</div>
                <div>✓ Chemistry</div>
                <div>✓ Physics</div>
                <div>✓ English</div>
                <div>✓ Logical Reasoning</div>
                <div className="flex justify-between font-medium pt-2 border-t">
                  <span>Duration:</span>
                  <span>1 hour</span>
                </div>
              </div>
            </div>
          </div>

          {/* Topic-wise Exam Mode */}
          <div 
            className={`card cursor-pointer transition-all duration-300 ${
              selectedMode === 'topic' 
                ? 'ring-2 ring-medical-500 shadow-xl bg-medical-50' 
                : 'hover:shadow-lg hover:scale-105'
            }`}
            onClick={() => handleConfigChange('mode', 'topic')}
          >
            <div className="text-center">
              <div className={`w-12 h-12 mx-auto mb-4 rounded-lg flex items-center justify-center ${
                selectedMode === 'topic' ? 'bg-medical-600' : 'bg-gray-200'
              }`}>
                <Zap className={`w-6 h-6 ${
                  selectedMode === 'topic' ? 'text-white' : 'text-gray-600'
                }`} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Topic-wise</h3>
              <p className="text-sm text-gray-600 mb-4">
                Master specific topics
              </p>
              <div className="space-y-1 text-xs text-gray-500">
                <div>🎯 Targeted practice</div>
                <div>🔬 AI-generated questions</div>
                <div>📊 Topic mastery</div>
                <div>⚡ Quick assessment</div>
                <div className="flex justify-between font-medium pt-2 border-t">
                  <span>Duration:</span>
                  <span>30 minutes</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Configuration Panel */}
        <div className="card max-w-4xl mx-auto">
          <div className="flex items-center space-x-2 mb-6">
            <Settings className="w-5 h-5 text-gray-600" />
            <h2 className="text-xl font-semibold text-gray-900">Test Configuration</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Subject Selection (for subject/topic mode) */}
            {(selectedMode === 'subject' || selectedMode === 'topic') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>
                <select
                  value={config.subject || ''}
                  onChange={(e) => handleConfigChange('subject', e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="">Select Subject</option>
                  {Object.values(SUBJECTS).map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Topic Selection (for topic mode) */}
            {selectedMode === 'topic' && config.subject && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Topic
                </label>
                <select
                  value={config.topic || ''}
                  onChange={(e) => handleConfigChange('topic', e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="">Select Topic</option>
                  {TOPICS_BY_SUBJECT[config.subject as keyof typeof TOPICS_BY_SUBJECT]?.map(topic => (
                    <option key={topic} value={topic}>{topic}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Difficulty Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty Level
              </label>
              <select
                value={config.difficulty}
                onChange={(e) => handleConfigChange('difficulty', e.target.value)}
                className="input-field"
              >
                {DIFFICULTIES.map(difficulty => (
                  <option key={difficulty} value={difficulty}>{difficulty}</option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Easy: 15% | Moderate: 70% | Hard: 15% (PM&DC distribution)
              </p>
            </div>

            {/* University Style */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                University Style
              </label>
              <select
                value={config.university}
                onChange={(e) => handleConfigChange('university', e.target.value)}
                className="input-field"
              >
                {UNIVERSITIES.map(university => (
                  <option key={university} value={university}>{university}</option>
                ))}
              </select>
            </div>

            {/* Year Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Question Style (Year Range)
              </label>
              <select
                value={config.yearRange}
                onChange={(e) => handleConfigChange('yearRange', e.target.value)}
                className="input-field"
              >
                {YEAR_RANGES.map(range => (
                  <option key={range} value={range}>{range}</option>
                ))}
              </select>
            </div>

            {/* Question Count (for subject/topic mode) */}
            {selectedMode !== 'full' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Questions
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min={selectedMode === 'subject' && config.subject ? 
                      SUBJECT_QUESTION_RANGES[config.subject as keyof typeof SUBJECT_QUESTION_RANGES]?.min : 5}
                    max={selectedMode === 'subject' && config.subject ? 
                      SUBJECT_QUESTION_RANGES[config.subject as keyof typeof SUBJECT_QUESTION_RANGES]?.max : 50}
                    value={config.questionCount}
                    onChange={(e) => handleConfigChange('questionCount', parseInt(e.target.value))}
                    className="flex-1"
                  />
                  <span className="font-medium text-gray-900 w-12">
                    {config.questionCount}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Estimated time: {Math.round((config.questionCount || 15) * 1.5)} minutes
                </p>
              </div>
            )}

            {/* Time Limit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time Limit (minutes)
              </label>
              <input
                type="number"
                value={config.timeLimit}
                onChange={(e) => handleConfigChange('timeLimit', parseInt(e.target.value))}
                className="input-field"
                min="5"
                max="300"
              />
              <p className="text-xs text-gray-500 mt-1">
                Recommended: {selectedMode === 'full' ? '180' : selectedMode === 'subject' ? '60' : '30'} minutes
              </p>
            </div>
          </div>

          {/* Start Test Button */}
          <div className="mt-8 text-center">
            <button
              onClick={handleStartTest}
              disabled={
                (selectedMode === 'subject' && !config.subject) ||
                (selectedMode === 'topic' && (!config.subject || !config.topic))
              }
              className="btn-medical text-lg px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3 mx-auto"
            >
              <Play className="w-5 h-5" />
              <span>Start Test</span>
              <ChevronRight className="w-5 h-5" />
            </button>
            
            <p className="text-sm text-gray-500 mt-2">
              {selectedMode === 'full' && `Generate ${config.questionCount} questions across all subjects`}
              {selectedMode === 'subject' && config.subject && `Generate ${config.questionCount} ${config.subject} questions`}
              {selectedMode === 'topic' && config.topic && `Generate ${config.questionCount} questions on ${config.topic}`}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}