'use client';

import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Trophy, Target, Clock, TrendingUp, BookOpen, Brain, Zap, AlertCircle } from 'lucide-react';

// Types
interface SubjectResult {
  subject: string;
  correct: number;
  total: number;
  percentage: number;
  timeSpent: number;
  difficulty: {
    easy: { correct: number; total: number; };
    moderate: { correct: number; total: number; };
    hard: { correct: number; total: number; };
  };
}

interface TestResult {
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unanswered: number;
  totalScore: number;
  percentage: number;
  timeSpent: number;
  totalTime: number;
  subjects: SubjectResult[];
  difficulty: {
    easy: { correct: number; total: number; };
    moderate: { correct: number; total: number; };
    hard: { correct: number; total: number; };
  };
  testConfig: {
    mode: string;
    subject?: string;
    topic?: string;
    difficulty: string;
    university: string;
  };
}

interface ResultsChartProps {
  result: TestResult;
}

// Color schemes based on medical theme
const SUBJECT_COLORS = {
  'Biology': '#10B981', // emerald-500
  'Chemistry': '#3B82F6', // blue-500  
  'Physics': '#8B5CF6', // violet-500
  'English': '#F59E0B', // amber-500
  'Logical Reasoning': '#EF4444' // red-500
};

const DIFFICULTY_COLORS = {
  easy: '#10B981', // emerald-500
  moderate: '#F59E0B', // amber-500
  hard: '#EF4444' // red-500
};

const PERFORMANCE_COLORS = {
  correct: '#10B981',
  incorrect: '#EF4444',
  unanswered: '#6B7280'
};

