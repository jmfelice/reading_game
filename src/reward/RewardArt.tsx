export function RewardScene() {
  return (
    <svg className="reward-scene" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="reward-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8ec9d6" />
          <stop offset="28%" stopColor="#f4c7a4" />
          <stop offset="52%" stopColor="#f0b48c" />
          <stop offset="74%" stopColor="#7eb8b4" />
          <stop offset="100%" stopColor="#2f8f96" />
        </linearGradient>
        <radialGradient id="reward-sun" cx="50%" cy="16%" r="46%">
          <stop offset="0%" stopColor="#fff8d8" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#ffe7a8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ffe7a8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cliff-left" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d8c39a" />
          <stop offset="100%" stopColor="#b7a07a" />
        </linearGradient>
        <linearGradient id="cliff-right" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cbb892" />
          <stop offset="100%" stopColor="#9f8b68" />
        </linearGradient>
      </defs>
      <rect width="1200" height="760" fill="url(#reward-sky)" />
      <ellipse cx="600" cy="90" rx="340" ry="180" fill="url(#reward-sun)" />
      <ellipse cx="180" cy="70" rx="90" ry="28" fill="#fff8ea" opacity="0.55" />
      <ellipse cx="980" cy="58" rx="110" ry="30" fill="#fff8ea" opacity="0.5" />
      <path d="M0 268c70-46 128-18 196-52 48-24 86 12 138-6 78-28 96 20 162 8 46-8 78-34 132-18 44 12 74 32 128 12 54-20 96 10 148 2 58-10 96-34 148-12 40 16 86 6 148 28v86H0z" fill="#cbb892" opacity="0.7" />
      <path d="M0 318c86-34 148 8 226-10 72-16 112 20 184 6 84-18 124 22 198 8 94-18 146 18 220 6 86-14 146 20 218 4 76-16 114 12 154-2v430H0z" fill="#4aa3a6" />
      <path d="M0 372c104-22 168 18 258 6 84-12 136 20 220 8 96-16 146 18 230 6 94-16 156 16 240 4 86-12 164 18 252-4v368H0z" fill="#2f8f96" />
      <path d="M0 268c28-86 86-128 148-78 18-62 78-92 128-36 16-48 62-62 102-18 8 36-8 78-18 132H0z" fill="url(#cliff-left)" />
      <path d="M18 250c22-18 48-8 62 10" fill="none" stroke="#8fbc6a" strokeWidth="10" opacity="0.7" />
      <path d="M70 220c18-28 46-22 58 4" fill="none" stroke="#7aaa58" strokeWidth="8" opacity="0.65" />
      <path d="M820 292c26-78 88-118 146-62 22-58 78-78 128-28 18-36 58-42 106-8v150H820z" fill="url(#cliff-right)" />
      <path d="M978 150 l22-86 22 86z" fill="#f7f1e4" />
      <rect x="986" y="150" width="28" height="58" fill="#efe6d2" />
      <path d="M976 150h48l-8 12h-32z" fill="#c9842a" />
      <rect x="994" y="128" width="12" height="22" rx="3" fill="#ffe7a8" />
      <circle cx="1000" cy="138" r="10" fill="#fff4c8" opacity="0.85" />
      <path d="M930 210c18-8 28 6 22 18" fill="#6aaa4a" />
      <path d="M1048 206c16-10 30 4 22 16" fill="#6aaa4a" />
      <ellipse cx="120" cy="700" rx="80" ry="24" fill="#6f9a4a" opacity="0.45" />
      <ellipse cx="1080" cy="710" rx="100" ry="26" fill="#6f9a4a" opacity="0.42" />
    </svg>
  )
}

