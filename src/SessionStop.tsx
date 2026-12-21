import { storyById, type ContentPack } from './content.ts'
import { LanternIcon } from './chrome/LanternIcon.tsx'
import { PipWelcome } from './chrome/PipWelcome.tsx'
import { ReadingGrowth } from './ReadingGrowth.tsx'
import { RewardShelf } from './RewardShelf.tsx'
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
              <LanternIcon className="restored-lantern" />
              {storyById(pack, storyId)?.title ?? storyId}
            </li>
          ))}
        </ul>
      )}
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
