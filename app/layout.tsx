import './globals.css'
import './owner.css'
import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond } from 'next/font/google'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
})

export const metadata: Metadata = {
  title: 'Dream Realm — Biblical Dream Interpretation',
  description: 'An AI-Powered Biblical Dream Interpretation Platform.',
}

export const viewport: Viewport = {
  themeColor: '#06080e',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${cormorant.variable} bg-background`}>
      <body>{children}</body>
    </html>
  )
}
