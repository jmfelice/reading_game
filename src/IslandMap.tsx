import {
  CHALLENGE_TYPE_LABELS,
  islandById,
  islandChallenges,
  libraryChallengeForGrade,
  storyById,
  type ContentPack,
} from './content.ts'
import { avatarById, type ChildSave } from './profile.ts'
import { lockReasonTitle, nextOpenChallenge, nodeStatus } from './unlocks.ts'
import { pipIslandLine } from './story.ts'

type IslandMapProps = {
  pack: ContentPack
  child: ChildSave
  islandId: string
  pipLine: string | null
  onBackToWorld: () => void
  onOpenChallenge: (challengeId: string) => void
  onLockedNode: (message: string) => void
}

export function IslandMap({
  pack,
  child,
  islandId,
  pipLine,
  onBackToWorld,
  onOpenChallenge,
  onLockedNode,
}: IslandMapProps) {
  const avatar = avatarById(child.avatar)
  const island = islandById(pack, islandId)
  const nodes =
    islandId === 'home-harbor'
      ? [libraryChallengeForGrade(pack, child.grade)].filter(
          (challenge): challenge is NonNullable<typeof challenge> => !!challenge,
        )
      : islandChallenges(pack, islandId)
  const next = island ? nextOpenChallenge(pack, child, island.id) : undefined
  const heading = islandId === 'home-harbor' ? 'Home Harbor' : (island?.name ?? islandId)
  const defaultPip =
    islandId === 'home-harbor'
      ? 'The harbor library waits until one required page is restored today.'
      : island
        ? pipIslandLine(pack, island, next ? next.prompt : null)
        : 'This island path is waiting.'

  return (
    <section className="map-shell" aria-labelledby="island-heading" data-testid="island-map">
      <header className="map-header">
        <div>
          <p className="eyebrow">{islandId === 'home-harbor' ? 'Harbor' : 'Island path'}</p>
          <h1 id="island-heading">{heading}</h1>
          <p className="lede map-lede">
            {avatar.glyph} {child.nickname}
          </p>
        </div>
        <button className="secondary" type="button" onClick={onBackToWorld}>
          World map
        </button>
      </header>

      <p className="pip-line" data-testid="pip-line" role="status">
        Pip: {pipLine ?? defaultPip}
      </p>

      {nodes.length === 0 ? (
        <p className="empty-note">This path has no sample challenges yet.</p>
      ) : (
        <ol className="path-list" data-testid="challenge-path">
          {nodes.map((challenge) => {
            const status = nodeStatus(pack, child, challenge)
            const story = storyById(pack, challenge.storyId)
            const current = child.progress.currentMapNode === challenge.id
            return (
              <li key={challenge.id}>
                <button
                  className={['path-node', status, current ? 'current' : ''].filter(Boolean).join(' ')}
                  type="button"
                  data-testid={`node-${challenge.id}`}
                  data-status={status}
                  data-current={current ? 'true' : 'false'}
                  onClick={() => {
                    if (status === 'locked') {
                      onLockedNode(
                        lockReasonTitle(pack, child, challenge) ??
                          'the page that comes first',
                      )
                      return
                    }

                    onOpenChallenge(challenge.id)
                  }}
                >
                  <span className="node-type">{CHALLENGE_TYPE_LABELS[challenge.challengeType]}</span>
                  <strong>{story?.title ?? challenge.prompt}</strong>
                  <span>{challenge.prompt}</span>
                  <span className="node-status">
                    {status === 'lit' ? 'Lit' : status === 'open' ? 'Glowing' : 'Dim'}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
