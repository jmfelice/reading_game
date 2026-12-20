import type { ChildProgress } from './profile.ts'
import { islandLabel } from './profile.ts'
import { creatureById, restoredStoryPages } from './rewards.ts'

type RewardShelfProps = {
  progress: ChildProgress
}

export function RewardShelf({ progress }: RewardShelfProps) {
  const pages = restoredStoryPages(progress)
  const creatures = progress.rewards.creatures

  return (
    <section className="reward-shelf" data-testid="reward-shelf" aria-label="Reading rewards">
      <h2>Reading rewards</h2>
      <dl className="reward-facts">
        <div>
          <dt>Stars</dt>
          <dd data-testid="star-count">{progress.rewards.stars}</dd>
        </div>
        <div>
          <dt>Keeper’s Book pages</dt>
          <dd data-testid="pages-restored-count">{pages.length}</dd>
        </div>
        <div>
          <dt>Lanterns lit</dt>
          <dd data-testid="lantern-count">{progress.lanternsLit.length}</dd>
        </div>
        <div>
          <dt>Story creatures</dt>
          <dd data-testid="creature-count">{creatures.length}</dd>
        </div>
      </dl>
      {progress.lanternsLit.length > 0 ? (
        <p className="growth-note" data-testid="lit-lanterns">
          Lit lanterns: {progress.lanternsLit.map((islandId) => islandLabel(islandId)).join(', ')}
        </p>
      ) : (
        <p className="growth-note">Lanterns light when a chapter’s last Review Gate is passed.</p>
      )}
      {creatures.length > 0 ? (
        <ul className="creature-list" data-testid="creature-list">
          {creatures.map((creatureId) => {
            const creature = creatureById(creatureId)
            return (
              <li key={creatureId}>
                <span aria-hidden="true">{creature?.glyph ?? '✨'}</span>
                {creature?.name ?? 'A story creature'}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="growth-note">Story creatures appear after a Review Gate or a Library Page.</p>
      )}
      <p className="growth-note">
        Stars, pages, lanterns, and creatures come from finished reading. They do not skip a lantern.
      </p>
    </section>
  )
}
