import { useEffect, useState } from 'react'
import {
  getSpeechSettings,
  setCaptionsEnabled,
  setMuted,
  subscribeCaptions,
  subscribeSpeechSettings,
  type SpeechSettings,
} from './speech.ts'

export function AccessibilityBar() {
  const [settings, setSettings] = useState<SpeechSettings>(() => getSpeechSettings())
  const [caption, setCaption] = useState('')

  useEffect(() => subscribeSpeechSettings(setSettings), [])
  useEffect(() => subscribeCaptions(setCaption), [])

  return (
    <div className="a11y-dock">
      <div className="a11y-bar" data-testid="accessibility-bar">
        <button
          className="secondary"
          type="button"
          data-testid="toggle-mute"
          aria-pressed={settings.muted}
          onClick={() => setMuted(!settings.muted)}
        >
          {settings.muted ? 'Unmute' : 'Mute'}
        </button>
        <button
          className="secondary"
          type="button"
          data-testid="toggle-captions"
          aria-pressed={settings.captionsOn}
          onClick={() => setCaptionsEnabled(!settings.captionsOn)}
        >
          {settings.captionsOn ? 'Captions on' : 'Captions off'}
        </button>
      </div>
      {settings.captionsOn ? (
        <p
          className="caption-bar"
          data-testid="caption-bar"
          role="status"
          aria-live="polite"
        >
          {caption || 'Captions appear here when the game reads aloud.'}
        </p>
      ) : (
        <p className="caption-bar caption-off" data-testid="caption-bar-off">
          Captions are off.
        </p>
      )}
    </div>
  )
}
