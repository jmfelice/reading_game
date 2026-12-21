import { storyById, type ContentPack } from './content.ts'
import { PaintedLantern } from './chrome/PaintedLantern.tsx'
import { PipWelcome } from './chrome/PipWelcome.tsx'
import { creaturePaintSrc } from './chrome/paint.ts'
import { ReadingGrowth } from './ReadingGrowth.tsx'
import { RewardShelf } from './RewardShelf.tsx'
import { creatureById } from './rewards.ts'
import { stopOfferLine } from './story.ts'
import type { ChildSave } from './profile.ts'
import './supporting.css'

type SessionStopProps = {
  pack: ContentPack
  child: ChildSave
  sessionPageIds: string[]
  onKeepGoing: () => void
  onStop: () => void
}

export function SessionStop({
  pack,
  child,
  sessionPageIds,
  onKeepGoing,
  onStop,
}: SessionStopProps) {
  return (
    <section className="panel supporting-page stop-page" aria-labelledby="stop-heading" data-testid="session-stop">
      <p className="supporting-kicker">Keeper’s Book</p>
      <h1 id="stop-heading">Pages restored</h1>
      <div className="stop-spread">
        <PipWelcome caption="The lantern can rest for today." />
        <div className="stop-story-page">
          <p>{stopOfferLine()}</p>
          <p className="story-rule" aria-hidden="true">
            ❦
          </p>
          <p className="story-chip">A stopping place for {child.nickname}</p>
        </div>
      </div>
      {sessionPageIds.length === 0 ? (
        <p className="empty-note">{child.nickname} did not restore a new page in this stretch.</p>
      ) : (
        <ul className="restored-cards">
          {sessionPageIds.map((storyId) => (
            <li key={storyId}>
              <PaintedLantern className="restored-lantern" />
              {storyById(pack, storyId)?.title ?? storyId}
            </li>
          ))}
        </ul>
      )}
      {child.progress.rewards.creatures.length > 0 ? (
        <ul className="painted-creatures" data-testid="painted-creatures">
          {child.progress.rewards.creatures.map((creatureId) => {
            const creature = creatureById(creatureId)
            const paint = creaturePaintSrc(creatureId)
            return (
              <li key={creatureId}>
                {paint ? (
                  <img src={paint} alt={creature?.name ?? 'A story creature'} />
                ) : null}
                <span>{creature?.name ?? 'A story creature'}</span>
              </li>
            )
          })}
        </ul>
      ) : null}
      <ReadingGrowth progress={child.progress} />
      <RewardShelf progress={child.progress} />
      <div className="actions supporting-actions">
        <button className="primary" type="button" onClick={onKeepGoing}>
          Keep going
        </button>
        <button className="secondary" type="button" onClick={onStop}>
          Stop for today
        </button>
      </div>
    </section>
  )
}
