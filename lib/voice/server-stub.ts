/**
 * Paid speech-to-text providers are not implemented yet.
 *
 * Before launch, choose a provider (Deepgram, OpenAI, AssemblyAI, or similar)
 * and replace this stub. A server provider should:
 * 1. Accept short audio clips from the capture screen
 * 2. Keep API keys on the server only
 * 3. Return plain transcript text
 *
 * Until then the site uses the browser provider in lib/voice/browser.ts.
 * VOICE_PROVIDER / NEXT_PUBLIC_VOICE_PROVIDER should stay "browser".
 */
export const SERVER_VOICE_PROVIDER_STUB = {
  id: 'server-stub',
  implemented: false,
}
