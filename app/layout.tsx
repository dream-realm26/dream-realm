import './globals.css'
import './owner.css'
import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { PageViewBeacon } from '@/components/owner/PageViewBeacon'
import { Providers } from '@/components/owner/Providers'
import { Cormorant_Garamond } from 'next/font/google'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
})

const siteUrl = 'https://www.dream-realm.com'
const siteTitle = 'Dream Realm — Biblical Dream Mapping'
const siteDescription = 'An AI-Powered Biblical Dream Mapping Platform.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  applicationName: 'Dream Realm',
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: 'Dream Realm',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
  },
}

export const viewport: Viewport = {
  themeColor: '#070707',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${cormorant.variable} bg-background`}>
      <body>
        <Providers>{children}</Providers>
        <PageViewBeacon />
        <Analytics />
      </body>
    </html>
  )
}