export function ConfettiBurst() {
  const bits = [
    { x: 40, y: 30, c: '#f0c14d', r: 18 },
    { x: 90, y: 18, c: '#e07a62', r: -12 },
    { x: 150, y: 36, c: '#5eb0d4', r: 24 },
    { x: 210, y: 14, c: '#f4d36a', r: -20 },
    { x: 270, y: 40, c: '#7fbe58', r: 8 },
    { x: 330, y: 20, c: '#e08a4a', r: 16 },
    { x: 390, y: 34, c: '#d9899a', r: -8 },
    { x: 450, y: 16, c: '#6bb8d0', r: 22 },
    { x: 70, y: 78, c: '#ffe7a8', r: 30 },
    { x: 180, y: 86, c: '#f0c14d', r: -16 },
    { x: 300, y: 74, c: '#e07a62', r: 12 },
    { x: 420, y: 82, c: '#5eb0d4', r: -24 },
  ]

  return (
    <svg className="reward-confetti" viewBox="0 0 500 120" aria-hidden="true">
      {bits.map((bit, index) => (
        <rect
          key={index}
          x={bit.x}
          y={bit.y}
          width="10"
          height="14"
          rx="2"
          fill={bit.c}
          transform={`rotate(${bit.r} ${bit.x + 5} ${bit.y + 7})`}
        />
      ))}
      <path d="M20 70c40-30 70 10 110-8" fill="none" stroke="#f0c14d" strokeWidth="6" strokeLinecap="round" />
      <path d="M370 62c40 18 70-16 110 6" fill="none" stroke="#e0b15a" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

export function GlowingLantern() {
  return (
    <svg className="reward-lantern" viewBox="0 0 240 280" width="188" height="220" aria-hidden="true">
      <defs>
        <radialGradient id="lantern-burst" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#fffdf2" />
          <stop offset="40%" stopColor="#ffe08a" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffe08a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="140" r="108" fill="url(#lantern-burst)" />
      {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336].map((angle) => (
        <rect
          key={angle}
          x="116"
          y="16"
          width="8"
          height="48"
          rx="4"
          fill="#ffe7a8"
          opacity="0.85"
          transform={`rotate(${angle} 120 140)`}
        />
      ))}
      <path d="M92 52h56l10 18H82z" fill="#c9842a" />
      <rect x="106" y="34" width="28" height="18" rx="7" fill="#e0a23a" />
      <path d="M120 16v20" stroke="#8a5a18" strokeWidth="5" strokeLinecap="round" />
      <circle cx="120" cy="14" r="6" fill="none" stroke="#8a5a18" strokeWidth="4" />
      <rect x="76" y="70" width="88" height="128" rx="20" fill="#d8892c" />
      <rect x="90" y="86" width="60" height="96" rx="14" fill="#ffe7a0" />
      <ellipse cx="120" cy="132" rx="18" ry="32" fill="#fffdf2" />
      <path d="M84 198h72l-10 26H94z" fill="#b56e22" />
      <rect x="100" y="222" width="40" height="14" rx="4" fill="#8a5418" />
    </svg>
  )
}

export function IslesLogo() {
  return (
    <div className="reward-logo" aria-label="Lantern Isles">
      <svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
        <path d="M24 10h16l3 6H21z" fill="#f0c14d" />
        <rect x="22" y="16" width="20" height="28" rx="6" fill="#d8892c" />
        <rect x="26" y="20" width="12" height="20" rx="3" fill="#ffe7a0" />
        <path d="M22 44h20l-3 8H25z" fill="#b56e22" />
      </svg>
      <strong>
        LANTERN
        <br />
        ISLES
      </strong>
    </div>
  )
}

export function SkillBookIcon() {
  return (
    <svg viewBox="0 0 72 72" width="64" height="64" aria-hidden="true">
      <circle cx="36" cy="36" r="34" fill="#e7f6ef" />
      <path d="M16 50c6-16 12-22 20-18" fill="none" stroke="#6aaa4a" strokeWidth="4" />
      <path d="M56 50c-6-16-12-22-20-18" fill="none" stroke="#6aaa4a" strokeWidth="4" />
      <path d="M20 24h14c5 0 8 3 8 8v22c-3-3-6-4-10-4H20z" fill="#fff8ea" stroke="#2f8f78" strokeWidth="2.2" />
      <path d="M52 24H38c-5 0-8 3-8 8v22c3-3 6-4 10-4h12z" fill="#fff8ea" stroke="#2f8f78" strokeWidth="2.2" />
      <path d="M26 34h8M38 34h8" stroke="#e0b15a" strokeWidth="2" />
    </svg>
  )
}

export function SkillStarIcon() {
  return (
    <svg viewBox="0 0 72 72" width="64" height="64" aria-hidden="true">
      <circle cx="36" cy="36" r="34" fill="#ffe9b0" />
      <path d="M36 12 l6.2 14.2 15.4 1.4-11.8 10 3.6 15L36 45.2 22.6 52.6l3.6-15-11.8-10 15.4-1.4z" fill="#f0c14d" stroke="#c9842a" strokeWidth="1.6" />
      <path d="M18 52c10-4 16-12 18-22" fill="none" stroke="#fff8d8" strokeWidth="2.4" />
      <circle cx="50" cy="22" r="2.2" fill="#fff8d8" />
      <circle cx="56" cy="30" r="1.6" fill="#fff8d8" />
    </svg>
  )
}

export function SkillChestIcon() {
  return (
    <svg viewBox="0 0 72 72" width="64" height="64" aria-hidden="true">
      <circle cx="36" cy="36" r="34" fill="#f8ddd0" />
      <rect x="16" y="32" width="40" height="24" rx="5" fill="#c9842a" />
      <path d="M16 36c0-12 40-12 40 0" fill="#e0a23a" />
      <rect x="32" y="38" width="8" height="9" rx="2" fill="#f0c14d" />
      <path d="M20 32h32" stroke="#8a5418" strokeWidth="2" />
    </svg>
  )
}

export function LockMark() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
      <rect x="7" y="14" width="18" height="14" rx="3" fill="#1c5e68" />
      <path d="M11 14V11a5 5 0 0 1 10 0v3" fill="none" stroke="#1c5e68" strokeWidth="2.4" />
      <circle cx="16" cy="21" r="2" fill="#fff8ea" />
    </svg>
  )
}

export function ClockMark() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#fff8ea" stroke="#1c5e68" strokeWidth="2.4" />
      <path d="M16 10v7l5 3" fill="none" stroke="#1c5e68" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function BookMark() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
      <path d="M6 8h9c3 0 5 2 5 5v13c-2-2-4-2-6-2H6z" fill="#e07a62" />
      <path d="M26 8h-9c-3 0-5 2-5 5v13c2-2 4-2 6-2h8z" fill="#c45a2a" />
    </svg>
  )
}

export function SproutMark() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
      <path d="M16 26V14" stroke="#3d8f58" strokeWidth="2.4" />
      <path d="M16 16c-8-2-10-10-4-12 2 6 4 8 4 12z" fill="#6aaa4a" />
      <path d="M16 18c8-2 10-10 4-12-2 6-4 8-4 12z" fill="#7fbe58" />
    </svg>
  )
}
