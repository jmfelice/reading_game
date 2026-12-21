import { useEffect, useRef } from 'react'
import {
  CHALLENGE_TYPE_LABELS,
  islandById,
  islandChallenges,
  libraryChallengeForGrade,
  storyById,
  type ChallengeRecord,
  type ContentPack,
} from './content.ts'
import { AvatarPortrait } from './chrome/AvatarPortrait.tsx'
import { avatarById, type ChildSave } from './profile.ts'
import { lockReasonTitle, nextOpenChallenge, nodeStatus } from './unlocks.ts'
import { pipIslandLine } from './story.ts'
import { ReadingGrowth } from './ReadingGrowth.tsx'
import { RewardShelf } from './RewardShelf.tsx'
import { speakText, stopSpeaking } from './speech.ts'

type IslandMapProps = {
  pack: ContentPack
  child: ChildSave
  islandId: string
  pipLine: string | null
  onBackToWorld: () => void
  onOpenChallenge: (challengeId: string) => void
  onLockedNode: (message: string) => void
}

function groupPathNodes(nodes: ChallengeRecord[]): { key: string; title: string | null; nodes: ChallengeRecord[] }[] {
  const groups: { key: string; title: string | null; nodes: ChallengeRecord[] }[] = []

  for (const challenge of nodes) {
    const key =
      challenge.challengeType === 'review-gate'
        ? `gate-${challenge.cluster ?? 'x'}`
        : challenge.pageNumber
          ? `page-${challenge.pageNumber}`
          : challenge.id
    const title =
      challenge.challengeType === 'review-gate'
        ? `Review Gate ${challenge.cluster ?? ''}`.trim()
        : challenge.pageNumber
          ? `Page ${challenge.pageNumber}`
          : null
    const last = groups.at(-1)
    if (last && last.key === key) {
      last.nodes.push(challenge)
    } else {
      groups.push({ key, title, nodes: [challenge] })
    }
  }

  return groups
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
  const currentNodeRef = useRef<HTMLButtonElement | null>(null)
  const groups = groupPathNodes(nodes)
  const focusId =
    nodes.find((challenge) => challenge.id === child.progress.currentMapNode)?.id ??
    nodes.find((challenge) => nodeStatus(pack, child, challenge) === 'open')?.id ??
    null

  useEffect(() => {
    currentNodeRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [child.progress.currentMapNode, islandId])

  const spokenPip = pipLine ?? defaultPip
  const early = child.grade === 'K' || child.grade === '1'
  useEffect(() => {
    if (early) {
      speakText(spokenPip)
    }
    return () => stopSpeaking()
  }, [early, spokenPip])

  return (
    <section className="map-shell" aria-labelledby="island-heading" data-testid="island-map">
      <header className="map-header">
        <div>
          <p className="eyebrow">{islandId === 'home-harbor' ? 'Harbor' : 'Island path'}</p>
          <h1 id="island-heading">{heading}</h1>
          <p className="lede map-lede">
            <span className="portrait-inline">
              <AvatarPortrait avatar={child.avatar} size={28} title={avatar.label} />
            </span>
            {child.nickname}
          </p>
        </div>
        <button className="secondary" type="button" onClick={onBackToWorld}>
          World map
        </button>
      </header>

      <p className="pip-line" data-testid="pip-line" role="status">
        Pip: {spokenPip}
      </p>
      {early ? (
        <button className="secondary" type="button" data-testid="speak-pip" onClick={() => speakText(spokenPip)}>
          Hear Pip
        </button>
      ) : null}

      <ReadingGrowth progress={child.progress} />
      <RewardShelf progress={child.progress} />

      {nodes.length === 0 ? (
        <p className="empty-note">This path has no sample challenges yet.</p>
      ) : (
        <div className="path-list" data-testid="challenge-path">
          {groups.map((group) => (
            <section className="path-group" key={group.key}>
              {group.title ? <h2>{group.title}</h2> : null}
              <ol className="path-list">
                {group.nodes.map((challenge) => {
                  const status = nodeStatus(pack, child, challenge)
                  const story = storyById(pack, challenge.storyId)
                  const current = child.progress.currentMapNode === challenge.id
                  return (
                    <li key={challenge.id}>
                      <button
                        ref={challenge.id === focusId ? currentNodeRef : undefined}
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
                        <span className="node-type">
                          {challenge.challengeType === 'sound-trail' &&
                          (challenge.grade === '3' || challenge.grade === '4' || challenge.grade === '5')
                            ? 'Read It Another Way'
                            : CHALLENGE_TYPE_LABELS[challenge.challengeType]}
                        </span>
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
            </section>
          ))}
        </div>
      )}
    </section>
  )
}
