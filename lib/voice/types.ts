export type VoiceErrorCode = 'unsupported' | 'denied' | 'failed'

export type VoiceStartHandlers = {
  onTranscript: (text: string, isFinal: boolean) => void
  onError: (code: VoiceErrorCode, message: string) => void
  onEnd: () => void
}

export type VoiceSession = {
  stop: () => void
}

export type VoiceProvider = {
  id: string
  isSupported: () => boolean
  start: (handlers: VoiceStartHandlers) => Promise<VoiceSession>
}

export const VOICE_UNSUPPORTED_MESSAGE =
  'Voice capture is not available in this browser. You can still type your dream.'

export const VOICE_DENIED_MESSAGE =
  'Microphone access was blocked. Allow the microphone in your browser settings, or type instead.'

export const VOICE_FAILED_MESSAGE =
  'Voice capture could not start just now. Please try again, or type instead.'
