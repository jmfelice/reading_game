type SpeakerButtonProps = {
  onSpeak: () => void
  label?: string
}

export function SpeakerButton({ onSpeak, label = 'Read aloud' }: SpeakerButtonProps) {
  return (
    <button
      className="chrome-round-button speaker-button"
      type="button"
      data-testid="chrome-speaker"
      aria-label={label}
      onClick={onSpeak}
    >
      <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true" focusable="false">
        <path d="M6 12h5l7-6v20l-7-6H6z" fill="#1c5e68" />
        <path d="M21 11c2.2 1.8 2.2 8.2 0 10" fill="none" stroke="#1c5e68" strokeWidth="2" strokeLinecap="round" />
        <path d="M24.5 8c3.6 3 3.6 13 0 16" fill="none" stroke="#1c5e68" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  )
}
