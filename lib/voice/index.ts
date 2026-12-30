import { browserVoiceProvider } from './browser'
import { SERVER_VOICE_PROVIDER_STUB } from './server-stub'
import type { VoiceProvider } from './types'

export type { VoiceErrorCode, VoiceProvider, VoiceSession, VoiceStartHandlers } from './types'
export {
  VOICE_DENIED_MESSAGE,
  VOICE_FAILED_MESSAGE,
  VOICE_UNSUPPORTED_MESSAGE,
} from './types'

export function selectedVoiceProviderId(): string {
  if (typeof process === 'undefined') return 'browser'
  return (
    process.env.NEXT_PUBLIC_VOICE_PROVIDER ||
    process.env.VOICE_PROVIDER ||
    'browser'
  )
    .trim()
    .toLowerCase()
}

export function getVoiceProvider(): VoiceProvider {
  const id = selectedVoiceProviderId()
  if (id === 'browser' || !id) return browserVoiceProvider

  // Paid providers are intentionally unimplemented. Fall back to the browser
  // so the dream form never breaks if VOICE_PROVIDER is set too early.
  void SERVER_VOICE_PROVIDER_STUB
  return browserVoiceProvider
}
