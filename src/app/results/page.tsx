'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTest, TestConfig, Subject, Difficulty, University, TestMode } from './contexts/TestContext'
import { 
  SUBJECTS, 
  UNIVERSITIES, 
  DIFFICULTIES, 
  YEAR_RANGES,
  TOPICS_BY_SUBJECT 
} from '../lib/constants'

export default function HomePage() {
  const router = useRouter()
  const { dispatch } = useTest()
  
  // Form state
  const [testMode, setTestMode] = useState<TestMode>('full')
  const [selectedSubject, setSelectedSubject] = useState<Subject>('Biology')
  const [selectedTopic, setSelectedTopic] = useState<string>('')
  const [difficulty, setDifficulty] = useState<Difficulty>('Moderate')
  const [university, setUniversity] = useState<University>('Generic MDCAT Style')
  const [yearRange, setYearRange] = useState<string>('2020-2025')
  const [questionCount, setQuestionCount] = useState<number>(50)

  const handleStartTest = () => {
    const config: TestConfig = {
      mode: testMode,
      subject: testMode !== 'full' ? selectedSubject : undefined,
      topic: testMode === 'topic' ? selectedTopic : undefined,
      difficulty,
      university,
      yearRange,
      questionCount: getQuestionCount(),
      timeLimit: getTimeLimit()
    }

    dispatch({ type: 'SET_CONFIG', payload: config })
    router.push('/test')
  }

  const getQuestionCount = () => {
    if (testMode === 'full') return 180
    return questionCount
  }

  const getTimeLimit = () => {
    if (testMode === 'full') return 180 // 3 hours
    return Math.ceil(questionCount * 1.2) // 1.2 minutes per question
  }

  const getTopicsForSubject = (subject: Subject) => {
    return TOPICS_BY_SUBJECT[subject] || []
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mb-6">
            <div className="w-20 h-20 mx-auto bg-blue-600 rounded-full flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            MDCAT Past Papers Generator
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            AI-powered practice tests following PM&DC 2025 syllabus. Practice with authentic questions from UHS, KMU, DUHS, BUMHS, and NUMS past papers.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Test Mode Selection */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Choose Your Test Mode</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Full Exam */}
              <button
                onClick={() => setTestMode('full')}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                  testMode === 'full'
                    ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}
              >
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900">Full Exam</h3>
                  <p className="text-sm text-gray-600 mt-1">180 questions • 3 hours</p>
                  <p className="text-xs text-gray-500 mt-2">Complete MDCAT simulation with proper subject distribution</p>
                </div>
              </button>

              {/* Subject-wise */}
              <button
                onClick={() => setTestMode('subject')}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                  testMode === 'subject'
                    ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}
              >
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900">Subject-wise</h3>
                  <p className="text-sm text-gray-600 mt-1">Focus on one subject</p>
                  <p className="text-xs text-gray-500 mt-2">Practice specific subjects like Biology, Chemistry, Physics</p>
                </div>
              </button>

              {/* Topic-wise */}
              <button
                onClick={() => setTestMode('topic')}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                  testMode === 'topic'
                    ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}
              >
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 bg-purple-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900">Topic-wise</h3>
                  <p className="text-sm text-gray-600 mt-1">Focus on specific topics</p>
                  <p className="text-xs text-gray-500 mt-2">Target weak areas with topic-specific questions</p>
                </div>
              </button>
            </div>
          </div>

          {/* Configuration Options */}
          <div className="space-y-6">
            {/* Subject Selection (for subject-wise and topic-wise) */}
            {(testMode === 'subject' || testMode === 'topic') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Subject
                </label>
                <select
                  value={selectedSubject}
                  onChange={(e) => {
                    setSelectedSubject(e.target.value as Subject)
                    setSelectedTopic('') // Reset topic when subject changes
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {Object.values(SUBJECTS).map((subject) => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Topic Selection (for topic-wise only) */}
            {testMode === 'topic' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Topic
                </label>
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Choose a topic...</option>
                  {getTopicsForSubject(selectedSubject).map((topic) => (
                    <option key={topic} value={topic}>{topic}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Number of Questions (for non-full tests) */}
            {testMode !== 'full' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Questions
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={10}>10 Questions (~12 minutes)</option>
                  <option value={20}>20 Questions (~24 minutes)</option>
                  <option value={30}>30 Questions (~36 minutes)</option>
                  <option value={50}>50 Questions (~60 minutes)</option>
                  <option value={75}>75 Questions (~90 minutes)</option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Difficulty Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {DIFFICULTIES.map((diff) => (
                    <option key={diff} value={diff}>{diff}</option>
                  ))}
                </select>
              </div>

              {/* University Style */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  University Style
                </label>
                <select
                  value={university}
                  onChange={(e) => setUniversity(e.target.value as University)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {UNIVERSITIES.map((uni) => (
                    <option key={uni} value={uni}>{uni}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Year Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year Range
              </label>
              <select
                value={yearRange}
                onChange={(e) => setYearRange(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {YEAR_RANGES.map((range) => (
                  <option key={range} value={range}>{range}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Test Summary */}
          <div className="mt-8 p-6 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-3">Test Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Mode:</span>
                <p className="font-medium capitalize">{testMode} {testMode === 'subject' ? selectedSubject : testMode === 'topic' ? selectedTopic : 'Exam'}</p>
              </div>
              <div>
                <span className="text-gray-600">Questions:</span>
                <p className="font-medium">{getQuestionCount()}</p>
              </div>
              <div>
                <span className="text-gray-600">Duration:</span>
                <p className="font-medium">{getTimeLimit()} minutes</p>
              </div>
              <div>
                <span className="text-gray-600">Difficulty:</span>
                <p className="font-medium">{difficulty}</p>
              </div>
            </div>
          </div>

          {/* Start Test Button */}
          <div className="mt-8">
            <button
              onClick={handleStartTest}
              disabled={testMode === 'topic' && !selectedTopic}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-8 rounded-lg font-semibold text-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {testMode === 'topic' && !selectedTopic ? 'Please select a topic' : 'Start Test'}
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6">
            <div className="w-12 h-12 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">AI-Generated Questions</h3>
            <p className="text-gray-600">Fresh, unique questions generated using advanced AI following PM&DC 2025 syllabus</p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Detailed Analytics</h3>
            <p className="text-gray-600">Comprehensive performance analysis with subject-wise and difficulty-wise breakdowns</p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">University-Specific</h3>
            <p className="text-gray-600">Practice with question styles from UHS, KMU, DUHS, BUMHS, and NUMS past papers</p>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-center text-gray-500">
          <p>Following PM&DC 2025 Official Curriculum • No Registration Required • Completely Free</p>
        </div>
      </div>
    </div>
  )
}