import {
  VOICE_DENIED_MESSAGE,
  VOICE_FAILED_MESSAGE,
  VOICE_UNSUPPORTED_MESSAGE,
  type VoiceProvider,
  type VoiceStartHandlers,
} from './types'

type BrowserSpeechRecognition = {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: BrowserSpeechEvent) => void) | null
  onerror: ((event: { error?: string }) => void) | null
  onend: (() => void) | null
}

type BrowserSpeechEvent = {
  resultIndex: number
  results: ArrayLike<{
    isFinal: boolean
    0: { transcript: string }
  }>
}

function recognitionCtor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === 'undefined') return null
  const speechWindow = window as Window & {
    SpeechRecognition?: new () => BrowserSpeechRecognition
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition
  }
  return speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition || null
}

export const browserVoiceProvider: VoiceProvider = {
  id: 'browser',
  isSupported() {
    return Boolean(recognitionCtor())
  },
  async start(handlers: VoiceStartHandlers) {
    const Ctor = recognitionCtor()
    if (!Ctor) {
      handlers.onError('unsupported', VOICE_UNSUPPORTED_MESSAGE)
      throw new Error(VOICE_UNSUPPORTED_MESSAGE)
    }

    const recognition = new Ctor()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    let stopped = false
    let finalText = ''

    recognition.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0]?.transcript ?? ''
        if (event.results[i].isFinal) finalText = `${finalText} ${piece}`.trim()
        else interim = `${interim} ${piece}`.trim()
      }
      handlers.onTranscript(`${finalText} ${interim}`.trim(), !interim)
    }

    recognition.onerror = (event) => {
      const error = event.error || ''
      if (error === 'not-allowed' || error === 'service-not-allowed') {
        handlers.onError('denied', VOICE_DENIED_MESSAGE)
        stopped = true
        return
      }
      if (error === 'aborted' || error === 'no-speech') return
      handlers.onError('failed', VOICE_FAILED_MESSAGE)
    }

    recognition.onend = () => {
      if (!stopped) {
        try {
          recognition.start()
          return
        } catch {
          // The browser ended the session and would not restart.
        }
      }
      handlers.onEnd()
    }

    try {
      recognition.start()
    } catch {
      handlers.onError('failed', VOICE_FAILED_MESSAGE)
      throw new Error(VOICE_FAILED_MESSAGE)
    }

    return {
      stop() {
        stopped = true
        try {
          recognition.stop()
        } catch {
          recognition.abort()
        }
      },
    }
  },
}
