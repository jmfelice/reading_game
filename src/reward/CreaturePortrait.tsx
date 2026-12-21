type CreaturePortraitProps = {
  id: string
  name: string
}

export function CreaturePortrait({ id, name }: CreaturePortraitProps) {
  return (
    <svg
      className="creature-portrait"
      viewBox="0 0 80 80"
      width="76"
      height="76"
      role="img"
      aria-label={name}
    >
      <circle cx="40" cy="40" r="38" fill="#fff8ea" />
      <circle cx="40" cy="40" r="34" fill={BACKGROUNDS[id] ?? '#d7ebe8'} />
      {id === 'pip' || id === 'fern' ? <FoxMark /> : null}
      {id === 'lumi' ? <JellyMark /> : null}
      {id === 'mossly' ? <MossMark /> : null}
      {id === 'coralyn' ? <SeahorseMark /> : null}
      {id === 'tidekin' ? <DragonMark /> : null}
      {id === 'pebble' ? <CrabMark /> : null}
      {id === 'shellie' ? <ShellMark /> : null}
      {id === 'ripple' ? <DolphinMark /> : null}
      {id === 'echo' ? <SealMark /> : null}
      {id === 'nori' ? <TurtleMark /> : null}
      {id === 'bramble' ? <HedgehogMark /> : null}
      {id === 'willow' ? <OwlMark /> : null}
      {id === 'cliff' ? <BirdMark /> : null}
      {id === 'quartz' ? <GemMark /> : null}
      {id === 'ridge' ? <GoatMark /> : null}
      {id === 'aurora' ? <SparkMark /> : null}
      {id === 'summit' ? <DeerMark /> : null}
      {id === 'ember' ? <FlameMark /> : null}
      {id === 'harbor-pippin' ? <BookMark /> : null}
    </svg>
  )
}

const BACKGROUNDS: Record<string, string> = {
  pip: '#cfe6b8',
  fern: '#cfe6b8',
  lumi: '#b9e4f0',
  mossly: '#c5e0a8',
  coralyn: '#f6cfc0',
  tidekin: '#b7dcea',
  pebble: '#f0d2b0',
  shellie: '#f4d2de',
  ripple: '#b9e4f0',
  echo: '#d5e4ea',
  nori: '#c5e0a8',
  bramble: '#e4d3b8',
  willow: '#e4d3b8',
  cliff: '#d5e4ea',
  quartz: '#e8d8f0',
  ridge: '#e4d3b8',
  aurora: '#d5e8f4',
  summit: '#e4d3b8',
  ember: '#f6d2b0',
  'harbor-pippin': '#f6e3a8',
}

