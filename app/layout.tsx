import './globals.css'
import type { Metadata, Viewport } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'

export const metadata: Metadata = {
  title: 'Dream Realm — Biblical Dream Interpretation',
  description:
    'Biblical dream interpretation with Hebrew and Greek word-based insights grounded in Scripture.',
}

export const viewport: Viewport = {
  themeColor: '#0a0e1a',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="bg-background">
      <body className="flex min-h-screen flex-col">
        <div className="sky" aria-hidden="true" />
        <div className="stars" aria-hidden="true" />
        <p className="px-4 pt-3 text-center text-base tracking-wide text-gold-light">
          Do not interpretations belong to God?{' '}
          <span className="whitespace-nowrap">— Genesis 40:8</span>
        </p>
        <SiteHeader />
        <div className="flex flex-1 flex-col">{children}</div>
        <SiteFooter />
      </body>
    </html>
  )
}
