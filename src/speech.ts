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

export function stopSpeaking() {
  if (!canSpeak()) {
    return
  }

  window.speechSynthesis.cancel()
}
