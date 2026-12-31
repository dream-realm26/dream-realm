export async function savePdfFile(blob: Blob, filename: string): Promise<void> {
  const file = new File([blob], filename, { type: 'application/pdf' })
  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean
    share?: (data: ShareData) => Promise<void>
  }
  const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

  if (mobile && typeof nav.share === 'function') {
    const shareData: ShareData = { files: [file], title: filename }
    const canShareFiles = typeof nav.canShare === 'function' ? nav.canShare(shareData) : true
    if (canShareFiles) {
      try {
        await nav.share(shareData)
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()

  const iOS = /iPhone|iPad|iPod/i.test(navigator.userAgent)
  if (iOS) {
    window.open(url, '_blank', 'noopener')
  }

  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export async function loadMappingPdfFonts(): Promise<{
  regular: Uint8Array
  bold: Uint8Array
  hebrew: Uint8Array
}> {
  const [regular, bold, hebrew] = await Promise.all([
    fetchFont('/fonts/NotoSans-Regular.ttf'),
    fetchFont('/fonts/NotoSans-Bold.ttf'),
    fetchFont('/fonts/NotoSansHebrew-Regular.ttf'),
  ])
  return { regular, bold, hebrew }
}

async function fetchFont(path: string): Promise<Uint8Array> {
  const response = await fetch(path)
  if (!response.ok) throw new Error('Could not load the PDF fonts.')
  return new Uint8Array(await response.arrayBuffer())
}
