import { LanternIcon } from './LanternIcon.tsx'
import { LANTERN_ISLAND_COUNT } from './islands.ts'

type LanternMeterProps = {
  litCount: number
  stars?: number
  compact?: boolean
}

export function LanternMeter({ litCount, stars, compact = false }: LanternMeterProps) {
  const safeLit = Math.max(0, Math.min(litCount, LANTERN_ISLAND_COUNT))
  const percent = Math.round((safeLit / LANTERN_ISLAND_COUNT) * 100)

  return (
    <div
      className={compact ? 'lantern-meter compact' : 'lantern-meter'}
      data-testid="lantern-meter"
      data-lit={String(safeLit)}
    >
      <LanternIcon className="lantern-meter-icon" glowing={safeLit > 0} />
      <div className="lantern-meter-copy">
        {compact ? null : <span className="lantern-meter-label">Lantern Meter</span>}
        <div
          className="lantern-meter-track"
          role="meter"
          aria-label="Lantern Meter"
          aria-valuemin={0}
          aria-valuemax={LANTERN_ISLAND_COUNT}
          aria-valuenow={safeLit}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        {typeof stars === 'number' ? (
          <span className="lantern-meter-stars" aria-label={`${stars} stars`}>
            {Array.from({ length: 5 }, (_, index) => (
              <span key={index} aria-hidden="true" className={index < Math.min(stars, 5) ? 'star-on' : 'star-off'}>
                ★
              </span>
            ))}
          </span>
        ) : (
          <span className="lantern-meter-count">
            {safeLit} of {LANTERN_ISLAND_COUNT} lanterns
          </span>
        )}
      </div>
    </div>
  )
}
