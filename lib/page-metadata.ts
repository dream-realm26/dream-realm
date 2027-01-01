import type { Metadata } from 'next'

export function pageMetadata(title: string, description: string): Metadata {
  const fullTitle = `${title} — Dream Realm`
  return {
    title: fullTitle,
    description,
    openGraph: {
      title: fullTitle,
      description,
    },
    twitter: {
      title: fullTitle,
      description,
    },
  }
}
