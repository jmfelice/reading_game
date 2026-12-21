type HomeButtonProps = {
  onHome: () => void
  label?: string
}

export function HomeButton({ onHome, label = 'Home' }: HomeButtonProps) {
  return (
    <button
      className="chrome-round-button home-button"
      type="button"
      data-testid="chrome-home"
      aria-label={label}
      onClick={onHome}
    >
      <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true" focusable="false">
        <path d="M5 15.5 16 6l11 9.5" fill="none" stroke="#fff8ea" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M9 14.5V26h14V14.5" fill="#fff8ea" />
        <rect x="14" y="18" width="4" height="8" fill="#1c5e68" />
      </svg>
    </button>
  )
}
