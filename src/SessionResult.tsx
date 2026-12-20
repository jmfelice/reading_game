import type { ContentPack } from './content.ts'
import { storyById } from './content.ts'
import type { ChildProgress } from './profile.ts'
import { ReadingGrowth } from './ReadingGrowth.tsx'
import { rewardLines, type EarnedRewards } from './rewards.ts'

type SessionResultProps = {
  message: string
  pack: ContentPack | null
  progress: ChildProgress | null
  earned: EarnedRewards | null
  showGlowNote?: boolean
  retryLabel: string | null
  onContinue: () => void
  onRetry: (() => void) | null
}

export function SessionResult({
  message,
  pack,
  progress,
  earned,
  showGlowNote = false,
  retryLabel,
  onContinue,
  onRetry,
}: SessionResultProps) {
  const pageTitle =
    pack && earned?.restoredPageId ? (storyById(pack, earned.restoredPageId)?.title ?? null) : null
  const lines = earned ? rewardLines(earned, pageTitle) : []

  return (
    <section className="panel" aria-labelledby="result-heading" data-testid="challenge-result">
      <p className="eyebrow">Back to the lanterns</p>
      <h1 id="result-heading">Challenge result</h1>
      <p className="lede">{message}</p>
      {lines.length > 0 ? (
        <ul className="reward-earned" data-testid="earned-rewards">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}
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
