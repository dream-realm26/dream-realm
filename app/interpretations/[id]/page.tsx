import { permanentRedirect } from 'next/navigation'
import { dreamMappingPath } from '@/lib/site-copy'

export default function InterpretationDetailRedirect({ params }: { params: { id: string } }) {
  permanentRedirect(dreamMappingPath(params.id))
}
