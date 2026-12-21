import type { AvatarId } from '../profile.ts'

type AvatarPortraitProps = {
  avatar: AvatarId
  size?: number
  title?: string
}

const BACKGROUNDS: Record<AvatarId, string> = {
  fox: '#f3c7a4',
  lantern: '#f6d7a0',
  shell: '#f4d2de',
  star: '#f6e3a8',
  boat: '#c9e4ea',
  owl: '#e4d3b8',
}

export function AvatarPortrait({ avatar, size = 56, title }: AvatarPortraitProps) {
  return (
    <svg
      className="avatar-portrait"
      viewBox="0 0 80 80"
      width={size}
      height={size}
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <circle cx="40" cy="40" r="38" fill="#f7edd4" />
      <circle cx="40" cy="40" r="34" fill={BACKGROUNDS[avatar]} />
      {avatar === 'fox' ? <FoxMark /> : null}
      {avatar === 'lantern' ? <LanternMark /> : null}
      {avatar === 'shell' ? <ShellMark /> : null}
      {avatar === 'star' ? <StarMark /> : null}
      {avatar === 'boat' ? <BoatMark /> : null}
      {avatar === 'owl' ? <OwlMark /> : null}
    </svg>
  )
}

function FoxMark() {
  return (
    <g>
      <path d="M18 34 L28 16 L34 34 Z" fill="#c45a2a" />
      <path d="M62 34 L52 16 L46 34 Z" fill="#c45a2a" />
      <ellipse cx="40" cy="42" rx="20" ry="18" fill="#e08a4a" />
      <ellipse cx="40" cy="50" rx="12" ry="9" fill="#f6e2c4" />
      <circle cx="33" cy="40" r="2.4" fill="#2a4450" />
      <circle cx="47" cy="40" r="2.4" fill="#2a4450" />
      <ellipse cx="40" cy="48" rx="3.2" ry="2.2" fill="#5a3020" />
    </g>
  )
}

function LanternMark() {
  return (
    <g>
      <rect x="34" y="16" width="12" height="6" rx="2" fill="#c9842a" />
      <rect x="26" y="22" width="28" height="34" rx="8" fill="#d8892c" />
      <rect x="31" y="27" width="18" height="24" rx="5" fill="#ffe7a0" />
      <ellipse cx="40" cy="39" rx="5" ry="8" fill="#fff6d2" />
      <path d="M30 56h20l-3 8H33z" fill="#b56e22" />
    </g>
  )
}

function ShellMark() {
  return (
    <g>
      <path d="M18 50c4-22 40-22 44 0-8 10-36 10-44 0z" fill="#f4efe4" stroke="#c56d86" strokeWidth="2" />
      <path d="M40 28v24M28 34c4 8 4 14 0 20M52 34c-4 8-4 14 0 20" fill="none" stroke="#d9899a" strokeWidth="2" />
    </g>
  )
}

function StarMark() {
  return (
    <path
      d="M40 16 l6.2 14.4 15.6 1.2-12 10.2 3.8 15.2L40 49.2 26.4 57l3.8-15.2-12-10.2 15.6-1.2z"
      fill="#f0c14d"
      stroke="#c9842a"
      strokeWidth="1.5"
    />
  )
}

function BoatMark() {
  return (
    <g>
      <path d="M18 50h44l-6 12H24z" fill="#c45a2a" />
      <path d="M40 18v32" stroke="#5a3b22" strokeWidth="2.4" />
      <path d="M42 20 L60 46 H42z" fill="#fff8ea" stroke="#1c5e68" strokeWidth="1.5" />
      <path d="M38 24 L22 46 H38z" fill="#f0c14d" />
    </g>
  )
}

function OwlMark() {
  return (
    <g>
      <ellipse cx="40" cy="44" rx="20" ry="18" fill="#8a6844" />
      <circle cx="32" cy="40" r="8" fill="#f6edd4" />
      <circle cx="48" cy="40" r="8" fill="#f6edd4" />
      <circle cx="32" cy="40" r="3.2" fill="#2a4450" />
      <circle cx="48" cy="40" r="3.2" fill="#2a4450" />
      <path d="M40 46 l-4 6 h8z" fill="#e0a24a" />
      <path d="M22 30 L30 22 L34 34" fill="#8a6844" />
      <path d="M58 30 L50 22 L46 34" fill="#8a6844" />
    </g>
  )
}
