export function canSpeak(): boolean {
  return typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined'
}

export function speakText(text: string) {
  if (!canSpeak() || !text.trim()) {
    return
  }

  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.92
  window.speechSynthesis.speak(utterance)
}

export function speakPassage(
  text: string,
  onWord?: (wordIndex: number) => void,
  onDone?: () => void,
) {
  if (!canSpeak() || !text.trim()) {
    onDone?.()
    return
  }

  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.88

  const words = text.split(/\s+/).filter(Boolean)
  let fallbackTimer = 0
  let usedBoundary = false

  utterance.onboundary = (event) => {
    if (event.name && event.name !== 'word') {
      return
    }
    usedBoundary = true
    const spoken = text.slice(0, event.charIndex)
    const index = spoken.trim() ? spoken.trim().split(/\s+/).length : 0
    onWord?.(Math.min(index, Math.max(words.length - 1, 0)))
  }

  utterance.onend = () => {
    window.clearTimeout(fallbackTimer)
    onWord?.(Math.max(words.length - 1, 0))
    onDone?.()
  }

  utterance.onerror = () => {
    window.clearTimeout(fallbackTimer)
    onDone?.()
  }

  window.speechSynthesis.speak(utterance)

  fallbackTimer = window.setTimeout(() => {
    if (usedBoundary) {
      return
    }
    let index = 0
    const step = () => {
      onWord?.(index)
      index += 1
      if (index < words.length) {
        fallbackTimer = window.setTimeout(step, 420)
      }
    }
    step()
  }, 180)
}

export function stopSpeaking() {
  if (!canSpeak()) {
    return
  }

  window.speechSynthesis.cancel()
}
