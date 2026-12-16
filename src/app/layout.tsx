import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Providers } from '@/components/providers'
import { ErrorBoundary } from '@/components/error-boundary'
import { PerformanceMonitor } from '@/components/performance-monitor'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'FindWorkAI — Business opportunity workspace',
  description: 'Review business opportunities, build a shortlist, and prepare thoughtful introductions.',
  keywords: 'lead generation, business discovery, AI, sales automation, FindWorkAI',
  authors: [{ name: 'Pheelymon', url: 'https://www.instagram.com/pheelymon.oftan' }],
  creator: 'Pheelymon',
  publisher: 'FindWorkAI',
  robots: 'index, follow',
  openGraph: {
    title: 'FindWorkAI — Business opportunity workspace',
    description: 'Bring your business research and next steps together.',
    siteName: 'FindWorkAI',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'FindWorkAI',
    description: 'A focused workspace for business research and introductions.',
    creator: '@pheelymon',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <ErrorBoundary>
          <Providers>
            <PerformanceMonitor />
            {children}
          </Providers>
        </ErrorBoundary>
      </body>
    </html>
  )
}
