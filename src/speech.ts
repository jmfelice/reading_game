const MUTED_KEY = 'lantern-isles.speechMuted'
const CAPTIONS_KEY = 'lantern-isles.captionsOn'

export type SpeechSettings = {
  muted: boolean
  captionsOn: boolean
}

type CaptionListener = (caption: string) => void
type SettingsListener = (settings: SpeechSettings) => void

let muted = false
let captionsOn = true
let currentCaption = ''
let lastSpoken = ''
let settingsLoaded = false
let silentTimer = 0
let passageRun = 0
const captionListeners = new Set<CaptionListener>()
const settingsListeners = new Set<SettingsListener>()

function canUseStorage(): boolean {
  return typeof localStorage !== 'undefined'
}

function readFlag(key: string, fallback: boolean): boolean {
  if (!canUseStorage()) {
    return fallback
  }

  try {
    const raw = localStorage.getItem(key)
    if (raw === '1') {
      return true
    }
    if (raw === '0') {
      return false
    }
    return fallback
  } catch {
    return fallback
  }
}

function writeFlag(key: string, value: boolean) {
  if (!canUseStorage()) {
    return
  }

  try {
    localStorage.setItem(key, value ? '1' : '0')
  } catch {
    // Keep the in-memory setting if the browser blocks storage.
  }
}

function loadSettings() {
  if (settingsLoaded) {
    return
  }

  muted = readFlag(MUTED_KEY, false)
  captionsOn = readFlag(CAPTIONS_KEY, true)
  settingsLoaded = true
}

function currentSettings(): SpeechSettings {
  loadSettings()
  return { muted, captionsOn }
}

function notifySettings() {
  const settings = currentSettings()
  for (const listener of settingsListeners) {
    listener(settings)
  }
}

function notifyCaption() {
  const text = captionsOn ? currentCaption : ''
  for (const listener of captionListeners) {
    listener(text)
  }
}

function showCaption(text: string) {
  loadSettings()
  currentCaption = text.trim()
  if (currentCaption) {
    lastSpoken = currentCaption
  }
  notifyCaption()
}

function clearSilentTimer() {
  if (!silentTimer) {
    return
  }

  if (typeof window !== 'undefined') {
    window.clearTimeout(silentTimer)
  }
  silentTimer = 0
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined'
}

export function getSpeechSettings(): SpeechSettings {
  return currentSettings()
}

export function isMuted(): boolean {
  loadSettings()
  return muted
}

export function captionsEnabled(): boolean {
  loadSettings()
  return captionsOn
}

export function setMuted(next: boolean) {
  loadSettings()
  muted = next
  writeFlag(MUTED_KEY, muted)
  if (muted) {
    passageRun += 1
    clearSilentTimer()
    if (canSpeak()) {
      window.speechSynthesis.cancel()
    }
  }
  notifySettings()
}

export function setCaptionsEnabled(next: boolean) {
  loadSettings()
  captionsOn = next
  writeFlag(CAPTIONS_KEY, captionsOn)
  notifySettings()
  notifyCaption()
}

export function subscribeCaptions(listener: CaptionListener): () => void {
  loadSettings()
  captionListeners.add(listener)
  listener(captionsOn ? currentCaption : '')
  return () => {
    captionListeners.delete(listener)
  }
}

export function subscribeSpeechSettings(listener: SettingsListener): () => void {
  listener(currentSettings())
  settingsListeners.add(listener)
  return () => {
    settingsListeners.delete(listener)
  }
}

function speakWithVoice(text: string, rate: number, hooks?: {
  onboundary?: (event: SpeechSynthesisEvent) => void
  onend?: () => void
  onerror?: () => void
}) {
  if (!canSpeak()) {
    return false
  }

  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = rate
  if (hooks?.onboundary) {
    utterance.onboundary = hooks.onboundary
  }
  if (hooks?.onend) {
    utterance.onend = hooks.onend
  }
  if (hooks?.onerror) {
    utterance.onerror = hooks.onerror
  }
  window.speechSynthesis.speak(utterance)
  return true
}

function playWordSteps(
  words: string[],
  onWord?: (wordIndex: number) => void,
  onDone?: () => void,
) {
  if (words.length === 0) {
    onDone?.()
    return
  }

  let index = 0
  const step = () => {
    onWord?.(index)
    index += 1
    if (index < words.length) {
      silentTimer = window.setTimeout(step, 420)
      return
    }
    silentTimer = 0
    onDone?.()
  }
  step()
}

export function speakText(text: string, caption = text) {
  const spoken = text.trim()
  if (!spoken) {
    return
  }

  showCaption(caption.trim() || spoken)
  loadSettings()
  clearSilentTimer()

  if (muted) {
    if (canSpeak()) {
      window.speechSynthesis.cancel()
    }
    return
  }

  speakWithVoice(spoken, 0.92)
}

export function speakPassage(
  text: string,
  onWord?: (wordIndex: number) => void,
  onDone?: () => void,
) {
  const spoken = text.trim()
  if (!spoken) {
    onDone?.()
    return
  }

  showCaption(spoken)
  loadSettings()
  clearSilentTimer()
  passageRun += 1
  const run = passageRun

  const words = spoken.split(/\s+/).filter(Boolean)
  const stepIfCurrent = (wordIndex: number) => {
    if (run === passageRun) {
      onWord?.(wordIndex)
    }
  }
  const doneIfCurrent = () => {
    if (run === passageRun) {
      onDone?.()
    }
  }

  if (muted || !canSpeak()) {
    playWordSteps(words, stepIfCurrent, doneIfCurrent)
    return
  }

  let usedBoundary = false

  const started = speakWithVoice(spoken, 0.88, {
    onboundary: (event) => {
      if (run !== passageRun) {
        return
      }
      if (event.name && event.name !== 'word') {
        return
      }
      usedBoundary = true
      const heard = spoken.slice(0, event.charIndex)
      const index = heard.trim() ? heard.trim().split(/\s+/).length : 0
      stepIfCurrent(Math.min(index, Math.max(words.length - 1, 0)))
    },
    onend: () => {
      if (run !== passageRun) {
        return
      }
      clearSilentTimer()
      stepIfCurrent(Math.max(words.length - 1, 0))
      doneIfCurrent()
    },
    onerror: () => {
      if (run !== passageRun) {
        return
      }
      clearSilentTimer()
      playWordSteps(words, stepIfCurrent, doneIfCurrent)
    },
  })

  if (!started) {
    playWordSteps(words, stepIfCurrent, doneIfCurrent)
    return
  }

  silentTimer = window.setTimeout(() => {
    if (run !== passageRun || usedBoundary) {
      if (run === passageRun) {
        silentTimer = 0
      }
      return
    }
    playWordSteps(words, stepIfCurrent, doneIfCurrent)
  }, 180)
}

export function clearCaption() {
  currentCaption = ''
  notifyCaption()
}

export function lastSpokenText(): string {
  return lastSpoken
}

export function replayLastSpoken(fallback = 'Lantern Isles') {
  speakText(lastSpoken || fallback)
}

export function stopSpeaking() {
  passageRun += 1
  clearSilentTimer()
  if (canSpeak()) {
    window.speechSynthesis.cancel()
  }
  clearCaption()
}
