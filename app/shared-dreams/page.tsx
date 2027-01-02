import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { SharedDreamsLive } from '@/components/owner/SharedDreamsLive'
import { listApprovedTestimonies } from '@/lib/store'
import { toPublicTestimony } from '@/lib/testimonies'

export const revalidate = 60

const cachedApprovedStories = unstable_cache(
  async () => (await listApprovedTestimonies()).map(toPublicTestimony),
  ['shared-dreams-public-list'],
  { revalidate: 60 },
)

export const metadata: Metadata = {
  title: 'Shared Dreams — Dream Realm',
  description: 'Personal dreams shared by Dream Realm members, after review.',
  openGraph: {
    title: 'Shared Dreams — Dream Realm',
    description: 'Personal dreams shared by Dream Realm members, after review.',
  },
  twitter: {
    title: 'Shared Dreams — Dream Realm',
    description: 'Personal dreams shared by Dream Realm members, after review.',
  },
}

export default async function SharedDreamsPage() {
  const stories = await cachedApprovedStories()
  return <SharedDreamsLive stories={stories} />
}
