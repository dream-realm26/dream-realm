import { emailFromAddress } from './password-reset'

export async function emailDreamImage(input: {
  to: string
  imageDataUrl: string
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey || !input.to) return false
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(input.imageDataUrl)
  if (!match) return false
  const mediaType = match[1]
  const content = match[2]
  const extension = mediaType.includes('jpeg') ? 'jpg' : 'png'
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: emailFromAddress(),
        to: [input.to],
        subject: 'Your Dream Image',
        text: 'Your Dream Image is attached. Dream Realm does not store this image.',
        attachments: [{ filename: `dream-image.${extension}`, content }],
      }),
    })
    const { logEmailSend } = await import('./email-log')
    await logEmailSend({ type: 'dream-image', success: response.ok, recipient: input.to })
    return response.ok
  } catch {
    const { logEmailSend } = await import('./email-log')
    await logEmailSend({ type: 'dream-image', success: false, recipient: input.to })
    return false
  }
}
