type PipWelcomeProps = {
  caption?: string
}

export function PipWelcome({ caption = 'Pip is waiting by the water.' }: PipWelcomeProps) {
  return (
    <figure className="pip-welcome">
      <svg viewBox="0 0 320 280" role="img" aria-label="Pip the fox holding a lantern">
        <defs>
          <linearGradient id="pip-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8c9a4" />
            <stop offset="48%" stopColor="#f0a57e" />
            <stop offset="100%" stopColor="#8ec4bc" />
          </linearGradient>
          <linearGradient id="pip-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4eaaa8" />
            <stop offset="100%" stopColor="#1c5e68" />
          </linearGradient>
          <linearGradient id="pip-fur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0a05a" />
            <stop offset="100%" stopColor="#d56b32" />
          </linearGradient>
          <linearGradient id="pip-glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff6d2" />
            <stop offset="100%" stopColor="#f0c14d" />
          </linearGradient>
        </defs>
        <rect width="320" height="280" rx="24" fill="url(#pip-sky)" />
        <circle cx="246" cy="62" r="28" fill="#ffe7a8" />
        <circle cx="246" cy="62" r="18" fill="#fff4cc" />
        <ellipse cx="78" cy="188" rx="92" ry="30" fill="#d8b089" />
        <ellipse cx="248" cy="196" rx="70" ry="24" fill="#c9a07a" />
        <path d="M18 168c18-28 46-34 62-18 8-22 38-28 54-8 10-16 34-14 42 4 16-8 34 4 30 22H18z" fill="#6f9a62" />
        <rect y="196" width="320" height="84" fill="url(#pip-water)" />
        <path d="M0 204c46 12 92-10 138 2s96 10 182-6v80H0z" fill="#2f8f96" opacity="0.55" />
        <ellipse cx="148" cy="214" rx="62" ry="12" fill="rgba(28, 63, 70, 0.2)" />

        <path d="M78 168c-28 8-46 34-28 52 22-10 34-28 40-46z" fill="#f4efe4" />
        <path d="M86 154c-34 18-48 52-22 70 18-22 28-42 34-62" fill="url(#pip-fur)" />
        <ellipse cx="150" cy="168" rx="48" ry="40" fill="url(#pip-fur)" />
        <ellipse cx="150" cy="184" rx="28" ry="22" fill="#f7e4c8" />
        <path d="M118 126 L104 78 L138 116 Z" fill="#d56b32" />
        <path d="M182 126 L198 78 L164 116 Z" fill="#d56b32" />
        <path d="M122 122 L114 92 L136 116 Z" fill="#f3c3a4" />
        <path d="M178 122 L188 92 L166 116 Z" fill="#f3c3a4" />
        <ellipse cx="150" cy="132" rx="46" ry="36" fill="url(#pip-fur)" />
        <ellipse cx="150" cy="146" rx="26" ry="18" fill="#f7e4c8" />
        <ellipse cx="150" cy="140" rx="8" ry="6" fill="#5a3020" />
        <circle cx="132" cy="128" r="4.4" fill="#243b46" />
        <circle cx="168" cy="128" r="4.4" fill="#243b46" />
        <circle cx="133.4" cy="126.6" r="1.4" fill="#fff8ea" />
        <circle cx="169.4" cy="126.6" r="1.4" fill="#fff8ea" />
        <path d="M118 150c10 16 54 16 64 0" fill="#2f8f96" />
        <path d="M168 162c22 4 34 22 24 40-20-6-30-20-28-38z" fill="#2a7f86" />

        <path d="M188 168c8-4 16 2 14 12" fill="none" stroke="#d56b32" strokeWidth="10" strokeLinecap="round" />
        <rect x="198" y="150" width="28" height="36" rx="8" fill="#d8892c" />
        <rect x="204" y="156" width="16" height="22" rx="4" fill="url(#pip-glow)" />
        <path d="M196 148h32l-3 8h-26z" fill="#c9842a" />
        <rect x="208" y="142" width="8" height="7" rx="2" fill="#f0c14d" />
        <path d="M200 186h24l-3 10h-18z" fill="#b56e22" />
        <ellipse cx="212" cy="168" rx="18" ry="16" fill="#ffe7a8" opacity="0.28" />

        <ellipse cx="128" cy="214" rx="16" ry="8" fill="#c45a2a" />
        <ellipse cx="168" cy="214" rx="16" ry="8" fill="#c45a2a" />
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
