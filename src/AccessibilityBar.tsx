import { useEffect, useState } from 'react'
import {
  getSpeechSettings,
  setCaptionsEnabled,
  setMuted,
  subscribeCaptions,
  subscribeSpeechSettings,
  type SpeechSettings,
} from './speech.ts'

type AccessibilityBarProps = {
  compact?: boolean
}

export function CaptionStrip() {
  const [settings, setSettings] = useState<SpeechSettings>(() => getSpeechSettings())
  const [caption, setCaption] = useState('')

  useEffect(() => subscribeSpeechSettings(setSettings), [])
  useEffect(() => subscribeCaptions(setCaption), [])

  if (!settings.captionsOn || !caption) {
    return (
      <p className="caption-live" data-testid="caption-live" aria-live="polite">
        {settings.captionsOn ? caption : ''}
      </p>
    )
  }

  return (
    <p
      className="caption-bar"
      data-testid="caption-bar"
      role="status"
      aria-live="polite"
    >
      {caption}
    </p>
  )
}

export function AccessibilityBar({ compact = false }: AccessibilityBarProps) {
  const [settings, setSettings] = useState<SpeechSettings>(() => getSpeechSettings())

  useEffect(() => subscribeSpeechSettings(setSettings), [])

  return (
    <div className={compact ? 'a11y-dock compact' : 'a11y-dock'}>
      <div className="a11y-bar" data-testid="accessibility-bar">
        <button
          className="a11y-toggle"
          type="button"
          data-testid="toggle-mute"
          aria-pressed={settings.muted}
          onClick={() => setMuted(!settings.muted)}
        >
          {settings.muted ? 'Unmute' : 'Mute'}
        </button>
        <button
          className="a11y-toggle"
          type="button"
          data-testid="toggle-captions"
          aria-pressed={settings.captionsOn}
          onClick={() => setCaptionsEnabled(!settings.captionsOn)}
        >
          {settings.captionsOn ? 'Captions on' : 'Captions off'}
        </button>
      </div>
      {compact ? null : <CaptionStrip />}
    </div>
  )
}
