import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { TestProvider } from './contexts/TestContext'

const inter = Inter({ 
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-inter'
})

// Fix for metadataBase warning
export const metadata: Metadata = {
  metadataBase: new URL('https://mdcat-past-papers.vercel.app'),
  title: {
    default: 'MDCAT Past Papers Generator - AI-Powered Practice Tests',
    template: '%s | MDCAT Past Papers Generator'
  },
  description: 'AI-powered MDCAT past papers generator for Pakistan medical college admissions. Practice with authentic questions following PM&DC 2025 syllabus from UHS, KMU, DUHS, BUMHS, NUMS.',
  keywords: [
    'MDCAT',
    'Pakistan medical test',
    'UHS',
    'KMU',
    'DUHS',
    'BUMHS',
    'NUMS',
    'medical college admission',
    'past papers',
    'practice test',
    'Biology',
    'Chemistry',
    'Physics',
    'PM&DC 2025'
  ],
  authors: [{ name: 'MDCAT Prep Team' }],
  creator: 'MDCAT Past Papers Generator',
  publisher: 'MDCAT Prep Platform',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: 'https://mdcat-past-papers.vercel.app',
    siteName: 'MDCAT Past Papers Generator',
    title: 'MDCAT Past Papers Generator - AI-Powered Practice Tests',
    description: 'AI-powered MDCAT past papers generator for Pakistan medical college admissions. Practice with authentic questions following PM&DC 2025 syllabus.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'MDCAT Past Papers Generator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MDCAT Past Papers Generator - AI-Powered Practice Tests',
    description: 'AI-powered MDCAT past papers generator for Pakistan medical college admissions. Practice with authentic questions following PM&DC 2025 syllabus.',
    images: ['/og-image.jpg'],
  },
  alternates: {
    canonical: 'https://mdcat-past-papers.vercel.app',
  },
}

// Separate viewport export to fix the warning
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#3b82f6' },
    { media: '(prefers-color-scheme: dark)', color: '#1e40af' },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <TestProvider>
          <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
            {children}
          </div>
        </TestProvider>
      </body>
    </html>
  )
}