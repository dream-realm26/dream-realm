import { permanentRedirect } from 'next/navigation'
import { dreamMappingPath } from '@/lib/site-copy'

export default async function InterpretationDetailRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  permanentRedirect(dreamMappingPath(id))
}
