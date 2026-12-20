import { storyById, type ContentPack } from './content.ts'
import { ReadingGrowth } from './ReadingGrowth.tsx'
import { RewardShelf } from './RewardShelf.tsx'
import { stopOfferLine } from './story.ts'
import type { ChildSave } from './profile.ts'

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
    <section className="panel" aria-labelledby="stop-heading" data-testid="session-stop">
      <p className="eyebrow">Keeper’s Book</p>
      <h1 id="stop-heading">Pages restored</h1>
      <p className="lede">{stopOfferLine()}</p>
      <ReadingGrowth progress={child.progress} />
      <RewardShelf progress={child.progress} />
      {sessionPageIds.length === 0 ? (
        <p className="empty-note">{child.nickname} did not restore a new page in this stretch.</p>
      ) : (
        <ul className="restored-list">
          {sessionPageIds.map((storyId) => (
            <li key={storyId}>{storyById(pack, storyId)?.title ?? storyId}</li>
          ))}
        </ul>
      )}
      <div className="actions">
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
