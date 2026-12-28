import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dream Realm — Biblical Dream Interpretation',
  description: 'An AI-Powered Biblical Dream Interpretation Platform.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
