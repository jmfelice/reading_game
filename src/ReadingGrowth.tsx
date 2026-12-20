import type { ChildProgress } from './profile.ts'
import {
  formatPercent,
  formatWordsCorrectPerMinute,
  smootherRereadNote,
} from './scoring.ts'

type ReadingGrowthProps = {
  progress: ChildProgress
  showGlowNote?: boolean
}

export function ReadingGrowth({ progress, showGlowNote = false }: ReadingGrowthProps) {
  const reads = progress.readingSpeed.recentGlowReads
  const previousAccuracy = reads.length >= 2 ? (reads.at(-2)?.accuracy ?? null) : null
  const latestAccuracy = progress.readingSpeed.latestAccuracy
  const glowNote =
    showGlowNote && latestAccuracy !== null
      ? smootherRereadNote(previousAccuracy, latestAccuracy)
      : null

  return (
    <section className="reading-growth" data-testid="reading-growth" aria-label="Reading growth">
      <h2>Your reading</h2>
      <dl className="growth-facts">
        <div>
          <dt>Comprehension</dt>
          <dd data-testid="comprehension-value">{formatPercent(progress.comprehension.recentAccuracy)}</dd>
        </div>
        <div>
          <dt>Reading speed</dt>
          <dd data-testid="speed-value">
            {formatWordsCorrectPerMinute(progress.readingSpeed.latestWordsCorrectPerMinute)}
          </dd>
        </div>
        <div>
          <dt>Reread clarity</dt>
          <dd data-testid="reread-accuracy-value">{formatPercent(progress.readingSpeed.latestAccuracy)}</dd>
        </div>
      </dl>
      <p className="growth-note">
        These numbers show your own growth. Speed is not a race, and it does not open the next lantern.
      </p>
      {glowNote ? (
        <p className="growth-note" data-testid="smoother-reread-note">
          {glowNote}
        </p>
      ) : null}
    </section>
  )
}