const ResultsChart: React.FC<ResultsChartProps> = ({ result }) => {
  
  // Prepare data for different charts
  const overviewData = [
    { name: 'Correct', value: result.correctAnswers, color: PERFORMANCE_COLORS.correct },
    { name: 'Incorrect', value: result.incorrectAnswers, color: PERFORMANCE_COLORS.incorrect },
    { name: 'Unanswered', value: result.unanswered, color: PERFORMANCE_COLORS.unanswered }
  ];

  const subjectData = result.subjects.map(subject => ({
    name: subject.subject,
    percentage: subject.percentage,
    correct: subject.correct,
    total: subject.total,
    timeSpent: Math.round(subject.timeSpent / 60), // Convert to minutes
    color: SUBJECT_COLORS[subject.subject as keyof typeof SUBJECT_COLORS] || '#6B7280'
  }));

  const difficultyData = [
    {
      level: 'Easy',
      percentage: result.difficulty.easy.total > 0 ? 
        Math.round((result.difficulty.easy.correct / result.difficulty.easy.total) * 100) : 0,
      correct: result.difficulty.easy.correct,
      total: result.difficulty.easy.total,
      color: DIFFICULTY_COLORS.easy
    },
    {
      level: 'Moderate', 
      percentage: result.difficulty.moderate.total > 0 ? 
        Math.round((result.difficulty.moderate.correct / result.difficulty.moderate.total) * 100) : 0,
      correct: result.difficulty.moderate.correct,
      total: result.difficulty.moderate.total,
      color: DIFFICULTY_COLORS.moderate
    },
    {
      level: 'Hard',
      percentage: result.difficulty.hard.total > 0 ? 
        Math.round((result.difficulty.hard.correct / result.difficulty.hard.total) * 100) : 0,
      correct: result.difficulty.hard.correct,
      total: result.difficulty.hard.total,
      color: DIFFICULTY_COLORS.hard
    }
  ];

  // Time analysis data
  const timeAnalysisData = result.subjects.map(subject => ({
    name: subject.subject,
    timePerQuestion: subject.total > 0 ? Math.round(subject.timeSpent / subject.total) : 0,
    avgTime: subject.subject === 'Biology' ? 120 : 
             subject.subject === 'Chemistry' ? 100 :
             subject.subject === 'Physics' ? 110 : 
             subject.subject === 'English' ? 60 : 90, // Expected time in seconds
    efficiency: subject.total > 0 ? Math.round((subject.correct / subject.total) * 100) : 0
  }));

  // Performance grade calculation
  const getPerformanceGrade = (percentage: number): { grade: string; color: string; icon: React.ReactNode } => {
    if (percentage >= 90) return { grade: 'A+', color: 'text-emerald-600', icon: <Trophy className="w-5 h-5 text-emerald-600" /> };
    if (percentage >= 80) return { grade: 'A', color: 'text-emerald-500', icon: <Target className="w-5 h-5 text-emerald-500" /> };
    if (percentage >= 70) return { grade: 'B+', color: 'text-blue-500', icon: <TrendingUp className="w-5 h-5 text-blue-500" /> };
    if (percentage >= 60) return { grade: 'B', color: 'text-blue-400', icon: <BookOpen className="w-5 h-5 text-blue-400" /> };
    if (percentage >= 50) return { grade: 'C', color: 'text-amber-500', icon: <Brain className="w-5 h-5 text-amber-500" /> };
    return { grade: 'D', color: 'text-red-500', icon: <AlertCircle className="w-5 h-5 text-red-500" /> };
  };

  const performanceGrade = getPerformanceGrade(result.percentage);

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-800">{label}</p>
          {payload.map((pld: any, index: number) => (
            <p key={index} style={{ color: pld.color }} className="text-sm">
              {`${pld.dataKey}: ${pld.value}${pld.dataKey.includes('percentage') ? '%' : ''}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* Performance Overview Header */}
      <div className="bg-gradient-to-r from-medical-50 to-primary-50 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Performance Analysis</h2>
            <p className="text-gray-600">
              {result.testConfig.mode} • {result.testConfig.university} Style • {result.testConfig.difficulty} Level
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center gap-2 mb-2">
              {performanceGrade.icon}
              <span className={`text-3xl font-bold ${performanceGrade.color}`}>
                {performanceGrade.grade}
              </span>
            </div>
            <p className="text-sm text-gray-600">Overall Grade</p>
          </div>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <Target className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-600">{result.percentage}%</p>
              <p className="text-sm text-gray-600">Overall Score</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Zap className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{result.correctAnswers}</p>
              <p className="text-sm text-gray-600">Correct Answers</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-lg">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">{Math.round(result.timeSpent / 60)}m</p>
              <p className="text-sm text-gray-600">Time Spent</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-600">
                {Math.round(result.timeSpent / result.totalQuestions)}s
              </p>
              <p className="text-sm text-gray-600">Avg/Question</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Overall Performance Pie Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Answer Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={overviewData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {overviewData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Subject-wise Performance Bar Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Subject Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subjectData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="percentage" fill="#3B82F6" radius={[4, 4, 0, 0]}>
                {subjectData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Difficulty Analysis */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Difficulty Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={difficultyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="level" />
              <YAxis domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="percentage" radius={[4, 4, 0, 0]}>
                {difficultyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Time Efficiency Analysis */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Time vs Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeAnalysisData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis yAxisId="left" orientation="left" domain={[0, 200]} />
              <YAxis yAxisId="right" orientation="right" domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar yAxisId="left" dataKey="timePerQuestion" fill="#F59E0B" name="Time/Question (s)" />
              <Line 
                yAxisId="right" 
                type="monotone" 
                dataKey="efficiency" 
                stroke="#10B981" 
                strokeWidth={3}
                name="Accuracy (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Subject Analysis */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Detailed Subject Analysis</h3>
        <div className="space-y-4">
          {result.subjects.map((subject, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: SUBJECT_COLORS[subject.subject as keyof typeof SUBJECT_COLORS] }}
                  ></div>
                  {subject.subject}
                </h4>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>{subject.correct}/{subject.total} questions</span>
                  <span className="font-semibold">{subject.percentage}%</span>
                </div>
              </div>
              
              {/* Progress bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                <div
                  className="h-2 rounded-full"
                  style={{
                    width: `${subject.percentage}%`,
                    backgroundColor: SUBJECT_COLORS[subject.subject as keyof typeof SUBJECT_COLORS]
                  }}
                ></div>
              </div>
              
              {/* Difficulty breakdown for this subject */}
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="text-center p-2 bg-emerald-50 rounded">
                  <p className="font-semibold text-emerald-700">Easy</p>
                  <p className="text-emerald-600">
                    {subject.difficulty.easy.correct}/{subject.difficulty.easy.total}
                  </p>
                </div>
                <div className="text-center p-2 bg-amber-50 rounded">
                  <p className="font-semibold text-amber-700">Moderate</p>
                  <p className="text-amber-600">
                    {subject.difficulty.moderate.correct}/{subject.difficulty.moderate.total}
                  </p>
                </div>
                <div className="text-center p-2 bg-red-50 rounded">
                  <p className="font-semibold text-red-700">Hard</p>
                  <p className="text-red-600">
                    {subject.difficulty.hard.correct}/{subject.difficulty.hard.total}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-blue-600" />
          Performance Insights
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-800 mb-2">Strengths</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              {result.subjects
                .filter(s => s.percentage >= 70)
                .map((subject, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    Strong performance in {subject.subject} ({subject.percentage}%)
                  </li>
                ))}
              {result.difficulty.easy.correct / result.difficulty.easy.total >= 0.8 && (
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  Excellent handling of easy questions
                </li>
              )}
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-800 mb-2">Areas for Improvement</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              {result.subjects
                .filter(s => s.percentage < 60)
                .map((subject, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    Focus more on {subject.subject} concepts
                  </li>
                ))}
              {result.difficulty.hard.correct / result.difficulty.hard.total < 0.5 && (
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  Practice more challenging questions
                </li>
              )}
              {result.timeSpent / result.totalTime > 0.9 && (
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  Work on time management skills
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsChart;