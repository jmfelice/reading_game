import type { ChildProgress } from './profile.ts'
import { ReadingGrowth } from './ReadingGrowth.tsx'

type SessionResultProps = {
  message: string
  progress: ChildProgress | null
  showGlowNote?: boolean
  retryLabel: string | null
  onContinue: () => void
  onRetry: (() => void) | null
}

export function SessionResult({
  message,
  progress,
  showGlowNote = false,
  retryLabel,
  onContinue,
  onRetry,
}: SessionResultProps) {
  return (
    <section className="panel" aria-labelledby="result-heading" data-testid="challenge-result">
      <p className="eyebrow">Back to the lanterns</p>
      <h1 id="result-heading">Challenge result</h1>
      <p className="lede">{message}</p>
      {progress ? <ReadingGrowth progress={progress} showGlowNote={showGlowNote} /> : null}
      <div className="actions">
        <button className="primary" type="button" data-testid="return-to-map" onClick={onContinue}>
          Return to the map
        </button>
        {onRetry && retryLabel ? (
          <button className="secondary" type="button" onClick={onRetry}>
            {retryLabel}
          </button>
        ) : null}
      </div>
    </section>
  )
}