function FoxMark() {
  return (
    <g>
      <ellipse cx="40" cy="62" rx="18" ry="7" fill="#6f9a4a" opacity="0.5" />
      <path d="M20 28 L30 12 L36 30 Z" fill="#c45a2a" />
      <path d="M60 28 L50 12 L44 30 Z" fill="#c45a2a" />
      <ellipse cx="40" cy="42" rx="18" ry="16" fill="#e08a4a" />
      <ellipse cx="40" cy="52" rx="12" ry="10" fill="#f3d2a4" />
      <ellipse cx="40" cy="50" rx="10" ry="8" fill="#f6e2c4" />
      <circle cx="33" cy="40" r="2.4" fill="#2a4450" />
      <circle cx="47" cy="40" r="2.4" fill="#2a4450" />
      <ellipse cx="40" cy="48" rx="3.1" ry="2.1" fill="#5a3020" />
      <path d="M52 54c8 2 12 8 8 12" fill="none" stroke="#c45a2a" strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}

function JellyMark() {
  return (
    <g>
      <ellipse cx="40" cy="34" rx="18" ry="14" fill="#8fd4ea" />
      <ellipse cx="40" cy="32" rx="12" ry="8" fill="#d8f4fb" />
      <path d="M26 44c2 10 2 16 0 22M34 46c1 10 1 16 0 22M40 47c0 10 0 16 0 22M46 46c-1 10-1 16 0 22M54 44c-2 10-2 16 0 22" fill="none" stroke="#6bb8d0" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  )
}

function MossMark() {
  return (
    <g>
      <ellipse cx="40" cy="46" rx="20" ry="16" fill="#6aaa4a" />
      <ellipse cx="30" cy="40" rx="10" ry="9" fill="#7fbe58" />
      <ellipse cx="50" cy="40" rx="10" ry="9" fill="#7fbe58" />
      <circle cx="34" cy="42" r="2.4" fill="#234850" />
      <circle cx="46" cy="42" r="2.4" fill="#234850" />
      <path d="M35 50c3 3 7 3 10 0" fill="none" stroke="#234850" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M40 24c2 6 0 10 0 12" stroke="#4f8a38" strokeWidth="2" />
      <circle cx="40" cy="22" r="3" fill="#8fd46a" />
    </g>
  )
}

function SeahorseMark() {
  return (
    <g>
      <path d="M46 18c8 2 12 10 8 16-3 4-8 4-10 8 6 2 10 8 8 16-2 8-12 12-18 8" fill="none" stroke="#e07a62" strokeWidth="7" strokeLinecap="round" />
      <circle cx="50" cy="24" r="3" fill="#2a4450" />
      <path d="M54 22c6 0 10 3 10 6" fill="none" stroke="#e07a62" strokeWidth="3" strokeLinecap="round" />
      <path d="M34 58c-4 4-2 8 2 8" fill="none" stroke="#e07a62" strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}

function DragonMark() {
  return (
    <g>
      <ellipse cx="40" cy="46" rx="16" ry="14" fill="#4aa0c8" />
      <ellipse cx="40" cy="34" rx="14" ry="12" fill="#5eb0d4" />
      <path d="M26 30 L18 18 L32 28 Z" fill="#3d8fb4" />
      <path d="M54 30 L62 18 L48 28 Z" fill="#3d8fb4" />
      <circle cx="34" cy="34" r="2.4" fill="#1c3f46" />
      <circle cx="46" cy="34" r="2.4" fill="#1c3f46" />
      <path d="M28 50c-8 4-12 10-10 14" fill="none" stroke="#4aa0c8" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="40" cy="50" rx="8" ry="6" fill="#d8f0c8" />
    </g>
  )
}

function CrabMark() {
  return (
    <g>
      <ellipse cx="40" cy="44" rx="16" ry="12" fill="#e07a4a" />
      <circle cx="34" cy="40" r="2.2" fill="#2a4450" />
      <circle cx="46" cy="40" r="2.2" fill="#2a4450" />
      <path d="M24 40c-8-2-12 4-8 8M56 40c8-2 12 4 8 8" fill="none" stroke="#c45a2a" strokeWidth="3" />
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

function DolphinMark() {
  return (
    <g>
      <ellipse cx="40" cy="42" rx="20" ry="12" fill="#6aa8c8" />
      <path d="M22 42 L12 34 L24 46 Z" fill="#6aa8c8" />
      <circle cx="52" cy="40" r="2.2" fill="#1c3f46" />
    </g>
  )
}

function SealMark() {
  return (
    <g>
      <ellipse cx="40" cy="46" rx="18" ry="14" fill="#c9b49a" />
      <circle cx="40" cy="32" r="12" fill="#d8c4aa" />
      <circle cx="35" cy="32" r="2" fill="#2a4450" />
      <circle cx="45" cy="32" r="2" fill="#2a4450" />
    </g>
  )
}

function TurtleMark() {
  return (
    <g>
      <ellipse cx="40" cy="44" rx="18" ry="14" fill="#5a9a4a" />
      <circle cx="56" cy="40" r="7" fill="#7fbe58" />
      <circle cx="58" cy="38" r="1.6" fill="#1c3f46" />
    </g>
  )
}

function HedgehogMark() {
  return (
    <g>
      <ellipse cx="40" cy="46" rx="18" ry="14" fill="#8a6844" />
      <path d="M24 40 L20 28 L30 36 M32 34 L30 22 L38 32 M44 32 L46 20 L50 32 M54 36 L60 26 L56 40" stroke="#5a4030" strokeWidth="2" />
      <circle cx="50" cy="44" r="2" fill="#2a4450" />
    </g>
  )
}

function OwlMark() {
  return (
    <g>
      <ellipse cx="40" cy="44" rx="18" ry="16" fill="#8a6844" />
      <circle cx="33" cy="40" r="7" fill="#f6edd4" />
      <circle cx="47" cy="40" r="7" fill="#f6edd4" />
      <circle cx="33" cy="40" r="2.6" fill="#2a4450" />
      <circle cx="47" cy="40" r="2.6" fill="#2a4450" />
    </g>
  )
}

function BirdMark() {
  return (
    <g>
      <ellipse cx="40" cy="44" rx="16" ry="12" fill="#6a7a88" />
      <path d="M24 44 L12 36 L26 48 Z" fill="#6a7a88" />
      <circle cx="50" cy="40" r="2" fill="#1c3f46" />
    </g>
  )
}

function GemMark() {
  return <path d="M40 18 L58 34 L40 62 L22 34 Z" fill="#b48ad4" stroke="#7a58a0" strokeWidth="2" />
}

function GoatMark() {
  return (
    <g>
      <ellipse cx="40" cy="46" rx="16" ry="13" fill="#d8c4aa" />
      <path d="M28 30c0-10 6-12 8-4M52 30c0-10-6-12-8-4" fill="none" stroke="#8a6844" strokeWidth="3" />
      <circle cx="34" cy="44" r="2" fill="#2a4450" />
      <circle cx="46" cy="44" r="2" fill="#2a4450" />
    </g>
  )
}

function SparkMark() {
  return <path d="M40 16 l5 14 15 1-12 10 4 15-12-8-12 8 4-15-12-10 15-1z" fill="#f0c14d" />
}

function DeerMark() {
  return (
    <g>
      <ellipse cx="40" cy="48" rx="14" ry="12" fill="#c4a070" />
      <path d="M30 28 L26 16 M30 28 L34 18 M50 28 L54 16 M50 28 L46 18" stroke="#8a6844" strokeWidth="2.4" />
      <circle cx="35" cy="46" r="2" fill="#2a4450" />
      <circle cx="45" cy="46" r="2" fill="#2a4450" />
    </g>
  )
}

function FlameMark() {
  return <path d="M40 18c8 12 14 16 14 26a14 14 0 1 1-28 0c0-10 6-14 14-26z" fill="#e07a3a" />
}

function BookMark() {
  return (
    <g>
      <rect x="22" y="24" width="36" height="32" rx="3" fill="#c9842a" />
      <rect x="26" y="27" width="28" height="26" rx="2" fill="#fff8ea" />
      <path d="M40 27v26" stroke="#e0b15a" strokeWidth="2" />
    </g>
  )
}
