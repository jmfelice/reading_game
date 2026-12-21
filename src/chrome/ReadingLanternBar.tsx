import { LanternIcon } from './LanternIcon.tsx'
import { LANTERN_ISLAND_COUNT } from './islands.ts'

type ReadingLanternBarProps = {
  litCount: number
}

function LighthouseMark() {
  return (
    <svg
      className="reading-lighthouse"
      viewBox="0 0 48 56"
      width="40"
      height="46"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="24" cy="28" r="21" fill="#fff8ea" stroke="#e0b15a" strokeWidth="2.2" />
      <path d="M24 8.5 31 14H17z" fill="#c45b32" />
      <rect x="19.5" y="14" width="9" height="6" rx="1" fill="#ffe08a" stroke="#8a4a22" strokeWidth="1" />
      <path d="M18.5 20h11l2.2 18.5H16.3z" fill="#f4efe4" stroke="#8a4a22" strokeWidth="1.2" />
      <rect x="22" y="26" width="4" height="5.5" rx="0.6" fill="#1c5e68" />
      <path d="M16 38.5h16l-2 5H18z" fill="#d7c19a" />
      <path d="M14.5 43.5h19v2.4H14.5z" fill="#c9842a" />
    </svg>
  )
}

export function ReadingLanternBar({ litCount }: ReadingLanternBarProps) {
  const safeLit = Math.max(0, Math.min(litCount, LANTERN_ISLAND_COUNT))
  const percent = Math.round((safeLit / LANTERN_ISLAND_COUNT) * 100)

  return (
    <div
      className="reading-lantern-bar"
      data-testid="lantern-meter"
      data-lit={String(safeLit)}
    >
      <LanternIcon className="lantern-meter-icon" glowing={safeLit > 0} />
      <div
        className="lantern-meter-track reading-lantern-track"
        role="meter"
        aria-label="Lantern progress"
        aria-valuemin={0}
        aria-valuemax={LANTERN_ISLAND_COUNT}
        aria-valuenow={safeLit}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <LighthouseMark />
    </div>
  )
}
