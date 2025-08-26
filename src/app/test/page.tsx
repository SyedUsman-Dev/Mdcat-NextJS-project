'use client';

import { useEffect, useState } from 'react';
import { TestProvider, useTest } from '@/contexts/TestContext';
import Timer from '@/components/Timer';
import QuestionCard from '@/components/QuestionCard';
import QuestionNavigation from '@/components/QuestionNavigation';
import { generateQuestions } from '@/lib/geminiService';
import Link from 'next/link';

function TestInterfaceContent() {
  const { state, dispatch } = useTest();
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check for config in localStorage if not in context
  useEffect(() => {
    if (!state.config && typeof window !== 'undefined') {
      const savedConfig = localStorage.getItem('mdcat_test_config');
      if (savedConfig) {
        try {
          const parsedConfig = JSON.parse(savedConfig);
          dispatch({ type: 'SET_CONFIG', payload: parsedConfig });
        } catch (err) {
          console.error('Error parsing saved config:', err);
        }
      }
    }
  }, [state.config, dispatch]);

  useEffect(() => {
    const startTest = async () => {
      if (!state.config || state.questions.length > 0) return;

      setIsGenerating(true);
      setError(null);

      try {
        console.log('Generating questions with config:', state.config);
        const questions = await generateQuestions(state.config);
        
        if (questions && questions.length > 0) {
          dispatch({ type: 'SET_QUESTIONS', payload: questions });
          dispatch({ type: 'SET_CURRENT_QUESTION', payload: 0 });
          
          // Start timer based on config
          const timeLimit = state.config.timeLimit || 180; // 3 hours default
          dispatch({ type: 'START_TIMER', payload: timeLimit });
        } else {
          throw new Error('No questions generated');
        }
      } catch (err) {
        console.error('Error generating questions:', err);
        setError(err instanceof Error ? err.message : 'Failed to generate questions');
      } finally {
        setIsGenerating(false);
      }
    };

    startTest();
  }, [state.config, dispatch, state.questions.length]);

  // Redirect if no config
  if (!state.config) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="card p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">No Test Configuration</h2>
          <p className="text-gray-600 mb-4">Please configure your test first.</p>
          <div className="text-xs text-gray-400 mb-6">
            Context config: {state.config ? 'Found' : 'Not found'}<br/>
            LocalStorage: {typeof window !== 'undefined' && localStorage.getItem('mdcat_test_config') ? 'Found' : 'Not found'}
          </div>
          <Link 
            href="/"
            className="btn-primary inline-block"
          >
            Configure Test
          </Link>
        </div>
      </div>
    );
  }

  // Loading state
  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="card p-8 text-center max-w-md">
          <div className="animate-spin w-16 h-16 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Generating Questions</h2>
          <p className="text-gray-600 mb-4">Using AI to create your {state.config.mode} exam...</p>
          <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
            <div className="bg-primary h-full rounded-full animate-pulse" style={{ width: '60%' }}></div>
          </div>
          <p className="text-sm text-gray-500 mt-2">This may take up to 30 seconds</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="card p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Generation Failed</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <button 
              onClick={() => window.location.reload()}
              className="btn-primary w-full"
            >
              Try Again
            </button>
            <Link 
              href="/"
              className="btn-secondary w-full inline-block text-center"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // No questions state
  if (state.questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="card p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">No Questions Available</h2>
          <p className="text-gray-600 mb-6">Unable to load questions for your test.</p>
          <Link 
            href="/"
            className="btn-primary inline-block"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const currentQuestion = state.questions[state.currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <h1 className="text-xl font-bold text-gray-900">MDCAT Test</h1>
              </div>
              <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-600">
                <span>{state.config.mode} Mode</span>
                <span>•</span>
                <span>{state.config.difficulty} Level</span>
                {state.config.subject && (
                  <>
                    <span>•</span>
                    <span>{state.config.subject}</span>
                  </>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Timer variant="compact" />
              <Link 
                href="/"
                className="btn-secondary text-sm"
              >
                Exit Test
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Area */}
          <div className="lg:col-span-3">
            <QuestionCard question={currentQuestion} />
          </div>
          
          {/* Navigation Sidebar */}
          <div className="lg:col-span-1">
            <QuestionNavigation />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TestPage() {
  return (
    <TestProvider>
      <TestInterfaceContent />
    </TestProvider>
  );
}